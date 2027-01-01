// 끝난 일의 기록: 요청, 바뀐 것, 확인, 지적, 사용자 확인을 기계가 아는 대로 남긴다
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";
import {
	changesBetween,
	clearWork,
	endTurn,
	git,
	loadWork,
	openTurn,
	openWork,
	prompts,
	requestsOf,
	snapshot,
	titleOf,
	UsageError,
} from "./core.mjs";
import { missingEyes, sinceSeen } from "./eyes.mjs";
import { links, readPlan, setTask } from "./plan.mjs";
import { hideSecrets } from "./secrets.mjs";

const today = () =>
	new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(
		new Date(),
	);
const squash = (s) => s.replaceAll(/\s+/g, " ").trim();
const slug = (s) =>
	squash(s)
		.replaceAll(/[^\p{L}\p{N}]+/gu, "-")
		.replaceAll(/^-|-$/g, "")
		.slice(0, 40) || "일";

// 사용자의 말을 지어내지 않게, 훅이 남긴 실제 말에 있는지 본다. 훅이 없는 도구에서는 볼 수 없어 그대로 받는다
function checkQuote(root, quote, since) {
	if (process.env.DEV_CYCLE_LOOP)
		throw new UsageError(
			"loop가 띄운 세션에는 답할 사용자가 없다 → --pending으로 닫는다",
		);
	const said = prompts(root);
	if (!said.length) return;
	const fresh = said.filter((p) => p.at >= since);
	if (fresh.some((p) => squash(p.text).includes(squash(quote)))) return;
	throw new UsageError(
		fresh.length
			? `"${squash(quote).slice(0, 60)}"는 확인한 뒤의 사용자 말에 없다. 사용자가 쓴 그대로 옮긴다(마지막 말: "${squash(fresh.at(-1).text).slice(0, 80)}")`
			: "마지막 확인 뒤로 사용자가 아직 답하지 않았다. 보고하고 답을 기다린다. 사용자가 확인을 나중에 하겠다고 했으면 --pending으로 닫는다",
	);
}

