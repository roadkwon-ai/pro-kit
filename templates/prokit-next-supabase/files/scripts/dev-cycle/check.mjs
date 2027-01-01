// 기계 확인: 포맷, 타입, 린트, 빌드, 테스트, 마이그레이션, 비밀값, 화면, 시나리오를 함께 돌리고 다음에 할 일 하나를 말한다
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { appOf, routesOf, scenarioFiles, serve, tryOut } from "./app.mjs";
import {
	changesBetween,
	loadWork,
	openWork,
	prompts,
	readJson,
	readVerdicts,
	run,
	STATE_DIR,
	saveWork,
	scenariosFor,
	snapshot,
	TEST_FILE,
	titleOf,
	UsageError,
} from "./core.mjs";
import { migrationDrift, testDatabase } from "./db.mjs";
import {
	EYES,
	eyesFor,
	missingEyes,
	sinceSeen,
	uiSkill,
	writeBrief,
	writeRecheck,
} from "./eyes.mjs";
import { repeatedFindings } from "./record.mjs";
import { secretsBetween } from "./secrets.mjs";

// 같은 실패가 이만큼 이어지면 방법을 바꾸게 하고, 그래도 이어지면 멈추고 보고하게 한다
const TURN_AFTER = 3;
const STOP_AFTER = 5;

const sh = async (root, name, command, env) => {
	const r = await run(root, name, "bash", ["-c", command], {
		CI: "1",
		FORCE_COLOR: "0",
		TURBO_UI: "false",
		...env,
	});
	return { name, ok: r.code === 0, sec: r.sec, out: r.out };
};
const DULL =
	/^\s*$|Packages in scope|Running .* in \d+ packages|Remote caching|cache (?:hit|miss)|• turbo|^\s*(?:Tasks|Cached|Time):/;
// 고칠 때 볼 줄만 남긴다. 전체 출력은 직접 돌려 본다
const trim = (out) =>
	stripVTControlCharacters(out)
		.split("\n")
		.filter((l) => !DULL.test(l))
		.slice(-45)
		.join("\n");

const fingerprint = (r) =>
	`${r.name}:${createHash("sha256")
		.update(
			trim(r.out)
				.replaceAll(/\d+(?:\.\d+)?/g, "#")
				.slice(0, 4000),
		)
		.digest("hex")
		.slice(0, 12)}`;

