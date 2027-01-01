// 공통: git, 설정(.dev-cycle.json), 진행 중인 일(.prokit/work.json), 바뀐 코드와 위험한 줄
import { execFileSync, spawn, spawnSync } from "node:child_process";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	renameSync,
	rmSync,
	statSync,
	utimesSync,
	writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

export class UsageError extends Error {}

export const STATE_DIR = ".prokit";
const LEAST_WAIT = 120_000;
export const DEFAULTS = {
	defaultBranch: "main",
	planPath: "tasks/plan.md",
	archiveDir: "tasks/archive",
	// 경로로 가르는 영역. 프로젝트 구조가 다르면 .dev-cycle.json에서 바꾼다
	areas: {
		db: "^packages/db/",
		server:
			"^packages/(?:api|auth)/|^apps/web/src/app/(?:.+/)?(?:route|sitemap|robots|manifest)\\.[jt]sx?$|^apps/web/src/(?:.+/)?actions?\\.[jt]s$|^apps/web/src/(?:proxy|middleware|services|context|instrumentation|env\\.server)\\.[jt]s$",
		ui: "^(?:apps/web/src|packages/ui)/",
		auth: "^packages/auth/|^apps/web/src/app/api/auth/|^apps/web/src/(?:proxy|middleware|services|context|env\\.server)\\.ts$|^packages/api/src/(?:index|context)\\.ts$|^packages/db/src/schema/auth\\.ts$|(?:^|/)\\.env\\.schema$",
	},
	commands: {},
	// 프로젝트가 더한 기계 확인: [{ name, run, when: "ui|server|db|all" }]
	checks: [],
	// 남의 눈을 부르는 줄 수
	eyes: { review: 30, look: 30, design: 80 },
};

export const readJson = (path, fallback = null) => {
	try {
		return JSON.parse(readFileSync(path, "utf8"));
	} catch {
		return fallback;
	}
};

export function loadConfig(root) {
	const path = join(root, ".dev-cycle.json");
	let own = {};
	if (existsSync(path)) {
		try {
			own = JSON.parse(readFileSync(path, "utf8"));
		} catch (e) {
			throw new UsageError(`.dev-cycle.json을 읽을 수 없다: ${e.message}`);
		}
	}
	const config = {
		...DEFAULTS,
		...own,
		areas: { ...DEFAULTS.areas, ...(own.areas ?? legacyAreas(own)) },
		eyes: { ...DEFAULTS.eyes, ...own.eyes },
	};
	config.re = Object.fromEntries(
		Object.entries(config.areas).map(([name, src]) => {
			try {
				return [name, new RegExp(src)];
			} catch (e) {
				throw new UsageError(
					`.dev-cycle.json areas.${name} 정규식 오류: ${e.message}`,
				);
			}
		}),
	);
	return config;
}
// 1판의 경로 규칙(rules의 E·D·B, authPaths)을 영역으로 읽는다
export function legacyAreas({ rules, authPaths }) {
	if (!Array.isArray(rules)) return {};
	const areas = {};
	for (const [letter, name] of [
		["E", "db"],
		["D", "server"],
		["B", "ui"],
	]) {
		const match = rules.filter((r) => r.case === letter).map((r) => r.match);
		if (match.length) areas[name] = match.join("|");
	}
	if (authPaths) areas.auth = authPaths;
	return areas;
}

// 저장소의 하위 폴더에 설치한 프로젝트도 있다. diff는 그 폴더 안만, 그 폴더 기준 이름으로 본다
export const git = (root, args, options = {}) =>
	execFileSync("git", ["-c", "diff.relative=true", ...args], {
		cwd: root,
		encoding: "utf8",
		maxBuffer: 256 * 1024 * 1024,
		stdio: ["ignore", "pipe", "pipe"],
		...options,
	});
// 명령 하나를 돌려 출력과 종료 코드를 받는다. 굳은 명령은 시간을 넘기면 그 자식까지 끄고 한 번 더 돌린다(빌드와 개발 서버가 가끔 굳는다.
// 2027-01-01 실측). 시간은 지난번 걸린 시간의 다섯 배, 처음이면 10분이다. 끝난 명령의 자식이 출력을 붙잡고 있어도 기다리지 않는다
const running = new Set();
const killGroup = (pid) => {
	try {
		process.kill(-pid, "SIGKILL");
	} catch {}
};
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
	process.once(signal, () => {
		for (const pid of running) killGroup(pid);
		process.exit(130);
	});