export function close(root, config, { quote, pending, without, note } = {}) {
	const work = loadWork(root);
	if (!work) throw new UsageError("닫을 일이 없다");
	const now = snapshot(root);
	const c = changesBetween(root, work.from, now, config);
	if (
		c.files.length &&
		(!work.green ||
			changesBetween(root, work.green.tree, now, config).files.length)
	)
		throw new UsageError(
			"확인하지 않은 변경이 있다 → pnpm dev-cycle check를 통과시킨 뒤 닫는다",
		);
	const missing = missingEyes(work.cycle);
	if (missing.length && !without)
		throw new UsageError(
			`${missing.join(", ")}의 결과가 없다 → 부르고 결과를 받는다. 이 도구에서 부를 수 없으면 --without "이유"로 닫는다. 리뷰하지 못했다고 기록된다`,
		);
	if (!without && sinceSeen(root, work.cycle, now, config)?.again)
		throw new UsageError(
			"남의 눈이 본 뒤에 고친 줄을 다시 보이지 않았다 → pnpm dev-cycle check가 시키는 대로 보인 뒤 닫는다",
		);
	if (!quote?.trim() && !pending)
		throw new UsageError(
			'사용자가 확인한 말을 그대로 준다 → pnpm dev-cycle close "<사용자 말>". 확인을 나중에 받기로 했으면 --pending',
		);
	if (quote) checkQuote(root, quote, work.green?.at ?? work.at);

	const title = hideSecrets(root, titleOf(root, work));
	const dir = join(root, config.archiveDir);
	mkdirSync(dir, { recursive: true });
	let name = `${today()}-${slug(title)}`;
	for (let i = 2; existsSync(join(dir, `${name}.md`)); i++)
		name = `${name.replace(/-\d$/, "")}-${i}`;
	const path = `${config.archiveDir}/${name}.md`;
	writeFileSync(
		join(root, path),
		hideSecrets(
			root,
			recordText(root, work, { title, now, c, quote, without, note }),
		),
	);
	if (work.task) {
		const link = `[기록](${path.replace(/^tasks\//, "")})`;
		const row = readPlan(root, config)?.tasks.find((t) => t.id === work.task);
		// 물을 것을 남기고 멈춘 Task는 만든 데까지 닫아도 멈춤이다
		setTask(
			root,
			config,
			work.task,
			row?.status === "멈춤" && !quote
				? { record: `${row.record} ${link}` }
				: {
						status: quote ? "완료" : "확인 대기",
						record: [...links(row), link].join(" "),
					},
		);
	}
	clearWork(root, work);
	return path;
}
// 기록 없이 일을 놓는다. 사용자가 직접 고친 것이거나 그만두는 일이다. 바뀐 코드는 그대로 둔다
export function drop(root, config) {
	const work = loadWork(root) ?? (openTurn(root) ? openWork(root) : null);
	if (!work) throw new UsageError("놓을 일이 없다");
	const { files } = changesBetween(root, work.from, snapshot(root), config);
	const row = readPlan(root, config)?.tasks.find((t) => t.id === work.task);
	if (row?.status === "진행") setTask(root, config, row.id, { status: "대기" });
	clearWork(root, work);
	// 사람이 놓은 것이면 에이전트가 일하는 중이라는 표시도 내린다. 에이전트가 이어서 일하면 다음 명령에서 다시 올라간다
	endTurn(root);
	return `기록 없이 놓았다. ${files.length ? `바뀐 코드 ${files.length}개는 그대로 있다(${files.slice(0, 5).join(", ")}). 네가 고친 것이면 확인하지 않았다고 보고에 적는다` : "바뀐 코드는 없다"}`;
}
function recordText(root, work, { title, now, c, quote, without, note }) {
	const cycles = [...(work.past ?? []), work.cycle];
	const verdicts = cycles.flatMap((x) => x.asks.flatMap((a) => a.verdicts));
	const findings = verdicts.flatMap((v) => v.findings);
	const unsure = verdicts.flatMap((v) => v.unsure ?? []);
	const lines = [
		`# ${title}`,
		"",
		`- 날짜: ${today()} · 기준: ${work.base?.slice(0, 8) ?? "없음"} · 걸린 시간: ${Math.max(1, Math.round((Date.now() - work.at) / 60_000))}분 · 확인 ${work.n}번`,
		...(work.task ? [`- Task: ${work.task}`] : []),
		"",
		"## 요청",
		...(requestsOf(root, work).map((s) =>
			s.slice(0, 1500).replaceAll(/^/gm, "> "),
		) || []),
		"",
		"## 바뀐 것",
		"```",
		git(root, ["diff", "--stat=100", "-M", work.from, now])
			.trim()
			.split("\n")
			.slice(-40)
			.join("\n"),
		"```",
		"",
		"## 확인",
		`- 기계: ${c.files.length ? work.green?.results.join(", ") || "통과한 것이 없다" : "바뀐 코드 없음"}`,
		...(work.green?.unseen?.length
			? [`- 보지 못함: ${work.green.unseen.join(", ")}`]
			: []),
		...(work.green?.found?.length
			? [`- 화면에 남은 것: ${work.green.found.join(" · ")}`]
			: []),
		...verdicts.map(
			(v) =>
				`- ${v.eye}: ${v.verdict}, 지적 ${v.findings.length}개${v.byHand ? "(훅이 아니라 명령으로 남긴 판정)" : ""}${v.touched ? `, 일하는 동안 앱 코드가 바뀜(${v.touched.join(", ")})` : ""}`,
		),
		...cycles
			.filter((x) => x.skipped)
			.map(
				({ skipped }) =>
					`- 부르지 않은 눈: ${skipped.eyes.join(", ")}(앱을 띄우지 않음: ${skipped.why})`,
			),
		...(without ? [`- 부르지 못한 눈: ${without}`] : []),
		...(!verdicts.length && !without && c.files.length
			? ["- 남의 눈: 필요 없음"]
			: []),
		...(findings.length
			? [
					"",
					"## 지적",
					...findings.map(
						(f) =>
							`- [${f.surface ?? "그 밖"}] ${f.severity} ${f.where}: ${squash(f.what).slice(0, 300)}`,
					),
				]
			: []),
		...(unsure.length || note
			? [
					"",
					"## 남긴 것",
					...(note ? [`- ${squash(note)}`] : []),
					...unsure.map((u) => `- 확인하지 못함: ${squash(String(u))}`),
				]
			: []),
		"",
		"## 사용자 확인",
		quote ? `"${squash(quote)}"` : "대기",
		"",
	];
	return lines.join("\n");
}
// 확인을 나중에 받기로 하고 닫은 기록. 이름은 확장자를 뺀 파일 이름이다
const WAITING = /(## 사용자 확인\n)대기\n/;
const recordFile = (root, config, name) =>
	join(root, config.archiveDir, `${name.replace(/^.*\/|\.md$/g, "")}.md`);
export function waiting(root, config) {
	const dir = join(root, config.archiveDir);
	const asked = (name) =>
		WAITING.test(readFileSync(recordFile(root, config, name), "utf8"));
	return existsSync(dir)
		? readdirSync(dir)
				.filter((n) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(n))
				.map((n) => n.slice(0, -3))
				.filter(asked)
		: [];
}
// 나중에 받은 확인: 확인 대기인 Task나 기록을 완료로 바꾼다. 이름이 아닌 말은 사용자의 말이다
export function confirm(root, config, words) {
	const tasks = readPlan(root, config)?.tasks ?? [];
	const names = new Set([...tasks.map((t) => t.id), ...waiting(root, config)]);
	const name = (w) => w.replace(/^.*\/|\.md$/g, "");
	const ids = words.filter((w) => names.has(name(w))).map(name);
	const quote = words.filter((w) => !names.has(name(w))).join(" ");
	if (!ids.length || !quote)
		throw new UsageError(
			'pnpm dev-cycle confirm <Task나 기록 이름…> "<사용자 말>"',
		);
	for (const id of ids) {
		const row = tasks.find((t) => t.id === id);
		const files = (row ? links(row).map((l) => l.slice(5, -1)) : [id])
			.map((f) => recordFile(root, config, f))
			.filter((f) => existsSync(f));
		// 그 일을 닫은 뒤에 한 말이어야 확인이다
		if (!row || row.status === "확인 대기")
			checkQuote(
				root,
				quote,
				Math.max(0, ...files.map((f) => statSync(f).mtimeMs)),
			);
		if (row) setTask(root, config, id, { status: "완료" }, "확인 대기");
		for (const file of files)
			writeFileSync(
				file,
				readFileSync(file, "utf8").replace(
					WAITING,
					(_, head) => `${head}"${squash(quote)}" (${today()})\n`,
				),
			);
	}
	return ids;
}

// 조종 루프: 최근 기록에서 같은 갈래의 지적이 세 작업 넘게 나왔으면 알린다. 글이 아니라 검사로 옮길 때다
const RECENT = 20;
const OFTEN = 3;
export function repeatedFindings(root, config) {
	const dir = join(root, config.archiveDir);
	if (!existsSync(dir)) return [];
	const seen = new Map();
	for (const f of readdirSync(dir)
		.filter((n) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(n))
		.sort()
		.slice(-RECENT)) {
		const text = readFileSync(join(dir, f), "utf8");
		const kinds = new Map(
			[...text.matchAll(/^- \[([^\]]+)\] (?:medium|high) (.*)$/gm)].map((m) => [
				m[1],
				m[2],
			]),
		);
		for (const [kind, what] of kinds)
			if (kind !== "그 밖") seen.set(kind, [...(seen.get(kind) ?? []), what]);
	}
	return [...seen]
		.filter(([, list]) => list.length >= OFTEN)
		.sort((a, b) => b[1].length - a[1].length)
		.map(
			([kind, list]) =>
				`${kind}: 최근 작업 ${list.length}개에서 나왔다. 예: ${list.at(-1).slice(0, 160)}`,
		);
}
