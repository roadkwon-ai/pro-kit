// 남의 눈: 누구를 부를지 바뀐 코드로 정하고, 지시 파일을 쓰고, 돌아온 판정을 남긴다
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
	changesBetween,
	git,
	keepVerdict,
	loadWork,
	readJson,
	requestsOf,
	STATE_DIR,
	scenariosFor,
} from "./core.mjs";

export const EYES = {
	"prokit-reviewer": "코드를 읽는 눈",
	"prokit-tester": "앱을 써 보는 눈",
	"prokit-designer": "모양을 보는 눈",
};
// 되풀이의 이득은 빨리 줄어든다. 첫 바퀴와 고친 줄만 다시 보는 한 바퀴까지다
const MAX_ROUNDS = 2;

const primary = (v) => (Array.isArray(v) ? v[0] : v);
export const uiSkill = (root, config) =>
	primary(config.uiSkill) ??
	(existsSync(join(root, ".agents/skills/impeccable")) ? "impeccable" : "none");

export function eyesFor(c, config) {
	const { review, look, design } = config.eyes;
	const server = c.areas.has("server") || c.areas.has("db");
	const ui = c.areas.has("ui");
	return [
		...(server || c.risk.length || c.lines > review ? ["prokit-reviewer"] : []),
		...(ui && (server || c.risk.length || c.look > look)
			? ["prokit-tester"]
			: []),
		...(ui && (c.newScreens.length || c.look > design)
			? ["prokit-designer"]
			: []),
	];
}

// 쓸 시나리오 수도 바뀐 코드에 맞춘다. 열 줄 고친 일에 열두 가지를 시험하면 만드는 것보다 오래 걸린다
const flowsFor = (lines) => Math.min(12, 4 + Math.ceil(lines / 30));

const stat = (root, from, to) =>
	git(root, [
		"diff",
		"--stat=100",
		"-M",
		from,
		to,
		"--",
		".",
		":!docs",
		":!tasks",
	])
		.trim()
		.split("\n")
		.slice(-25)
		.join("\n");
const docs = (root, from, to) =>
	git(root, [
		"diff",
		"--name-only",
		"--diff-filter=AM",
		from,
		to,
		"--",
		"docs/specs",
		"docs/briefs",
		"docs/plans",
		"docs/prd.md",
	])
		.split("\n")
		.filter(Boolean);
const dbHint = (root) => {
	try {
		const text = readFileSync(
			join(root, "packages/db/docker-compose.yml"),
			"utf8",
		);
		const at = (re) => text.match(re)?.[1];
		const box = at(/container_name:\s*(\S+)/);
		return box
			? `시험의 \`sql\`이나 \`podman exec -i ${box} psql -U ${at(/POSTGRES_USER:\s*(\S+)/) ?? "postgres"} ${at(/POSTGRES_DB:\s*(\S+)/) ?? ""}\`(Docker면 docker)`
			: null;
	} catch {
		return null;
	}
};