function runOnce(root, command, args, env, limit) {
	return new Promise((done) => {
		const at = Date.now();
		let out = "";
		const child = spawn(command, args, {
			cwd: root,
			env: { ...process.env, ...env },
			detached: true,
			stdio: ["ignore", "pipe", "pipe"],
		});
		const { pid } = child;
		if (pid) running.add(pid);
		const finish = (code) => {
			clearTimeout(timer);
			running.delete(pid);
			child.stdout?.destroy();
			child.stderr?.destroy();
			done({ code, out, sec: (Date.now() - at) / 1000, late });
		};
		let late = false;
		const timer = setTimeout(() => {
			late = true;
			killGroup(pid);
		}, limit);
		for (const s of [child.stdout, child.stderr])
			s.on("data", (d) => {
				out += d;
			});
		child.on("error", (e) => {
			out += e.message;
			finish(127);
		});
		child.on("close", (code) => finish(code));
		child.on("exit", (code) => setTimeout(() => finish(code), 2000).unref());
	});
}
export async function run(root, name, command, args, env = {}) {
	const path = join(root, STATE_DIR, "times.json");
	const usual = readJson(path, {})[name];
	const limit = usual
		? Math.max(LEAST_WAIT, usual * 5000)
		: Number(process.env.DEV_CYCLE_LIMIT ?? 600_000);
	let r = await runOnce(root, command, args, env, limit);
	if (r.late) r = await runOnce(root, command, args, env, limit);
	if (r.late)
		r.out += `\n${Math.round(limit / 1000)}초 동안 끝나지 않아 껐다(두 번).${usual ? ` 보통 ${usual.toFixed(0)}초 걸린다.` : ""}`;
	if (r.code === 0) {
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(
			path,
			JSON.stringify({ ...readJson(path, {}), [name]: r.sec }),
		);
	}
	return r;
}
const tryGit = (root, args) => {
	try {
		return git(root, args).trim();
	} catch {
		return null;
	}
};
export const headCommit = (root) =>
	tryGit(root, ["rev-parse", "--verify", "--quiet", "HEAD^{commit}"]);
export const treeOf = (root, commit) =>
	tryGit(root, ["rev-parse", "--verify", "--quiet", `${commit}^{tree}`]);
export const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904";

// 지금 작업 트리를 사용자의 인덱스를 건드리지 않고 트리 객체로 남긴다. 나중에 이것과 견줘 그 뒤에 바뀐 줄만 본다.
// 진짜 인덱스를 복사해 시작하면 바뀌지 않은 파일을 다시 읽지 않는다
export function snapshot(root) {
	const real = resolve(
		root,
		git(root, ["rev-parse", "--git-path", "index"]).trim(),
	);
	const index = join(root, STATE_DIR, `index-${process.pid}`);
	mkdirSync(dirname(index), { recursive: true });
	try {
		if (existsSync(real)) {
			copyFileSync(real, index);
			// git은 파일 시각을 초 단위로 본다. 복사본의 시각이 새것이면 마지막 커밋과 같은 초에 고친 파일을 그대로라고 안다
			const { atime, mtime } = statSync(real);
			utimesSync(index, atime, mtime);
		}
		const env = { ...process.env, GIT_INDEX_FILE: index };
		try {
			git(root, ["add", "-A", "--", "."], { env });
		} catch {
			// 커밋이 없는 안쪽 저장소처럼 담을 수 없는 것이 있으면 그것만 빼고 담는다
			spawnSync("git", ["add", "-A", "--ignore-errors", "--", "."], {
				cwd: root,
				env,
			});
		}
		return git(root, ["write-tree"], { env }).trim();
	} finally {
		rmSync(index, { force: true });
	}
}

