// 앱을 띄우고, 화면을 찍어 재고, 사용 시나리오(e2e/*.flow.mjs)를 한꺼번에 돌린다
import { execFileSync, spawn } from "node:child_process";
import {
	existsSync,
	globSync,
	mkdirSync,
	openSync,
	readdirSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { cpus, homedir } from "node:os";
import { join, sep } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { readJson, run, STATE_DIR, UsageError } from "./core.mjs";
import { dropAccounts, localDatabase } from "./db.mjs";
import { screenDir } from "./measure.mjs";

// 웹 앱의 폴더, 주소, 띄우는 명령. .dev-cycle.json의 app으로 바꿀 수 있다
export function appOf(root, config) {
	const dir =
		config.app?.dir ??
		(existsSync(join(root, "apps/web/package.json")) ? "apps/web" : ".");
	const scripts = readJson(join(root, dir, "package.json"), {}).scripts ?? {};
	const port = scripts.dev?.match(/(?:--port|-p)[= ](\d+)/)?.[1] ?? "3000";
	const top = readJson(join(root, "package.json"), {}).scripts ?? {};
	return {
		dir,
		url: `http://localhost:${port}`,
		...config.app,
		// 글로 적어도 받는다: "pnpm dev:web"
		dev:
			typeof config.app?.dev === "string"
				? config.app.dev.split(/\s+/)
				: (config.app?.dev ??
					(top["dev:web"] ? ["pnpm", "dev:web"] : ["pnpm", "dev"])),
	};
}
const answers = async (url, wait = 30_000) => {
	try {
		const r = await fetch(url, { signal: AbortSignal.timeout(wait) });
		await r.arrayBuffer();
		return true;
	} catch {
		return false;
	}
};
const lsof = (args) => {
	try {
		return execFileSync("lsof", args, {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		});
	} catch {
		return "";
	}
};
const folderOf = (pid) =>
	lsof(["-a", "-p", pid, "-d", "cwd", "-Fn"]).match(/^n(.*)$/m)?.[1];
// 그 포트를 듣는 프로세스와 그 폴더. 남의 서버를 우리 앱으로 알고 시험하거나 끄지 않게 한다
function holder(port) {
	const pid = lsof(["-tnP", `-iTCP:${port}`, "-sTCP:LISTEN"]).split("\n")[0];
	return pid ? { pid, dir: folderOf(pid) } : null;
}
const within = (root, dir) => {
	const real = realpathSync(root);
	return dir === real || dir?.startsWith(real + sep);
};
// 앞에서 이 명령이 띄운 개발 서버만 끈다. 번호가 다른 프로세스에 다시 쓰였으면 끄지 않는다
function stopOurs(root) {
	const pid = readJson(join(root, STATE_DIR, "dev.json"))?.pid;
	if (!pid || !within(root, folderOf(String(pid)))) return false;
	try {
		process.kill(-pid, "SIGTERM");
		return true;
	} catch {
		return false;
	}
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// 첫 컴파일에서 굳는 때가 있다(2027-01-01 실측). 이만큼 답이 없으면 우리가 띄운 것을 끄고 한 번만 다시 띄운다
const START_LIMIT = 60_000;
async function launch(root, app) {
	mkdirSync(join(root, STATE_DIR), { recursive: true });
	const log = openSync(join(root, STATE_DIR, "dev.log"), "w");
	const child = spawn(app.dev[0], app.dev.slice(1), {
		cwd: root,
		detached: true,
		stdio: ["ignore", log, log],
	});
	child.unref();
	writeFileSync(
		join(root, STATE_DIR, "dev.json"),
		JSON.stringify({ pid: child.pid, url: app.url }),
	);
	const until = Date.now() + START_LIMIT;
	while (Date.now() < until && child.exitCode === null) {
		if (await answers(app.url, until - Date.now())) return true;
		await sleep(500);
	}
	return false;
}
export async function serve(root, config) {
	const app = appOf(root, config);
	const port = new URL(app.url).port || "80";
	const held = holder(port);
	if (held?.dir && !within(root, held.dir))
		throw new UsageError(
			`포트 ${port}은 다른 폴더의 서버(${held.dir})가 쓰고 있다. 끄지 않는다. 그 서버를 직접 끄거나 이 프로젝트의 포트를 바꾼 뒤 다시 한다`,
		);
	if (await answers(app.url, held ? START_LIMIT : 3000)) return app;
	if (held && !stopOurs(root))
		throw new UsageError(
			`이 프로젝트의 서버(PID ${held.pid})가 포트 ${port}에서 답하지 않는다. 직접 띄운 서버라 끄지 않았다. 그 서버를 다시 띄운 뒤 한다`,
		);
	for (let i = 0; i < 2; i++) {
		if (i || held) await sleep(1500);
		if (await launch(root, app)) return app;
		stopOurs(root);
	}
	throw new UsageError(
		`개발 서버가 ${app.url}에서 답하지 않는다(두 번 띄웠다). ${STATE_DIR}/dev.log를 본다`,
	);
}

// 이미 있는 Chrome을 이 순서로 찾는다. 기기의 Chrome은 닫는 데만 4~5초가 걸려(시험용은 0.1초. 2027-01-02 실측) 맨 뒤다
function chrome() {
	const base = join(homedir(), ".agent-browser/browsers");
	for (const pattern of [
		join(base, "*/*.app/Contents/MacOS/*"),
		join(base, "*/chrome"),
		join(base, "*/chrome-linux*/chrome"),
		"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
		"/usr/bin/google-chrome*",
		"/usr/bin/chromium*",
	]) {
		const found = globSync(pattern).sort().at(-1);
		if (found) return found;
	}
	return null;
}
const plain = (s) => stripVTControlCharacters(s ?? "");
export const scenarioFiles = (root) => globSync(join(root, "e2e/*.flow.mjs"));

// 바뀐 파일에서 볼 화면을 짐작한다. 동적 경로는 주소를 알 수 없어 --url로 받는다
export function routesOf(app, files) {
	const base = `${app.dir === "." ? "" : `${app.dir}/`}(?:src/)?app/`;
	const re = new RegExp(`^${base}(.*?)[^/]+$`);
	const out = new Set();
	for (const f of files) {
		const at = f.match(re)?.[1];
		// route.ts는 화면이 아니다. 열면 그 동작(정리 작업 등)이 돈다
		if (
			at === undefined ||
			/(?:^|\/)api\//.test(at) ||
			/(?:^|\/)route\.[jt]s$/.test(f)
		)
			continue;
		const parts = at.split("/").filter((p) => p && !/^[(@_]/.test(p));
		if (!parts.some((p) => p.startsWith("["))) out.add(`/${parts.join("/")}`);
	}
	return [...out];
}

export async function tryOut(
	root,
	config,
	{ filter = [], urls = [], n = 0, specs = true, failed = false } = {},
) {
	if (!existsSync(join(root, "node_modules/@playwright/test")))
		throw new UsageError(
			"사용 시나리오를 돌릴 @playwright/test가 없다 → pnpm add -D -w @playwright/test",
		);
	const dir = join(root, STATE_DIR, "try");
	if (failed && !readJson(join(dir, "out/.last-run.json"))?.failedTests?.length)
		throw new UsageError(
			"지난번에 실패한 시나리오가 없다 → pnpm dev-cycle try",
		);
	const app = await serve(root, config);
	// 처음 여는 화면은 컴파일이 오래 걸린다. 미리 열어 시험이 기다리지 않게 한다
	await Promise.all(urls.map((u) => answers(new URL(u, app.url), 60_000)));
	const shots = join(root, STATE_DIR, "screens", String(n));
	// 잰 값은 사진과 따로 둔다. 디자이너에게는 사진 폴더만 알려 준다
	const measures = join(root, STATE_DIR, "measure", String(n));
	mkdirSync(dir, { recursive: true });
	if (urls.length) {
		rmSync(shots, { recursive: true, force: true });
		rmSync(measures, { recursive: true, force: true });
		// 사진은 최근 세 번만 남긴다
		for (const old of readdirSync(join(root, STATE_DIR), {
			withFileTypes: true,
		})
			.filter((d) => d.name === "screens")
			.flatMap((d) => readdirSync(join(root, STATE_DIR, d.name)))
			.filter((d) => Number(d) <= n - 3))
			for (const kind of ["screens", "measure"])
				rmSync(join(root, STATE_DIR, kind, old), {
					recursive: true,
					force: true,
				});
	}
	// 눈과 check가 함께 돌려도 남의 결과를 읽지 않게 프로세스마다 따로 쓴다
	const resultFile = join(dir, `result-${process.pid}.json`);
	const configFile = join(dir, `playwright-${process.pid}.config.mjs`);
	const executablePath = chrome();
	writeFileSync(
		configFile,
		`import { defineConfig } from "@playwright/test";
export default defineConfig({
	fullyParallel: true, workers: ${Math.max(2, Math.min(10, Math.floor(cpus().length / 2)))}, timeout: 45000, expect: { timeout: 8000 }, retries: 1,
	outputDir: ${JSON.stringify(join(dir, "out"))},
	reporter: [["json", { outputFile: ${JSON.stringify(resultFile)} }]],
	use: { baseURL: ${JSON.stringify(app.url)}, viewport: { width: 390, height: 844 }, locale: "ko-KR", actionTimeout: 6000, screenshot: "only-on-failure", launchOptions: ${JSON.stringify(executablePath ? { executablePath } : {})} },
	projects: [
		{ name: "e2e", testDir: ${JSON.stringify(join(root, "e2e"))}, testMatch: "*.flow.mjs" },
		{ name: "screens", testDir: ${JSON.stringify(join(root, "scripts/dev-cycle"))}, testMatch: "screens.flow.mjs" },
		{ name: "scroll", testDir: ${JSON.stringify(join(root, "scripts/dev-cycle"))}, testMatch: "scroll.flow.mjs", dependencies: ["screens"], fullyParallel: false },
	],
});
`,
	);
	const db = localDatabase(root, app.dir);
	const mark = `try${Date.now().toString(36)}`;
	const started = Date.now();
	const hasSpecs = specs && scenarioFiles(root).length > 0;
	const args = [
		// =로 붙인다. 띄어 쓰면 Playwright가 뒤의 파일 이름까지 프로젝트 이름으로 읽는다
		...(urls.length ? ["--project=screens", "--project=scroll"] : []),
		...(hasSpecs ? ["--project=e2e"] : []),
		...(failed ? ["--last-failed"] : []),
		...filter.flatMap((f) => (f.endsWith(".mjs") ? [f] : ["-g", f])),
	];
	if (!args.length) return { ok: true, text: "", count: 0, screens: [] };
	const { out: printed } = await run(
		root,
		`시험${hasSpecs ? "" : " 화면만"}`,
		join(root, "node_modules/.bin/playwright"),
		["test", "--config", configFile, ...args],
		{
			TRY_ORIGIN: app.url,
			TRY_DATABASE_URL: db ?? "",
			TRY_RUN: mark,
			TRY_URLS: urls.join(","),
			TRY_SHOTS: shots,
			TRY_MEASURE: measures,
			FORCE_COLOR: "0",
		},
	);
	rmSync(configFile, { force: true });
	dropAccounts(root, db, mark);
	const result = readJson(resultFile);
	rmSync(resultFile, { force: true });
	if (!result)
		return {
			ok: false,
			text: plain(printed).slice(-3000),
			count: 0,
			screens: [],
		};
	return {
		...summary(root, result, {
			sec: (Date.now() - started) / 1000,
			named: filter.length > 0 || !urls.length,
			noBrowser: !executablePath,
		}),
		screens: urls.map((u) =>
			readScreens(
				root,
				u,
				join(shots, screenDir(u)),
				join(measures, screenDir(u)),
			),
		),
	};
}
function summary(root, result, { sec, named, noBrowser }) {
	const all = [];
	const walk = (s) => {
		all.push(...(s.specs ?? []));
		for (const x of s.suites ?? []) walk(x);
	};
	for (const s of result.suites ?? []) walk(s);
	const skipped = (t) =>
		t.tests.every((x) => x.status === "skipped") || undefined;
	const tests = all.filter((t) => !t.title.startsWith("화면 ") && !skipped(t));
	const why = (t, last = t.tests[0]?.results.at(-1)) => {
		const shot = last?.attachments?.find((a) => a.name === "screenshot")?.path;
		const at = last?.error?.location;
		return [
			...plain(last?.error?.message ?? last?.status)
				.split("\n")
				.filter(Boolean)
				.slice(0, 9),
			`${at ? `${at.file.replace(`${root}/`, "")}:${at.line}` : ""}${shot ? ` 사진 ${shot.replace(`${root}/`, "")}` : ""}`,
		].join("\n    ");
	};
	const lines = (result.errors ?? []).map(
		(e) => `쓸 수 없는 시험: ${plain(e.message).slice(0, 900)}`,
	);
	const passed = tests.filter((t) => t.ok);
	if (tests.length)
		lines.push(
			`시나리오 ${tests.length}개 중 ${passed.length}개 통과 (${sec.toFixed(0)}초)`,
		);
	if (named) lines.push(...passed.map((t) => `  통과 ${t.title}`));
	const slow = passed
		.map((t) => [t.title, t.tests[0].results.at(-1).duration / 1000])
		.filter(([, s]) => s > 6);
	if (named && slow.length)
		lines.push(
			`  느린 시험(기다리는 시간을 clock.fastForward와 hold의 free()로 없앤다): ${slow.map(([title, s]) => `${title} ${s.toFixed(0)}초`).join("; ")}`,
		);
	const left = all.filter((t) => !t.title.startsWith("화면 ") && skipped(t));
	if (left.length)
		lines.push(
			`  건너뛴 시험 ${left.length}개(돌지 않았다): ${left.map((t) => t.title).join("; ")}`,
		);
	const failed = all.filter((t) => !t.ok);
	lines.push(...failed.map((t) => `\n  실패 ${t.title}\n    ${why(t)}`));
	// 실패한 시험은 명령이 한 번 더 돌린다. 그때 통과하면 흔들리는 시험이나 겹침에 약한 코드다
	lines.push(
		...all
			.filter((t) => t.tests.some((x) => x.status === "flaky"))
			.map(
				(t) =>
					`\n  흔들림 ${t.title}: 한 번 실패하고 다시 돌리니 통과했다\n    ${why(t, t.tests[0].results[0])}`,
			),
	);
	if (noBrowser && failed.length)
		lines.push(
			"\nChrome을 찾지 못했다 → agent-browser install이나 pnpm exec playwright install chromium",
		);
	return {
		ok: !failed.length && !(result.errors ?? []).length,
		text: lines.join("\n"),
		count: tests.length,
		passed: passed.length,
		failed: failed.map((t) => t.title),
	};
}
// 크기와 사람 이름처럼 찍을 때마다 달라지는 것을 뺀 꼴. 같은 지적을 한 번만 알리는 데 쓴다
const shape = (x) =>
	x.replace(/ ".*" right=/, " right=").replaceAll(/\d+(?:\.\d+)?/g, "#");
// 찍은 화면의 측정값에서 고칠 것만 추린다
function readScreens(root, url, dir, measured) {
	const scroll = readJson(join(measured, "scroll.json"))?.scroll;
	const files = globSync(join(measured, "*.json"))
		.map((f) => readJson(f))
		.filter((f) => f?.seen);
	const seen = files.flatMap((f) => f.seen);
	const few = (pick) =>
		[...new Map(seen.flatMap(pick).map((x) => [shape(x), x])).values()].slice(
			0,
			4,
		);
	const found = [
		[
			"가로 넘침",
			few((x) =>
				x.overflow.over
					? [`${x.who} ${x.width}px ${x.overflow.culprits[0] ?? ""}`]
					: [],
			),
		],
		[
			"글자 대비",
			few((x) =>
				x.contrast.fail
					.filter((c) => !c.decorative)
					.map((c) => `"${c.text}" ${c.ratio}(${x.theme})`),
			),
		],
		[
			"24px보다 작은 누름",
			few((x) => x.touchTargets.under24.map((c) => `${c.el} ${c.w}x${c.h}`)),
		],
		["이름 없는 누름", few((x) => x.touchTargets.unnamed)],
		["끊긴 링크", [...new Set(files.flatMap((f) => f.dead))].slice(0, 6)],
		[
			"되풀이한 요청",
			few((x) => x.requests.repeated.map((c) => `${c.url}×${c.n}`)),
		],
		["콘솔 오류", [...new Set(files.flatMap((f) => f.errors))].slice(0, 4)],
	].filter(([, list]) => list.length);
	return {
		url,
		dir: dir.replace(`${root}/`, ""),
		shots: seen.length,
		calls: Math.max(0, ...seen.map((x) => x.requests.api)),
		...(scroll ? { scroll } : {}),
		found: found.map(([name, list]) => `${name} [${list.join("; ")}]`),
		marks: found.flatMap(([name, list]) =>
			list.map((x) => `${name} ${shape(x)}`),
		),
	};
}