export async function check(
	root,
	config,
	{ url, request, title, noApp, all = false } = {},
) {
	const open = loadWork(root);
	const work = open ?? openWork(root, { request, title });
	if (request) work.request = request;
	if (title) work.title = title;
	if (url) work.urls = url.split(",").filter(Boolean);
	const say = [];
	const first = snapshot(root);
	const { from } = work;
	let c = changesBetween(root, from, first, config);
	if (!c.files.length && !all) {
		if (url && !noApp) return lookOnly(root, config, work);
		if (open) saveWork(root, work);
		return {
			code: 0,
			text: "바뀐 코드가 없다. 지금 화면을 평가만 하려면 --url /경로를 준다.",
			state: "none",
		};
	}

	const { commands } = config;
	const ui = c.areas.has("ui") || all;
	const app = appOf(root, config);
	// 지운 쪽은 열 수 없다
	const pages = c.source.filter((f) => existsSync(join(root, f)));
	const urls = ui ? (work.urls ?? routesOf(app, pages)).slice(0, 6) : [];
	// 화면을 바꿨는데 볼 곳을 모르면 아무것도 보지 않고 통과하게 된다. 오래 걸리는 확인을 돌리기 전에 묻는다
	if (c.areas.has("ui") && !urls.length && !noApp) {
		saveWork(root, work);
		return {
			code: 1,
			text: `화면을 바꿨는데 볼 주소를 모른다(${c.source
				.filter((f) => config.re.ui?.test(f))
				.slice(0, 3)
				.join(
					", ",
				)}).\n다음: 바뀐 것이 보이는 화면을 --url /경로[,/경로]로 주고 다시 돌린다. 화면에서 볼 것이 없으면 --no-app "이유"로 건너뛴다.`,
			state: "url",
		};
	}

	// 포맷과 정렬은 기계가 고친다. 바뀐 파일만 손댄다. 줄 파일이 없으면 Biome은 프로젝트 전체를 고쳐 쓴다
	const biome = join(root, "node_modules/.bin/biome");
	const tidy = c.files.filter(
		(f) =>
			existsSync(join(root, f)) && /\.(?:[cm]?[jt]sx?|css|jsonc?)$/.test(f),
	);
	if (existsSync(biome) && tidy.length)
		spawnSync(
			biome,
			["check", "--write", "--no-errors-on-unmatched", ...tidy],
			{ cwd: root },
		);
	const tested = snapshot(root);
	const testDb = commands.test ? testDatabase(root, config) : null;
	const jobs = [
		["타입", commands.typecheck],
		["린트", commands.lint],
		["빌드", commands.build],
		["테스트", commands.test],
	]
		.filter(([, command]) => command)
		.map(([name, command]) =>
			name === "테스트" && testDb?.problem
				? { name, ok: false, sec: 0, out: testDb.problem }
				: sh(
						root,
						name,
						command,
						name === "테스트" && testDb
							? { TEST_DATABASE_URL: testDb.url }
							: {},
					),
		);
	const extra = [
		...config.checks,
		...designCheck(root, config).map((x) => ({ ...x, soft: true })),
	].filter(
		({ when = "all" }) =>
			all || when === "all" || when.split("|").some((w) => c.areas.has(w)),
	);
	const specs = scenarioFiles(root).length > 0;
	const useApp =
		!noApp &&
		((ui && (urls.length > 0 || specs)) || (specs && c.areas.size > 0));
	if (!jobs.length && !extra.length && !useApp)
		throw new UsageError(
			"돌릴 확인이 하나도 없다 → .dev-cycle.json의 commands에 typecheck, lint, build, test를 적는다",
		);
	const waits = extra
		.filter((x) => !x.run.includes("{url}"))
		.map(async (x) => ({
			...(await sh(root, x.name, fill(x.run, { files: c.source }))),
			soft: x.soft,
		}));
	const appJob = useApp
		? (async () => {
				const r = await tryOut(root, config, { urls, n: work.n + 1 });
				// 화면을 보는 검사는 서버가 뜬 뒤에 돌린다
				r.extra = await onScreens(root, app, extra, urls, c.source);
				return r;
			})()
		: null;
	const results = await Promise.all([...jobs, ...waits]);
	let tried = null;
	try {
		tried = await appJob;
	} catch (e) {
		if (!(e instanceof UsageError)) throw e;
		tried = {
			ok: false,
			count: 0,
			screens: [],
			text: `\n실패: 앱\n${e.message}\n이 기기에서 앱을 띄울 수 없으면 --no-app "이유"로 건너뛴다. 보지 못했다고 기록된다.`,
		};
	}
	if (tried?.extra) results.push(...tried.extra);
	if (c.areas.has("db") && c.files.some((f) => /(?:^|\/)schema\//.test(f))) {
		const drift = migrationDrift(root, config);
		if (drift) results.push(drift);
	}
	const now = snapshot(root);
	c = changesBetween(root, from, now, config);
	const leaks = secretsBetween(root, from, now);
	if (leaks.length)
		results.push({
			name: "비밀값",
			ok: false,
			sec: 0,
			out: `${leaks.join("\n")}\n코드에 적지 말고 apps/web/.env와 .env.schema로 옮긴다`,
		});

	// 도는 동안 바뀐 코드는 어느 검사도 보지 않았다
	const late = changesBetween(root, tested, now, config);
	const moved = [
		...late.source,
		...late.files.filter((f) => TEST_FILE.test(f)),
	];
	if (moved.length)
		results.push({
			name: "확인하는 동안 바뀐 코드",
			ok: false,
			sec: 0,
			out: `${moved.slice(0, 5).join(", ")}\n고치기를 끝낸 뒤 check를 다시 돌린다`,
		});

	work.n++;
	// ok가 null이면 돌리지 못한 것이다. 통과로 치지 않는다
	const bad = results.filter((r) => r.ok === false && !r.soft);
	const good = results.filter((r) => r.ok);
	say.push(
		`확인 ${work.n}번째 · 바뀐 파일 ${c.files.length}개, 코드 ${c.lines}줄`,
		`통과: ${good.map((r) => (r.sec ? `${r.name} ${r.sec.toFixed(1)}초` : r.name)).join(" · ") || "없음"}`,
		...results.filter((r) => r.note).map((r) => `참고: ${r.note}`),
		...((c.areas.has("server") || c.areas.has("db")) && !commands.test
			? [
					"참고: 서버 코드를 바꿨는데 테스트 명령(commands.test)이 없다 → 테스트를 들여(prokit-api의 references/server-tests.md) 바꾼 동작을 시험한다. 들이지 않으면 동작을 시험하지 못했다고 보고에 적는다",
				]
			: []),
		...bad.map((r) => `\n실패: ${r.name}\n${trim(r.out)}`),
		...(tried?.screens ?? []).map(screenLine),
	);
	if (tried?.text) say.push(tried.text);

	// 같은 실패가 이어지는지 센다
	const failing = [
		...bad,
		...(tried && !tried.ok
			? [{ name: "앱", out: tried.failed?.join("\n") ?? tried.text }]
			: []),
	];
	const marks = failing.map(fingerprint);
	work.fails = Object.fromEntries(
		marks.map((m) => [m, (work.fails?.[m] ?? 0) + 1]),
	);
	const stuck = Math.max(0, ...Object.values(work.fails));
	const ok = !failing.length;
	work.checks = [
		...work.checks,
		{
			n: work.n,
			at: Date.now(),
			tree: now,
			ok,
			failed: failing.map((r) => r.name),
			...(stuck >= STOP_AFTER ? { stop: true } : {}),
		},
	].slice(-30);
	// 바뀐 것 없이 전체 확인만 돌렸으면 일을 열지 않는다
	const keep = () => {
		if (open || c.files.length) saveWork(root, work);
	};
	if (!ok) {
		keep();
		say.push(
			stuck >= STOP_AFTER
				? `\n다음: 멈춘다. 같은 실패가 ${stuck}번 이어졌다. 더 고치지 말고 무엇을 해 봤고 무엇에 막혔는지 사용자에게 보고한다.`
				: stuck >= TURN_AFTER
					? `\n다음: 방법을 바꾼다. 같은 실패가 ${stuck}번 이어졌다. 고치기를 멈추고 원인을 다시 세운다(prokit-dev-cycle "막혔을 때").`
					: "\n다음: 위 실패를 고치고 다시 check를 돌린다.",
		);
		return { code: 1, text: say.join("\n"), state: "fail" };
	}
	// 화면에서 잰 것은 원래 있던 것일 수도 있다. 처음 보는 것이 있을 때만 한 번 되돌려 고칠지 정하게 한다
	const news = unseen(root, [
		...results
			.filter((r) => r.soft)
			.map((r) => [r.name, r.ok ? [] : [fingerprint(r)]]),
		...(tried?.screens ?? []).map((s) => [s.url, s.marks]),
	]);
	if (news) {
		keep();
		say.push(
			...results
				.filter((r) => !r.ok && r.soft)
				.map((r) => `\n고칠 것: ${r.name}\n${trim(r.out)}`),
			"\n다음: 화면에서 고칠 것을 고치고 다시 check를 돌린다. 이번 일과 상관없이 원래 있던 것이거나 일부러 그런 것이면 두어도 된다. 한 번 알린 것으로는 다시 멈추지 않는다.",
		);
		return { code: 1, text: say.join("\n"), state: "look" };
	}
	work.green = {
		tree: now,
		at: Date.now(),
		results: [
			...good.map((r) => r.name),
			...(tried?.count ? [`시나리오 ${tried.passed}/${tried.count}`] : []),
			...(tried?.screens ?? []).map((s) => `화면 ${s.url}`),
		],
		unseen: [
			...results.filter((r) => r.ok === null).map((r) => r.name),
			...(noApp ? [`앱(${noApp})`] : []),
		],
		// 화면에서 잰 것은 기록에만 남긴다. 디자이너가 먼저 들으면 그쪽으로 기운다
		found: (tried?.screens ?? [])
			.filter((s) => s.found.length)
			.map((s) => `${s.url} ${s.found.join(", ")}`),
	};
	if (all)
		writeFileSync(
			join(root, STATE_DIR, "full.json"),
			JSON.stringify({
				tree: now,
				at: Date.now(),
				unseen: work.green.unseen,
			}),
		);
	if (all && !c.files.length)
		return {
			code: 0,
			text: `${say.join("\n")}\n\n전체 확인을 통과했다.`,
			state: "green",
		};
	readVerdicts(root, work);
	say.push("", await nextStep(root, config, work, now, tried, noApp));
	saveWork(root, work);
	return { code: 0, text: say.join("\n"), state: "green" };
}
// 화면마다 지금 남아 있는 지적을 적어 두고, 전에 없던 것이 있는지 답한다. 고친 것은 목록에서 빠져 되살아나면 다시 알린다
function unseen(root, now) {
	const path = join(root, STATE_DIR, "known.json");
	const known = readJson(path, {});
	const fresh = now.some(([where, marks]) =>
		marks.some((m) => !known[where]?.includes(m)),
	);
	writeFileSync(
		path,
		JSON.stringify({ ...known, ...Object.fromEntries(now) }, null, "\t"),
	);
	return fresh;
}
// 화면을 보는 검사({url})를 주소마다 돌린다
const onScreens = (root, app, extra, urls, files) =>
	Promise.all(
		extra
			.filter((x) => x.run.includes("{url}"))
			.flatMap((x) =>
				urls.map(async (u) => ({
					...(await sh(
						root,
						`${x.name} ${u}`,
						fill(x.run, { files, url: new URL(u, app.url).href }),
					)),
					soft: x.soft,
				})),
			),
	);
const screenLine = (s) =>
	s.shots
		? `화면 ${s.url}: 사진 ${s.shots}장 → ${s.dir}/, 여는 데 API 요청 ${s.calls}번.${
				s.scroll
					? ` 휴대폰 스크롤에서 50ms 넘게 멈춘 프레임 ${s.scroll.slow}개(최대 ${s.scroll.max}ms), 스크롤에 묶인 움직임 ${s.scroll.bound}개.`
					: ""
			} ${s.found.length ? `고칠 것: ${s.found.join(", ")}` : "넘침, 대비, 작거나 이름 없는 누름, 끊긴 링크, 되풀이 요청, 콘솔 오류 없음"}`
		: `화면 ${s.url}: 찍지 못했다`;
// 바뀐 코드 없이 지금 화면만 본다(평가 요청, 리디자인하기 전). 일을 열지 않는다
async function lookOnly(root, config, work) {
	const app = appOf(root, config);
	const tried = await tryOut(root, config, { urls: work.urls, specs: false });
	const design = await onScreens(
		root,
		app,
		designCheck(root, config),
		work.urls,
		[],
	);
	const to = snapshot(root);
	writeBrief(root, config, work, {
		c: changesBetween(root, to, to, config),
		to,
		results: [],
		unseen: [],
		app,
		screens: tried.screens,
		eyes: ["prokit-designer"],
		repeated: [],
	});
	return {
		code: 0,
		text: [
			...tried.screens.map(screenLine),
			...design.filter((r) => !r.ok).map((r) => `\n${r.name}\n${trim(r.out)}`),
			'\n다음: 평가하는 일이면 prokit-designer를 ".prokit/brief.md를 읽고 그대로 한다"로 부르고 결과를 보고한다. 자동 검사의 결과는 디자이너에게 알려 주지 않는다. 코드는 고치지 않는다.',
		].join("\n"),
		state: "none",
	};
}
const fill = (run, { files = [], url = "" }) =>
	run
		.replaceAll(
			"{files}",
			files.map((f) => `'${f.replaceAll("'", "'\\''")}'`).join(" "),
		)
		.replaceAll("{url}", url);
// 고른 UI 스킬의 자동 검사. 정본은 skills.manifest.json의 uiSkills.<이름>.check다
function designCheck(root, config) {
	const x = readJson(join(root, "skills.manifest.json"), {}).uiSkills?.[
		uiSkill(root, config)
	]?.check;
	return x && existsSync(join(root, x.needs)) ? [{ when: "ui", ...x }] : [];
}

const waitFor = (missing, cycle) =>
	`${missing.join(", ")}의 결과가 아직 없다. 부르지 않았으면 .prokit/${cycle.asks.at(-1).file}로 부르고, 불렀으면 기다린다. 결과를 이미 받았는데 이 말이 나오면 훅이 받지 못한 것이다 → 받은 JSON을 파일로 저장해 pnpm dev-cycle verdict <눈> < 파일로 남긴다.`;
// 통과한 뒤 할 일. 남의 눈이 필요한지, 다시 보일지, 끝인지
async function nextStep(root, config, work, now, tried, noApp) {
	const said = prompts(root).at(-1)?.at ?? 0;
	const last = work.cycle.asks.at(-1);
	// 결과가 모두 온 뒤 사용자가 새로 말했으면 그때부터 바뀐 줄로 처음부터 다시 정한다
	if (
		last &&
		!missingEyes(work.cycle).length &&
		said > Math.max(...last.verdicts.map((v) => v.at))
	) {
		work.past = [...(work.past ?? []), work.cycle];
		// 미룬 눈만 나중에 불렀으면 그때의 코드에는 reviewer가 보지 않은 줄이 있다. reviewer가 본 때부터 다시 본다
		const { tree } = sinceSeen(root, work.cycle, now, config);
		work.cycle = { from: tree, said, asks: [] };
	}
	const { cycle } = work;
	// 부르기 전에 더 고쳤으면 그 부름은 없던 것으로 하고 다시 정한다. 이미 시작한 눈이 있으면 두고, 그 뒤 고친 줄은 아래에서 다시 보인다
	if (
		missingEyes(cycle).length &&
		!cycle.asks.at(-1).verdicts.length &&
		!cycle.asks.at(-1).started?.length &&
		changesBetween(root, cycle.asks.at(-1).tree, now, config).source.length
	) {
		const { owed } = cycle.asks.pop();
		if (owed) cycle.skipped = owed;
	}
	const missing = missingEyes(cycle);
	if (missing.length) return `다음: ${waitFor(missing, cycle)}`;
	// 앞에서 앱을 띄우지 못해 부르지 않은 눈은 띄울 수 있게 됐을 때 부른다
	const debt = (!noApp && cycle.skipped) || null;
	const ask = (eyes, file) =>
		cycle.asks.push({
			eyes,
			file,
			tree: now,
			at: Date.now(),
			verdicts: [],
			...(debt ? { owed: debt } : {}),
		});
	if (!cycle.asks.length || debt) {
		const c = changesBetween(root, cycle.from, now, config);
		const wanted = [
			...new Set([
				...(debt?.eyes ?? []),
				...(cycle.asks.length ? [] : eyesFor(c, config)),
			]),
		];
		const screens = tried?.screens ?? [];
		let app = null;
		let why = noApp;
		if (
			!why &&
			wanted.length &&
			(screens.length || wanted.includes("prokit-tester"))
		)
			try {
				app = await serve(root, config);
			} catch (e) {
				if (!(e instanceof UsageError)) throw e;
				why = e.message;
			}
		// 앱을 띄울 수 없는 곳에서는 코드를 읽는 눈만 부를 수 있다
		const eyes = why ? wanted.filter((e) => e === "prokit-reviewer") : wanted;
		const left = wanted.filter((e) => !eyes.includes(e));
		cycle.skipped = left.length ? { eyes: left, why } : undefined;
		const skipped = left.length
			? ` 앱을 띄우지 않아(${why}) ${left.join(", ")}는 부르지 않는다. 화면과 동작을 보지 못했다고 보고에 적는다. 띄울 수 있게 되면 check를 다시 돌린다.`
			: "";
		if (!eyes.length)
			return `다음: 보고한다. ${left.length ? skipped.trim() : `남의 눈은 필요 없다(${c.lines}줄, 위험한 줄 없음).`}${
				c.areas.has("ui") && !tried?.count && !noApp
					? " 눌러 봐야 아는 동작을 바꿨으면 시나리오 하나를 e2e/에 쓰고 check를 다시 돌린다. check가 그 시나리오도 돌리고, 다음 변경 때도 지켜진다."
					: ""
			}`;
		ask(eyes, "brief.md");
		writeBrief(root, config, work, {
			c,
			to: now,
			results: work.green.results,
			unseen: work.green.unseen,
			app,
			screens,
			eyes,
			repeated: repeatedFindings(root, config),
		});
		const scenarios = scenariosFor(root, c.risk);
		return `다음: ${eyes.join(", ")}${eyes.length > 1 ? "를 한 메시지에서 함께" : "를"} 부른다(${eyes.map((e) => EYES[e]).join(", ")}). 지시는 ".prokit/brief.md를 읽고 그대로 한다"와 네가 확신하지 못하는 것 한두 줄이다. 기다리는 동안 앱 코드를 고치지 않는다.${skipped}${
			scenarios.length
				? `\n부르기 전에 이 시나리오를 코드에서 이미 막았는지 스스로 본다. 못 막은 것이 있으면 먼저 고치고 check를 다시 돌린다.${eyes.includes("prokit-tester") ? " 시나리오 파일은 네가 쓰지 않는다. tester가 쓴다." : ""}\n${scenarios.join("\n")}`
				: ""
		}`;
	}
	const c = sinceSeen(root, cycle, now, config);
	if (!c.source.length)
		return "다음: 보고한다. 본 뒤로 코드가 그대로라 다시 부르지 않는다.";
	if (!c.big)
		return `다음: 보고한다. 본 뒤에 고친 ${c.lines}줄은 위험한 줄이 아니라 다시 부르지 않는다.`;
	if (!c.again)
		return `다음: 보고한다. 두 바퀴를 돌았다. 마지막에 고친 ${c.lines}줄은 다시 보이지 않았다고 보고에 적는다.`;
	const again = cycle.asks.some((a) => a.eyes.includes("prokit-reviewer"));
	writeRecheck(root, { c, from: c.tree, to: now });
	ask(["prokit-reviewer"], "recheck.md");
	return `다음: ${again ? "같은 prokit-reviewer를 이어서" : "prokit-reviewer를"} 불러 .prokit/recheck.md의 고친 줄만 다시 보인다(${c.lines}줄${c.risk.length ? `, ${c.risk.map((r) => r.surface).join(", ")}` : ""}).${tried?.count ? " 사용 시나리오는 이미 다시 돌려 통과했다. 고치면서 새 동작이 생겼으면 시나리오를 더한다." : ""}`;
}

// 지금 상태와 다음에 할 일 하나
export function stateOf(root, config, work, now = snapshot(root)) {
	const min = Math.round((Date.now() - work.at) / 60_000);
	const head = `진행 중: ${titleOf(root, work)} (${min}분, 확인 ${work.n}번${work.task ? `, ${work.task}` : ""})`;
	const last = work.checks.at(-1);
	const c = changesBetween(root, work.from, now, config);
	if (!c.files.length)
		return { head, next: "바뀐 코드가 없다.", state: "none" };
	if (last?.stop && last.tree === now)
		return {
			head,
			next: "같은 실패가 이어져 멈췄다. 사용자에게 보고한다.",
			state: "stuck",
		};
	if (
		!work.green ||
		changesBetween(root, work.green.tree, now, config).files.length
	)
		return {
			head,
			next:
				last && !last.ok && last.tree === now
					? `확인이 실패한 채다(${last.failed.join(", ")}). 고치고 pnpm dev-cycle check를 돌린다.`
					: "바뀐 코드를 아직 확인하지 않았다 → pnpm dev-cycle check",
			state: "unchecked",
		};
	const missing = missingEyes(work.cycle);
	if (missing.length)
		return {
			head,
			next: waitFor(missing, work.cycle),
			state: "eyes",
			missing,
		};
	if (sinceSeen(root, work.cycle, now, config)?.again)
		return {
			head,
			next: "남의 눈이 본 뒤에 고친 줄을 아직 다시 보이지 않았다 → pnpm dev-cycle check",
			state: "unchecked",
		};
	return {
		head,
		next: '확인을 통과했다. 보고하고, 사용자가 확인하면 pnpm dev-cycle close "<사용자 말>"로 닫는다.',
		state: "done",
	};
}
