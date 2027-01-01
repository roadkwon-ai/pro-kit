// 진행 계획(tasks/plan.md)의 Task 표를 읽고 고치고, 다음 Task를 정하고, Task마다 새 세션을 띄워 돌린다
import { spawn } from "node:child_process";
import {
	createWriteStream,
	existsSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { join } from "node:path";
import {
	changesBetween,
	clearWork,
	git,
	headCommit,
	loadWork,
	markBefore,
	openWork,
	readJson,
	STATE_DIR,
	saveWork,
	snapshot,
	UsageError,
} from "./core.mjs";

const BLOCK =
	/<!-- dev-cycle:plan\b([^>]*)-->([\s\S]*?)<!-- dev-cycle:plan-end -->/;
const COLUMNS = {
	Task: "id",
	제목: "title",
	"완료 조건": "goal",
	먼저: "needs",
	상태: "status",
	기록: "record",
};
export const STATUSES = ["대기", "진행", "확인 대기", "완료", "멈춤", "제외"];
const ENDED = ["완료", "제외"];
const cells = (line) =>
	line
		.replace(/^\s*\|/, "")
		.replace(/\|\s*$/, "")
		.split("|")
		.map((c) => c.trim());

export function readPlan(root, config) {
	const path = join(root, config.planPath);
	if (!existsSync(path)) return null;
	const text = readFileSync(path, "utf8");
	const m = text.match(BLOCK);
	if (!m) return null;
	const rows = m[2].split("\n").filter((l) => l.trim().startsWith("|"));
	const keys = cells(rows[0] ?? "").map((h) => COLUMNS[h]);
	if (!["id", "title", "status", "record"].every((k) => keys.includes(k)))
		throw new UsageError(
			`${config.planPath}의 Task 표에 Task, 제목, 상태, 기록 칸이 있어야 한다`,
		);
	const tasks = rows.slice(2).map((line) => ({
		line,
		...Object.fromEntries(cells(line).map((v, i) => [keys[i] ?? `_${i}`, v])),
	}));
	for (const t of tasks)
		if (!STATUSES.includes(t.status))
			throw new UsageError(
				`${config.planPath}의 ${t.id}: 상태 "${t.status}"는 ${STATUSES.join(", ")} 가운데 하나여야 한다`,
			);
	return {
		path,
		text,
		keys,
		tasks,
		doc: m[1].match(/\bdoc=(\S+)/)?.[1] ?? null,
		title: m[2].match(/^## (.*)$/m)?.[1] ?? "진행 계획",
	};
}
// 기록 칸의 링크들. 멈췄다 이어 만든 Task는 기록이 여럿이다
export const links = (task) =>
	task?.record?.match(/\[기록\]\([^)]+\.md\)/g) ?? [];
export function setTask(root, config, id, values, only) {
	const plan = readPlan(root, config);
	const task = plan?.tasks.find((t) => t.id === id);
	if (!task) throw new UsageError(`${config.planPath}에 ${id}가 없다`);
	if (only && task.status !== only)
		throw new UsageError(`${id}는 ${only}가 아니라 ${task.status}다`);
	const next = { ...task, ...values };
	// 칸 안의 |와 줄바꿈은 표를 깨뜨린다
	const cell = (v) => String(v ?? "").replaceAll(/\s*[|\n]\s*/g, " / ");
	const line = `| ${plan.keys.map((k, i) => cell(k ? next[k] : next[`_${i}`])).join(" | ")} |`;
	writeFileSync(
		plan.path,
		plan.text.replace(task.line, () => line),
	);
	return next;
}

// 다음 Task 하나, 없으면 멈추는 까닭. 확인 대기는 앞으로 나아가는 것을 막지 않는다
export function pickNext(plan) {
	if (!plan) return { stop: "진행 계획(tasks/plan.md)이 없다" };
	const by = new Map(plan.tasks.map((t) => [t.id, t]));
	const left = plan.tasks.filter((t) => !ENDED.includes(t.status));
	if (!left.length) return { stop: "모든 Task가 끝났다" };
	const going = left.find((t) => t.status === "진행");
	if (going) return { task: going };
	const passed = (id) =>
		["완료", "제외", "확인 대기"].includes(by.get(id)?.status);
	const needs = (t) => (t.needs ?? "").split(/[\s,·]+/).filter(Boolean);
	for (const t of left)
		for (const id of needs(t))
			if (!by.has(id) && !/^(?:-|없음)$/.test(id))
				return { stop: `${t.id}의 먼저 칸에 적힌 ${id}가 표에 없다` };
	const ready = left.find(
		(t, _, list) =>
			t.status === "대기" &&
			(needs(t).length
				? needs(t).every((id) => !by.has(id) || passed(id))
				: // 먼저 칸이 비면 표의 순서가 곧 순서다. 앞에 멈춘 Task가 있으면 넘어가지 않는다
					!list
						.slice(0, list.indexOf(t))
						.some((x) => ["대기", "멈춤"].includes(x.status))),
	);
	if (ready) return { task: ready };
	const held = left.find((t) => t.status === "멈춤");
	if (held)
		return {
			stop: `${held.id} ${held.title}에 사용자의 답이 필요하다: ${held.record || "기록 칸을 본다"}`,
		};
	const stuck = left.filter((t) => t.status === "대기");
	if (stuck.length)
		return {
			stop: `먼저 칸이 서로를 기다려 시작할 수 있는 Task가 없다: ${stuck.map((t) => `${t.id}(${t.needs})`).join(", ")}`,
		};
	return {
		stop: `사용자 확인을 기다리는 Task만 남았다: ${left.map((t) => `${t.id} ${t.title}`).join(", ")}`,
	};
}
export function planLine(plan) {
	const count = (s) => plan.tasks.filter((t) => t.status === s).length;
	const next = pickNext(plan);
	return `계획: ${plan.tasks.length}개 중 완료 ${count("완료")}${count("확인 대기") ? `, 확인 대기 ${count("확인 대기")}` : ""} · ${next.task ? `다음 ${next.task.id} ${next.task.title}` : `멈춤: ${next.stop}`}`;
}
// 멈춘 Task의 일은 남은 변경이 없으면 놓는다. 그래야 다른 Task로 갈 수 있다. 반환: 아직 열려 있는 일
function openOne(root, config) {
	const work = loadWork(root);
	const task =
		work?.task && readPlan(root, config)?.tasks.find((t) => t.id === work.task);
	if (
		task?.status !== "멈춤" ||
		changesBetween(root, work.from, snapshot(root), config).files.length
	)
		return work;
	clearWork(root, work);
	return null;
}
// 사용자의 답이 필요한 Task를 물음과 함께 남긴다
export function hold(root, config, id, why) {
	const now = readPlan(root, config)?.tasks.find((t) => t.id === id)?.status;
	if (now && !["대기", "진행", "멈춤"].includes(now))
		throw new UsageError(`${id}는 이미 ${now}다`);
	setTask(root, config, id, { status: "멈춤", record: why });
	return openOne(root, config)?.task === id
		? `${id}를 멈춤으로 표시했다. 바뀐 코드가 남아 있어 일은 아직 열려 있다 → 되돌리거나, check를 통과시키고 close --pending으로 닫는다(Task는 멈춤으로 남는다). 그다음 pnpm dev-cycle next`
		: `${id}를 멈춤으로 표시했다 → 다른 Task는 pnpm dev-cycle next, 사용자가 답하면 pnpm dev-cycle next ${id}`;
}
// 다음 Task를 연다. 이름을 주면 순서와 상관없이 그 Task를 연다(멈춤이던 것도)
export function startNext(root, config, id) {
	markBefore(root, config, { open: false });
	const work = openOne(root, config);
	// next를 부르기 전에 고치기 시작했으면 그 변경도 이 Task의 것이다
	const begun = work && !work.task && !work.n;
	if (work && !begun)
		throw new UsageError(
			`${work.task ?? "앞의 일"}이 아직 닫히지 않았다 → 만드는 중이면 끝낸다(pnpm dev-cycle status). 보고하고 확인을 기다리던 것이면 pnpm dev-cycle close --pending으로 닫은 뒤 다시 부른다`,
		);
	const plan = readPlan(root, config);
	const named = id && plan?.tasks.find((t) => t.id === id);
	if (id && !["대기", "멈춤", "진행"].includes(named?.status))
		throw new UsageError(
			`${config.planPath}에서 ${id}를 열 수 없다(${named?.status ?? "없는 Task"})`,
		);
	const { task, stop } = named ? { task: named } : pickNext(plan);
	if (stop) return `멈춤: ${stop}`;
	const opened = {
		...(begun ? work : openWork(root)),
		title: `${task.id} ${task.title}`,
		task: task.id,
		request: `${plan.title}의 ${task.id}: ${task.title}${task.goal ? `\n완료 조건: ${task.goal}` : ""}`,
	};
	setTask(root, config, task.id, {
		status: "진행",
		// 물음은 답을 받았으니 지우고, 멈추기 전에 만든 기록은 둔다
		...(task.status === "멈춤" ? { record: links(task).join(" ") } : {}),
	});
	saveWork(root, opened);
	return [
		`${task.id} ${task.title}`,
		...(task.goal ? [`완료 조건: ${task.goal}`] : []),
		...(plan.doc ? [`자세한 것: ${plan.doc}의 ${task.id}`] : []),
		"만들고 pnpm dev-cycle check로 확인한다.",
	].join("\n");
}

// Task 루프: Task마다 새 세션을 띄운다. 끝났는지는 에이전트의 말이 아니라 커밋과 Task 상태로 본다
// [harness]로 시작하면 사용자의 말로 남지 않는다
const PROMPT = `[harness] 진행 계획(tasks/plan.md)의 다음 Task 하나만 끝내줘. 대화가 없는 실행이야.
1. pnpm dev-cycle next로 Task를 연다.
2. prokit-dev-cycle 스킬대로 만들고 pnpm dev-cycle check가 시키는 것을 끝까지 한다.
3. pnpm dev-cycle close --pending으로 닫고, 기록과 tasks/plan.md까지 커밋한다. push하지 않는다.
사용자만 정할 수 있는 것이 있으면 지어내지 말고, 그때까지의 변경을 되돌린 뒤 pnpm dev-cycle hold <Task> "<물을 것>"으로 남기고 tasks/plan.md만 커밋하고 끝낸다. 다음 Task는 시작하지 않는다.`;
export const AGENTS = {
	claude: {
		cmd: "claude",
		run: ["-p", PROMPT],
		free: ["--permission-mode", "auto"],
	},
	codex: { cmd: "codex", run: ["exec", PROMPT], free: ["--approve-for-me"] },
	agy: { cmd: "agy", run: ["-p", PROMPT], free: ["--mode", "auto"] },
	grok: {
		cmd: "grok",
		run: ["-p", PROMPT],
		free: ["--permission-mode", "auto"],
	},
};
// 굳은 세션이 밤새 루프를 붙들지 않게 한다
const TASK_LIMIT = 2 * 3_600_000;
const dirty = (root) => git(root, ["status", "--porcelain"]).trim() !== "";
export async function loop(
	root,
	config,
	{ max = 5, agent = "claude", args = [], say = console.log } = {},
) {
	const tool = AGENTS[agent];
	if (!tool)
		throw new UsageError(
			`모르는 에이전트: ${agent}(${Object.keys(AGENTS).join(", ")})`,
		);
	let idle = 0;
	for (let i = 1; i <= max; i++) {
		const { task, stop } = pickNext(readPlan(root, config));
		if (stop) return say(`멈춤: ${stop}`);
		if (dirty(root))
			return say(
				"멈춤: 커밋하지 않은 변경이 있다. 커밋하거나 되돌린 뒤 다시 돌린다",
			);
		const head = headCommit(root);
		say(`[${i}/${max}] ${task.id} ${task.title}`);
		const dir = join(root, STATE_DIR, "loop");
		mkdirSync(dir, { recursive: true });
		const log = createWriteStream(join(dir, `${task.id}-${Date.now()}.log`));
		const code = await new Promise((done) => {
			const child = spawn(
				tool.cmd,
				[...tool.run, ...(args.length ? args : tool.free)],
				{
					cwd: root,
					stdio: ["ignore", "pipe", "pipe"],
					timeout: TASK_LIMIT,
					env: { ...process.env, DEV_CYCLE_LOOP: "1" },
				},
			);
			child.on("error", () => done(127));
			for (const s of [child.stdout, child.stderr]) s.pipe(log, { end: false });
			child.on("close", done);
		});
		log.end();
		if (code === 127) return say(`멈춤: ${tool.cmd}를 실행할 수 없다`);
		const after = readPlan(root, config)?.tasks.find((t) => t.id === task.id);
		const moved = headCommit(root) !== head && !dirty(root);
		const last = readJson(join(root, STATE_DIR, "last.json"));
		const checked =
			last?.task === task.id &&
			// 문서만 바꾼 Task는 확인한 적이 없다. 시작 전과 견줘 바뀐 코드가 없으면 된다
			!changesBetween(root, last.green?.tree ?? last.from, "HEAD", config).files
				.length;
		if (after?.status === "멈춤") {
			say(`  사용자의 답이 필요하다: ${after.record}`);
			idle = 0;
		} else if (
			["완료", "확인 대기"].includes(after?.status) &&
			moved &&
			checked
		) {
			say(
				`  끝남: ${after.status}, ${git(root, ["log", "-1", "--format=%h %s"]).trim()}`,
			);
			idle = 0;
		} else {
			idle++;
			say(
				`  끝나지 않았다(상태 ${after?.status ?? "없음"}, 커밋 ${moved ? "있음" : "없음"}, 확인 ${checked ? "통과" : "없음"}). 로그: ${STATE_DIR}/loop/`,
			);
			if (idle >= 2) return say("멈춤: 두 번 이어 진전이 없다");
		}
	}
	say(`멈춤: 정한 횟수(${max})를 다 썼다`);
}