// 진행 중인 일
const workPath = (root) => join(root, STATE_DIR, "work.json");
export function loadWork(root) {
	const work = readJson(workPath(root));
	if (!work) return null;
	// 참조가 없는 트리는 git이 치울 수 있다(두 주 뒤, git gc --prune=now면 바로). 기준이 사라졌으면 지금 커밋부터 다시 본다
	const seen = [work.cycle.from, ...work.cycle.asks.map((a) => a.tree)];
	const gone = git(root, ["cat-file", "--batch-check=%(objectname)"], {
		input: [work.from, work.green?.tree, ...seen].filter(Boolean).join("\n"),
		stdio: "pipe",
	}).match(/^\w+(?= missing$)/gm);
	if (gone) {
		if (gone.includes(work.from))
			work.from = treeOf(root, "HEAD") ?? EMPTY_TREE;
		if (seen.some((t) => gone.includes(t)))
			work.cycle = { from: work.from, asks: [] };
		if (gone.includes(work.green?.tree)) delete work.green;
	}
	return readVerdicts(root, work);
}
// 판정은 눈마다 파일 하나다. 두 눈이 함께 끝나거나 check가 도는 동안 들어와도 사라지지 않는다
const verdictDir = (root) => join(root, STATE_DIR, "verdicts");
export function keepVerdict(root, ask, eye, value, kind = "json") {
	mkdirSync(verdictDir(root), { recursive: true });
	writeFileSync(
		join(verdictDir(root), `${ask.at}-${eye}.${kind}`),
		JSON.stringify(value),
	);
}
export function readVerdicts(root, work) {
	const files = existsSync(verdictDir(root))
		? readdirSync(verdictDir(root))
		: [];
	for (const ask of work.cycle.asks) {
		const mine = files.filter((f) => f.startsWith(`${ask.at}-`));
		ask.started = mine
			.filter((f) => f.endsWith(".start"))
			.map((f) => f.slice(`${ask.at}-`.length, -".start".length));
		for (const f of mine.filter((n) => n.endsWith(".json"))) {
			const v = readJson(join(verdictDir(root), f));
			if (v) ask.verdicts = [...ask.verdicts.filter((x) => x.eye !== v.eye), v];
		}
	}
	return work;
}
export function saveWork(root, work) {
	const path = workPath(root);
	mkdirSync(dirname(path), { recursive: true });
	// 훅과 명령이 함께 쓸 수 있어 통째로 바꿔 넣는다
	const temp = `${path}.${process.pid}`;
	writeFileSync(temp, `${JSON.stringify(work, null, 1)}\n`);
	renameSync(temp, path);
}
export function clearWork(root, work) {
	writeFileSync(
		join(root, STATE_DIR, "last.json"),
		`${JSON.stringify(work, null, 1)}\n`,
	);
	rmSync(workPath(root), { force: true });
	rmSync(verdictDir(root), { recursive: true, force: true });
	// 닫은 변경이 다음 일의 것으로 보이지 않게 기준을 지금으로 옮긴다. 차례가 끝나지 않았으면 이어서 지켜본다
	writeBefore(root, Boolean(openTurn(root)));
}