export function writeBrief(
	root,
	config,
	work,
	{ c, to, results, unseen, app, screens, eyes, repeated },
) {
	const { from } = work.cycle;
	const said = requestsOf(root, work, work.cycle.said);
	const decided = docs(root, from, to);
	const scenarios = scenariosFor(root, c.risk);
	const db = dbHint(root);
	const text = `# 볼 것

## 요청(사용자의 말)
${said.map((s) => s.replace(/^/gm, "> ")).join("\n\n") || "(남지 않았다. 부른 쪽에 묻지 말고 바뀐 것으로 판단한다)"}
${decided.length ? `\n정한 것: ${decided.join(", ")}\n` : ""}${
	c.files.length
		? `
## 바뀐 것
\`git diff ${from.slice(0, 12)} ${to.slice(0, 12)}\`(새 파일도 들어 있다)
\`\`\`
${stat(root, from, to)}
\`\`\`
기계가 통과시킨 것: ${results.join(", ")}. 다시 돌리지 않는다.${unseen.length ? `\n기계가 보지 못한 것: ${unseen.join(", ")}` : ""}

## 위험한 줄
${c.risk.map((r) => `- ${r.surface}: ${r.at.join(", ")}`).join("\n") || "없음"}
`
		: "\n바뀐 코드는 없다. 지금 화면을 평가한다.\n"
}${scenarios.length ? `\n## 볼 시나리오(이 변경에 일어날 수 있는 것만 고른다)\n${scenarios.join("\n")}\n` : ""}${repeated.length ? `\n## 이 프로젝트에서 되풀이된 지적\n${repeated.map((r) => `- ${r}`).join("\n")}\n` : ""}${
	app
		? `
## 앱
개발 서버 ${app.url}(떠 있다. 끄지 않는다)
${screens.map((s) => `- ${s.url}: 사진 ${s.shots}장 ${s.dir}/ (로그인 전 guest, 후 user, 폭 1440·1024·768·390·320, 밝게 light, 어둡게 dark)`).join("\n")}
시나리오는 \`e2e/<기능>.flow.mjs\`에 ${flowsFor(c.lines)}개 안쪽으로 쓰고 \`pnpm dev-cycle try\`로 한꺼번에 돌린다. 쓰는 법은 \`e2e/rig.mjs\` 머리에 있다.${db ? `\nDB는 ${db}로 본다.` : ""}
`
		: ""
}${
	eyes.includes("prokit-designer")
		? `
## 모양
기준: ${["DESIGN.md", "PRODUCT.md"].filter((f) => existsSync(join(root, f))).join(", ") || "없음(첫 화면이다)"}${decided.some((f) => f.startsWith("docs/briefs/")) ? `, ${decided.filter((f) => f.startsWith("docs/briefs/")).join(", ")}` : ""}
보는 법: ${rubric(root, config)}
`
		: ""
}`;
	writeFileSync(join(root, STATE_DIR, "brief.md"), text);
}
// 고른 UI 스킬의 평가 기준 파일과, 설치한 검수 묶음의 안내. 정본은 skills.manifest.json의 review다
function rubric(root, config) {
	const manifest = readJson(join(root, "skills.manifest.json"), {});
	const here = (f) => existsSync(join(root, f));
	const main = (
		manifest.uiSkills?.[uiSkill(root, config)]?.review ?? []
	).filter(here);
	const more = Object.values(manifest.optional ?? {})
		.filter(
			(g) =>
				g.review &&
				g.skills.every((s) =>
					s.skills.every((n) => here(`.agents/skills/${n}`)),
				),
		)
		.map((g) => g.guide);
	return [
		...(main.length
			? main
			: [".agents/skills/prokit-ui/references/gestalt.md"]),
		...more,
	]
		.map((f) => `\`${f}\``)
		.join(", ");
}
export function writeRecheck(root, { c, from, to }) {
	// 사용 시나리오는 tester가 쓴 것이라 뺀다. 그 파일이 고친 줄보다 길어 읽는 데 시간을 다 쓴다
	const files = c.files.filter((f) => !f.startsWith("e2e/"));
	const patch = git(root, ["diff", "-M", from, to, "--", ...files]);
	writeFileSync(
		join(root, STATE_DIR, "recheck.md"),
		`# 본 뒤에 고친 줄

고친 줄과 그 줄이 닿는 것만 본다. 앞에서 낸 지적이 풀렸는지, 고치면서 새로 생긴 결함이 있는지 본다.
${c.risk.length ? `\n닿는 위험: ${c.risk.map((r) => `${r.surface}(${r.at.join(", ")})`).join(", ")}\n` : ""}
\`\`\`diff
${patch.length > 60_000 ? `${patch.slice(0, 60_000)}\n(잘렸다. git diff ${from} ${to})` : patch}
\`\`\`
`,
	);
}