// 사용자의 말(훅이 남긴다). 요청과 마지막 확인의 근거다
const promptsPath = (root) => join(root, STATE_DIR, "prompts.jsonl");
export function prompts(root) {
	try {
		return readFileSync(promptsPath(root), "utf8")
			.split("\n")
			.filter(Boolean)
			.map((l) => JSON.parse(l));
	} catch {
		return [];
	}
}
// again: 같은 말이 이벤트마다 되풀이해 실려 오는 도구다(Antigravity). 반환: 새로 들은 말이면 참
export function addPrompt(root, text, { again = false } = {}) {
	// 하위 에이전트 보고나 배경 작업 알림도 같은 훅으로 온다. 사용자의 말이 아니다
	const say = String(text ?? "").trim();
	if (!say || /^(?:<|\[SYSTEM|\[harness)/i.test(say)) return false;
	const list = prompts(root);
	if (again && list.at(-1)?.text === say.slice(0, 6000)) return false;
	list.push({ at: Date.now(), text: say.slice(0, 6000) });
	mkdirSync(join(root, STATE_DIR), { recursive: true });
	writeFileSync(
		promptsPath(root),
		`${list
			.slice(-40)
			.map((p) => JSON.stringify(p))
			.join("\n")}\n`,
	);
	return true;
}

// 일을 시작하기 전의 모습. 사용자가 말할 때마다(열린 일이 없을 때) 훅이 남긴다. 훅이 없는 도구는 HEAD를 기준으로 본다.
// open은 에이전트가 일하는 중이라는 표시다. 차례가 끝나면(Stop 훅) 내린다
const beforePath = (root) => join(root, STATE_DIR, "before.json");
function writeBefore(root, open) {
	mkdirSync(join(root, STATE_DIR), { recursive: true });
	const at = Date.now();
	writeFileSync(
		beforePath(root),
		JSON.stringify({
			at,
			// 이 차례의 요청. 앞의 일을 닫고 같은 차례에 이어 하는 일도 이 말로 시킨 것이다. loop가 띄운 세션에는 사용자의 말이 없다
			said: process.env.DEV_CYCLE_LOOP ? at : prompts(root).at(-1)?.at,
			head: headCommit(root),
			tree: snapshot(root),
			open,
		}),
	);
}
export function markBefore(root, config, { open = true } = {}) {
	if (loadWork(root)) return;
	const from = openTurn(root);
	if (from) {
		// 차례가 끝나기 전에 끊겼다(Esc, 꺼진 세션). 그사이 바뀐 코드를 새 기준에 묻지 않고 일로 연다
		if (changesBetween(root, from, snapshot(root), config).files.length)
			return saveWork(root, openWork(root));
		if (!open) return;
	}
	writeBefore(root, open);
}
// 일을 시작하기 전 모습의 트리. 그사이 커밋했거나 받아 왔으면(pull) 그 파일만 커밋의 것으로 바꿔 본다.
// 사용자가 먼저 고쳐 두고 커밋하지 않은 파일은 그대로라 이 일의 것으로 보이지 않는다. 기록이 없으면 HEAD다
function baseline(root) {
	const last = readJson(beforePath(root));
	const head = headCommit(root);
	const plain = head ? treeOf(root, head) : EMPTY_TREE;
	if (!last || !treeOf(root, last.tree)) return plain;
	// revert와 cherry-pick은 커밋 훅을 거치지 않는다. 기준에 넣지 않아야 확인을 거친다
	const how = tryGit(root, ["reflog", "-1", "--format=%gs"]) ?? "";
	if (last.head === head || /^(?:revert|cherry-pick)/.test(how))
		return last.tree;
	const index = join(root, STATE_DIR, `base-${process.pid}`);
	const env = { ...process.env, GIT_INDEX_FILE: index };
	try {
		const moved = git(root, [
			"diff-tree",
			"-r",
			"-z",
			"--no-renames",
			"--no-relative",
			last.head ?? EMPTY_TREE,
			head,
		]);
		git(root, ["read-tree", last.tree], { env });
		git(root, ["update-index", "-z", "--index-info"], {
			env,
			// ":옛꼴 새꼴 옛것 새것 상태", 이름 차례로 온다. 지운 파일은 새꼴이 0이라 빠진다
			input: moved.replaceAll(
				/:\d+ (\d+) \w+ (\w+) \w\0([^\0]+)\0/g,
				"$1 $2\t$3\0",
			),
			stdio: "pipe",
		});
		return git(root, ["write-tree"], { env }).trim();
	} catch {
		return plain;
	} finally {
		rmSync(index, { force: true });
	}
}
// 에이전트가 일하는 중이면 그 시작 전 모습의 트리. 아니면 null
export const openTurn = (root) =>
	readJson(beforePath(root))?.open ? baseline(root) : null;
// 다른 플러그인의 Stop 훅이 차례를 되돌리면 표시가 내려간 채 일이 이어진다. 명령을 부르면 아직 일하는 중이다
export function wake(root) {
	const last = readJson(beforePath(root));
	if (last && !last.open)
		writeFileSync(beforePath(root), JSON.stringify({ ...last, open: true }));
}
export function endTurn(root) {
	const last = readJson(beforePath(root));
	if (last?.open)
		writeFileSync(beforePath(root), JSON.stringify({ ...last, open: false }));
}
export function openWork(root, { title, task, request } = {}) {
	const head = headCommit(root);
	const before = readJson(beforePath(root));
	const from = baseline(root);
	const fresh = before?.open || before?.head === head;
	const work = {
		v: 2,
		base: head,
		from,
		at: fresh ? before.at : Date.now(),
		...(fresh && before.said ? { said: before.said } : {}),
		...(title ? { title } : {}),
		...(task ? { task } : {}),
		n: 0,
		checks: [],
		fails: {},
		// 남의 눈 한 차례: 어디부터 바뀐 줄을 보나, 언제 누구를 불렀고 무엇이 돌아왔나
		cycle: { from, asks: [] },
	};
	if (request) work.request = request;
	return work;
}
// 그 일의 요청. 훅이 남긴 말이 있으면 그대로, 없으면 에이전트가 --request로 준 글이다. Task면 완료 조건을 늘 앞에 둔다
export function requestsOf(root, work, since = work.said ?? work.at - 1000) {
	const said = prompts(root)
		.filter((p) => p.at >= since)
		.map((p) => p.text);
	return work.request && (work.task || !said.length)
		? [work.request, ...said]
		: said;
}
export const titleOf = (root, work) =>
	(work.title ?? requestsOf(root, work)[0]?.split("\n")[0] ?? "이름 없는 일")
		.replace(/\s+/g, " ")
		.slice(0, 60);

// 바뀐 코드. 문서와 그림은 세지 않는다
const NOT_CODE =
	/\.(?:md|txt|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|pdf|zip|map|log)$|^(?:docs|tasks|licenses|release|\.prokit|\.impeccable|\.hallmark|\.taste-skill|\.turbo|html)\//;
// 테스트 폴더는 저장소, 패키지, 그 src 바로 아래만 본다. 주소가 /tests인 화면(app/tests/page.tsx)은 제품 코드다
export const TEST_FILE =
	/^(?:(?:apps|packages)\/[^/]+\/)?(?:src\/)?(?:tests?|e2e)\/|^apps\/e2e\/|(?:^|\/)__(?:tests|snapshots)__\/|\.(?:test|spec|flow)\.[cm]?[jt]sx?$/;
// delegation과 resource-guard는 1판의 것이다. 올릴 때 지운 줄이 제품 코드로 보이면 헛되이 리뷰를 부른다
const HARNESS =
	/^(?:\.agents|\.claude|\.codex)\/|^scripts\/(?:dev-cycle|sync-agents|skills-setup|vercel-deploy|release|export-html|load-keys|delegation|resource-guard)|^(?:\.dev-cycle|skills\.manifest|skills-lock|biome|turbo|package|tsconfig|components)\.json$|(?:^|\/)(?:pnpm-lock\.yaml|package\.json|tsconfig\.json|next-env\.d\.ts)$/;
const SOURCE = /\.(?:[cm]?[jt]sx?|css|scss|sql|prisma)$/;
const GENERATED = /(?:^|\/)migrations\/meta\/|\.d\.ts$|snapshot\.json$/;
// 모양을 바꾸는 줄. 앞이 글자인 <는 제네릭(useQuery<Note>)이라 세지 않는다
const LOOK =
	/(?<![\w$])<\/?[A-Za-z]|\bclassName\b|\bstyle=|["'`](?:[^"'`]*[\s:])?(?:flex|grid|gap-|[pm][xytrbl]?-[\d[]|text-|bg-|border|rounded|shadow|font-|size-|[wh]-[\d[])/;
const NOISE = /^\s*(?:$|\/\/|\/?\*|import\b|[{}()[\];,]+\s*$)/;

const splitZ = (s) => s.split("\0").filter(Boolean);
// from과 to는 트리나 커밋이다. 바뀐 줄을 한 번에 읽어 영역, 줄 수, 모양, 위험을 모두 여기서 정한다
export function changesBetween(root, from, to, config) {
	const names = splitZ(
		git(root, ["diff", "-z", "--name-only", "--no-renames", from, to]),
	).filter((f) => !NOT_CODE.test(f));
	const source = names.filter(
		(f) =>
			SOURCE.test(f) &&
			!TEST_FILE.test(f) &&
			!HARNESS.test(f) &&
			!GENERATED.test(f),
	);
	const lines = source.length ? patchLines(root, from, to, source) : [];
	const areaOf = (f) =>
		["db", "server", "ui"].filter((a) => config.re[a]?.test(f))[0];
	const areas = new Set(source.map(areaOf).filter(Boolean));
	const count = lines.filter((l) => !NOISE.test(l.text));
	const look = count.filter(
		(l) =>
			config.re.ui?.test(l.file) &&
			(/\.s?css$/.test(l.file) ||
				(/\.[jt]sx$/.test(l.file) && LOOK.test(l.text))),
	).length;
	return {
		files: names,
		source,
		areas,
		lines: count.length,
		look,
		newScreens: newScreens(
			root,
			from,
			to,
			source.filter((f) => /(?:^|\/)page\.[jt]sx?$/.test(f)),
			look,
		),
		risk: risksIn(lines, config),
	};
}
// 더한 쪽, 그리고 다른 곳으로 넘기기만 하던 쪽이나 반 넘게 다시 그린 쪽. 첫 화면은 대개 있던 page.tsx를 바꿔 만든다
function newScreens(root, from, to, pages, look) {
	if (!pages.length) return [];
	// 자리만 옮긴 쪽은 새 화면이 아니다
	const moved = new Map();
	const names = splitZ(
		git(root, [
			"diff",
			"-z",
			"-M",
			"--name-status",
			"--diff-filter=R",
			from,
			to,
		]),
	);
	for (let i = 0; i < names.length; i += 3)
		moved.set(names[i + 2], names[i + 1]);
	// git show는 [id]가 든 경로를 무늬로 읽어 없는 파일도 빈 글로 돌려준다
	const at = (tree, file) => {
		try {
			return git(root, ["cat-file", "blob", `${tree}:./${file}`]);
		} catch {
			return null;
		}
	};
	const drawn = (text) => text.split("\n").filter((l) => LOOK.test(l));
	return pages.filter((file) => {
		const now = at(to, file);
		const old = at(from, moved.get(file) ?? file);
		if (now === null) return false;
		const has = new Set(drawn(now));
		if (old === null) return has.size > 0 || !/redirect\(/i.test(now);
		const had = drawn(old);
		const kept = had.filter((l) => has.has(l)).length;
		return look >= 20 && has.size > 0 && kept * 2 <= had.length;
	});
}
function patchLines(root, from, to, files) {
	const patch = git(root, [
		"-c",
		"core.quotePath=false",
		"--literal-pathspecs",
		"diff",
		"-U0",
		"-M",
		"--no-color",
		"--no-ext-diff",
		"--no-textconv",
		"--src-prefix=a/",
		"--dst-prefix=b/",
		from,
		to,
		"--",
		...files,
	]);
	const out = [];
	let file = "";
	let at = 0;
	// 파일 이름은 머리(diff --git부터 첫 @@까지)에서만 읽는다. 지운 줄이 `-- a/…`면 머리처럼 보인다
	let head = false;
	for (const line of patch.split("\n")) {
		if (line.startsWith("diff --git ")) head = true;
		const name = head && line.match(/^(?:---|\+\+\+) "?[ab]\/(.*?)"?\t?$/)?.[1];
		const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)/)?.[1];
		if (hunk) {
			at = Number(hunk);
			head = false;
		} else if (name) file = name;
		else if (head) continue;
		else if (line.startsWith("+"))
			out.push({ file, line: at++, add: true, text: line.slice(1) });
		else if (line.startsWith("-"))
			out.push({ file, line: at, add: false, text: line.slice(1) });
	}
	return out;
}

// 위험한 줄: 실패, 겹침, 경계, 호출 수가 결과를 바꾸는 코드. 표면마다 볼 시나리오는 references/surfaces.md에 있다.
// 낱말은 실제 프로젝트 세 곳의 커밋 214개로 맞췄다. shortcut: 줄 단위 정규식이라 감싼 함수 안의 호출은 보지 못한다.
// 놓친 결함이 나오면 낱말을 더한다
const SURFACES = [
	[
		"인증·권한",
		/\b(?:protectedProcedure|publicProcedure|getSession|requireSession)\b|\bsession\??\.user\b|["'](?:FORBIDDEN|UNAUTHORIZED)["']|\b(?:isAdmin|hasRole|role)\s*(?:===|!==|\()|!session\b|\b(?:useSession|authClient|cookies)\b\s*[.(]|\bredirect\(\s*["'`]\/(?:log|sign|auth)/,
	],
	[
		"외부 호출",
		/\bfetch\(|\baxios\s*[.(]|\b(?:stripe|tossPayments|portone|iamport|resend|openai|anthropic|replicate|twilio)\s*\.|\bnew (?:Stripe|Resend|OpenAI|Anthropic|Replicate|Twilio)\(|\b(?:generateText|streamText|generateObject|streamObject)\(|\b(?:charge|refund|checkout|payment|billing)\w*\(/,
	],
	[
		"DB",
		/\b(?:db|tx|trx)\s*(?:$|\.\s*(?:select|query|insert|update|delete|transaction|execute|\$count))|\.onConflictDo|^\s*\.(?:where|set|values|returning|having|for|(?:inner|left|right|full)Join)\(/,
	],
	[
		"화면 캐시",
		/\b(?:useMutation|mutationOptions|onMutate|setQueryData|setQueriesData|invalidateQueries|cancelQueries|useOptimistic|networkMode|useQuery|useQueries|useInfiniteQuery|useSuspenseQuery|queryOptions|fetchQuery|prefetchQuery|staleTime|refetchInterval)\b|\brevalidate(?:Path|Tag)\(|\bupdateTag\(|["']use cache\b|\b(?:cacheLife|cacheTag|unstable_cache)\(|\brevalidate\s*=/,
	],
	[
		"저장·파일",
		/\b(?:localStorage|sessionStorage)\.(?:setItem|removeItem|clear)\(|\bindexedDB\b|\b(?:writeFile|appendFile|copyFile|unlink|rename|rm)(?:Sync)?\(/,
	],
	[
		"시간·만료",
		/\bDate\.now\(|\bnew Date\(|\b(?:expires(?:At|In)|maxAge|retryAt)\b|\b(?:ttl|\w*(?:TTL|Ttl|[cC]ooldown))\w*\s*[:=(]/,
	],
	[
		"재시도·반복",
		/\b(?:AbortController|AbortSignal)\b|\bnew Pool\(|\bpool\.(?:connect|query|on)\(|\bretr(?:y|ies|yDelay)\s*[:=(]|\b\w*[tT]imeout(?:Ms|Millis)?\s*[:=]|\bsetInterval\(/,
	],
	[
		"계산·해석",
		/\b(?:parseInt|parseFloat|BigInt|Number)\(|\bMath\.(?:ceil|floor|round|trunc)\(|\.toFixed\(|\.normalize\(|\.(?:match|matchAll|exec)\(|\bnew RegExp\(/,
	],
];
const SCHEMA = "DB 구조";
const SCHEMA_FILE =
	/(?:^|\/)(?:schema|migrations)\/|(?:^|\/)schema\.(?:ts|prisma)$/;
// 계산 낱말은 화면 파일에 흔하다. .ts 모듈 하나에 이만큼 모일 때만 위험으로 본다
const CALC_MIN = 5;
function risksIn(lines, config) {
	const hits = new Map();
	const add = (surface, l) =>
		hits.set(surface, [...(hits.get(surface) ?? []), l]);
	for (const l of lines) {
		if (NOISE.test(l.text)) continue;
		if (SCHEMA_FILE.test(l.file)) {
			add(SCHEMA, l);
			continue;
		}
		if (config.re.auth?.test(l.file)) add("인증·권한", l);
		for (const [surface, re] of SURFACES) if (re.test(l.text)) add(surface, l);
	}
	const calc = (hits.get("계산·해석") ?? []).filter(
		(h, _, all) =>
			/\.[cm]?[jt]s$/.test(h.file) &&
			all.filter((x) => x.file === h.file).length >= CALC_MIN,
	);
	if (calc.length) hits.set("계산·해석", calc);
	else hits.delete("계산·해석");
	return [...SURFACES.map(([s]) => s), SCHEMA].flatMap((surface) => {
		const list = hits.get(surface);
		if (!list) return [];
		const files = [...new Set(list.map((h) => h.file))];
		return [
			{
				surface,
				at: files
					.slice(0, 3)
					.map((f) => `${f}:${list.find((h) => h.file === f).line}`),
			},
		];
	});
}
// 표면마다 볼 시나리오 문장을 문서에서 그대로 옮긴다. 문서를 가리키기만 하면 열지 않고 봤다고 적는다(실측)
export function scenariosFor(root, risk) {
	let text = "";
	try {
		text = readFileSync(
			join(root, ".agents/skills/prokit-dev-cycle/references/surfaces.md"),
			"utf8",
		);
	} catch {}
	const sections = text.split(/^## /m);
	return risk.flatMap(({ surface }) => {
		const line = sections
			.find((s) => s.startsWith(`${surface}\n`))
			?.match(/^- 시나리오: (.*)$/m)?.[1];
		return line ? [`- **${surface}**: ${line}`] : [];
	});
}