// 마지막 메시지에서 판정 JSON을 찾는다. 앞뒤에 글이나 코드 울타리가 있어도 읽는다
const LEVELS = ["none", "low", "medium", "high"];
export function parseVerdict(text) {
	const body = String(text ?? "");
	for (
		let at = body.lastIndexOf("{");
		at >= 0;
		at = body.lastIndexOf("{", at - 1)
	) {
		const end = body.lastIndexOf("}");
		if (end < at) continue;
		let v;
		try {
			v = JSON.parse(body.slice(at, end + 1));
		} catch {
			if (!at) break;
			continue;
		}
		if (!v || typeof v.verdict !== "string") {
			if (!at) break;
			continue;
		}
		if (!/^(?:approve|changes|pass|fail)$/.test(v.verdict))
			return {
				problem: 'verdict는 "approve", "changes", "pass", "fail" 가운데 하나다',
			};
		if (!Array.isArray(v.findings)) return { problem: "findings 배열이 없다" };
		const bad = v.findings.find(
			(f) => !LEVELS.slice(1).includes(f?.severity) || !f.what,
		);
		if (bad)
			return {
				problem:
					"지적마다 severity(low, medium, high)와 what(일어나는 순서와 결과)이 있어야 한다",
			};
		return { verdict: v };
	}
	return { problem: "마지막 메시지에 판정 JSON이 없다" };
}
// 눈이 일을 시작했다(SubagentStart 훅). 시작한 뒤에는 그 부름을 버리지 않고, 시작한 적 없는 눈의 판정을 지어낼 수 없다
export function markStart(root, eye) {
	const ask = loadWork(root)?.cycle.asks.at(-1);
	if (ask && EYES[eye]) keepVerdict(root, ask, eye, Date.now(), "start");
}
// 눈이 돌아왔다. 훅(SubagentStop)이나 dev-cycle verdict(byHand)가 부른다. 반환: 받지 못했으면 그 까닭
export function recordVerdict(
	root,
	config,
	eye,
	text,
	now,
	{ byHand = false } = {},
) {
	const ask = loadWork(root)?.cycle.asks.at(-1);
	if (!EYES[eye]) return null;
	if (!ask)
		return byHand ? "부른 눈이 없다. check가 부르라고 할 때 부른다" : null;
	if (byHand && process.env.CLAUDECODE && !ask.started?.includes(eye))
		return `${eye}가 시작된 기록이 없다. 판정은 그 에이전트를 불러서 받는다`;
	// 기록은 커밋된다. 이 기기의 절대 경로를 남기지 않는다
	const { verdict: v, problem } = parseVerdict(
		String(text ?? "").replaceAll(`${root}/`, ""),
	);
	if (problem) return problem;
	const touched = changesBetween(root, ask.tree, now, config).source;
	keepVerdict(root, ask, eye, {
		eye,
		at: Date.now(),
		verdict: v.verdict,
		findings: v.findings.map((f) => ({
			severity: f.severity,
			...(f.surface ? { surface: f.surface } : {}),
			where: f.where ?? f.test ?? "",
			what: f.what,
			...(f.fix ? { fix: f.fix } : {}),
		})),
		...(v.unsure?.length ? { unsure: v.unsure } : {}),
		...(v.spec ? { spec: v.spec } : {}),
		// 눈이 일하는 동안 앱 코드가 바뀌었으면 남긴다. 눈은 코드를 고치지 않는다
		...(touched.length ? { touched } : {}),
		...(byHand ? { byHand } : {}),
	});
	return null;
}
// 코드를 읽는 눈이 마지막으로 본 뒤에 고친 것. big이면 다시 보일 만하고(위험한 줄이 있거나 크다), again이면 아직 바퀴가 남아 보여야 한다
export function sinceSeen(root, { asks }, now, config) {
	if (!asks.length) return null;
	const { tree } =
		asks.findLast((a) => a.eyes.includes("prokit-reviewer")) ?? asks.at(-1);
	const c = changesBetween(root, tree, now, config);
	const big = c.risk.length > 0 || c.lines > config.eyes.review;
	// 앱을 띄우지 못해 미뤘다 부른 것은 바퀴로 세지 않는다
	const rounds = asks.filter((a, i) => !i || !a.owed).length;
	return { ...c, tree, big, again: big && rounds < MAX_ROUNDS };
}
// 마지막으로 부른 눈 가운데 아직 결과가 없는 것
export const missingEyes = ({ asks }) => {
	const ask = asks.at(-1);
	return ask
		? ask.eyes.filter((e) => !ask.verdicts.some((v) => v.eye === e))
		: [];
};
