#!/usr/bin/env node
// dev-cycle: 바뀐 코드를 기계로 확인하고(check), 다음에 할 일을 알리고(status), 끝난 일을 남긴다(close).
// 쓰는 법은 .agents/skills/prokit-dev-cycle/SKILL.md, 설정은 .dev-cycle.json이다.
import { spawnSync } from "node:child_process";
import { existsSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { tryOut } from "./dev-cycle/app.mjs";
import { check, stateOf } from "./dev-cycle/check.mjs";
import {
	changesBetween,
	EMPTY_TREE,
	git,
	headCommit,
	loadConfig,
	loadWork,
	openTurn,
	openWork,
	readJson,
	STATE_DIR,
	snapshot,
	treeOf,
	UsageError,
} from "./dev-cycle/core.mjs";
import { testDatabase } from "./dev-cycle/db.mjs";
import { EYES, recordVerdict } from "./dev-cycle/eyes.mjs";
import { hook, readInput } from "./dev-cycle/hooks.mjs";
import {
	hold,
	loop,
	planLine,
	readPlan,
	startNext,
} from "./dev-cycle/plan.mjs";
import {
	close,
	confirm,
	drop,
	repeatedFindings,
	waiting,
} from "./dev-cycle/record.mjs";
import { stagedSecrets } from "./dev-cycle/secrets.mjs";

const USAGE = `사용법: pnpm dev-cycle <명령>
  status                         진행 중인 일, 다음에 할 일, 계획
  check [--url /경로[,/경로]]     기계 확인을 모두 하고 다음에 할 일을 말한다
        [--request "사용자 말"] [--title "이름"] [--no-app "이유"] [--all]
  try [이름이나 파일] [--failed]  사용 시나리오(e2e/)만 돌린다. --failed는 지난번에 실패한 것만
  test [-- 명령]                 테스트 DB를 맞추고 테스트를 돌린다(명령을 주면 그 명령을)
  verdict <눈> < 결과.json        훅이 받지 못한 눈의 판정을 남긴다
  close "<사용자 말>"             기록을 남기고 닫는다. 확인을 나중에 받으면 --pending
        [--note "남긴 것"] [--without "눈을 부르지 못한 이유"]
  drop                           기록 없이 일을 놓는다(사용자가 직접 고친 것, 그만두는 일)
  plan | next [Task]             계획 보기 | 다음 Task 열기(이름을 주면 그 Task. 멈춘 것도)
  hold <Task> "<물을 것>"         사용자 답이 필요하다고 표시한다
  confirm <Task나 기록…> "<말>"   나중에 받은 사용자 확인을 남긴다
  loop [--max 5] [--agent claude|codex|agy|grok] [-- 에이전트 옵션]
  secrets                        스테이징한 변경의 비밀값 검사
  guard --staged | --since <ref> 비밀값과 확인하지 않은 코드의 커밋·릴리스 막기`;
// 1판에 있던 명령. 옛 습관이나 문서로 부르면 지금의 명령을 알린다
const GONE = {
	case: "check가 바뀐 코드로 깊이를 정한다",
	table: "대조표는 없다. 고치고 check를 돌린다",
	evidence: "증거는 check와 훅이 남긴다",
	audit: "check와 close가 대신한다",
	packet: "화면은 check가 찍는다",
	supervise: "status",
	delegation: "쓰는 에이전트가 하나라 필요 없다",
	resource: "turbo.json 설정으로 캐시가 붓지 않게 했다",
	archive: "close가 기록을 남긴다",
};

// 1판의 훅 하위 명령. 옛 설정이 남은 프로젝트에서 사용법 오류(exit 2)로 모든 편집과 셸을 막지 않게 조용히 통과시킨다
const OLD_HOOKS = new Set([
	"edit-guard",
	"shell-guard",
	"skill-log",
	"shell-log",
	"compact-log",
	"agent-start",
	"agent-stop",
]);

// 프로젝트는 이 스크립트가 든 폴더다. 하위 폴더에서 불러도 같다
const HERE = fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, "");

export async function main(argv, root = HERE) {
	const [cmd, ...rest] = argv;
	if (OLD_HOOKS.has(cmd)) {
		readInput();
		console.log("{}");
		return 0;
	}
	if (cmd === "hook") {
		const own = process.env.CLAUDE_PROJECT_DIR;
		const r = hook(
			own && existsSync(join(own, ".dev-cycle.json")) ? own : root,
			readInput(),
		);
		if (r.out) console.log(r.out);
		if (r.err) console.error(r.err);
		return r.code;
	}
	if (GONE[cmd]) {
		console.error(
			`dev-cycle ${cmd}은 2판에서 없어졌다: ${GONE[cmd]}\n\n${USAGE}`,
		);
		return 2;
	}
	const split = rest.indexOf("--");
	const passed = split < 0 ? [] : rest.slice(split + 1);
	const { values: o, positionals: words } = parseArgs({
		args: split < 0 ? rest : rest.slice(0, split),
		allowPositionals: true,
		options: {
			url: { type: "string" },
			request: { type: "string" },
			title: { type: "string" },
			"no-app": { type: "string" },
			all: { type: "boolean" },
			failed: { type: "boolean" },
			pending: { type: "boolean" },
			without: { type: "string" },
			note: { type: "string" },
			max: { type: "string" },
			agent: { type: "string" },
			staged: { type: "boolean" },
			since: { type: "string" },
		},
	});
	const config = loadConfig(root);
	switch (cmd) {
		case "status":
			return status(root, config);
		case "check": {
			const r = await check(root, config, { ...o, noApp: o["no-app"] });
			console.log(r.text);
			return r.code;
		}
		case "try": {
			const r = await tryOut(root, config, {
				filter: words,
				failed: o.failed,
			});
			console.log(
				r.text ||
					"돌릴 시나리오가 없다. e2e/<기능>.flow.mjs에 쓴다(쓰는 법은 e2e/rig.mjs 머리)",
			);
			return r.ok ? 0 : 1;
		}
		case "test": {
			const command = passed.length
				? passed
				: ["bash", "-c", config.commands.test];
			if (!passed.length && !config.commands.test)
				throw new UsageError(
					".dev-cycle.json에 commands.test가 없다. 테스트를 들이는 법은 prokit-api의 references/server-tests.md",
				);
			const db = testDatabase(root, config);
			if (db?.problem) throw new UsageError(db.problem);
			return (
				spawnSync(command[0], command.slice(1), {
					cwd: root,
					stdio: "inherit",
					env: { ...process.env, ...(db ? { TEST_DATABASE_URL: db.url } : {}) },
				}).status ?? 1
			);
		}
		case "verdict": {
			if (!EYES[words[0]])
				throw new UsageError(`눈의 이름: ${Object.keys(EYES).join(", ")}`);
			const problem = recordVerdict(
				root,
				config,
				words[0],
				readInput(),
				snapshot(root),
				{ byHand: true },
			);
			console.log(problem ?? "남겼다");
			return problem ? 1 : 0;
		}
		case "close":
			console.log(
				`닫았다 → ${close(root, config, { ...o, quote: words.join(" ") })}`,
			);
			return 0;
		case "drop":
			console.log(drop(root, config));
			return 0;
		case "plan": {
			const plan = readPlan(root, config);
			if (!plan) {
				console.log(`진행 계획이 없다(${config.planPath})`);
				return 0;
			}
			for (const t of plan.tasks)
				console.log(
					`${t.id} [${t.status}] ${t.title}${t.goal ? ` · ${t.goal}` : ""}`,
				);
			console.log(planLine(plan));
			return 0;
		}
		case "next":
			console.log(startNext(root, config, words[0]));
			return 0;
		case "hold": {
			const [id, ...why] = words;
			if (!id || !why.length)
				throw new UsageError('pnpm dev-cycle hold <Task> "<물을 것>"');
			console.log(hold(root, config, id, why.join(" ")));
			return 0;
		}
		case "confirm":
			console.log(`${confirm(root, config, words).join(", ")} 완료`);
			return 0;
		case "loop":
			await loop(root, config, {
				max: Number(o.max ?? 5),
				agent: o.agent,
				args: passed,
			});
			return 0;
		case "secrets": {
			const hits = stagedSecrets(root);
			for (const h of hits) console.error(`비밀값: ${h}`);
			if (!hits.length) console.log("스테이징한 변경에 비밀값이 없다");
			return hits.length ? 1 : 0;
		}
		case "guard":
			return guard(root, config, o.since);
		default:
			console.error(USAGE);
			return 2;
	}
}
function status(root, config) {
	const work = loadWork(root);
	if (work) {
		const { head, next } = stateOf(root, config, work);
		console.log(`${head}\n다음: ${next}`);
	} else console.log("진행 중인 일이 없다. 고치기 시작하면 저절로 열린다.");
	const plan = readPlan(root, config);
	if (plan) console.log(planLine(plan));
	// Task의 기록은 Task 이름으로 부른다
	const later = (plan?.tasks ?? []).filter((t) => t.status === "확인 대기");
	const asked = [
		...later.map((t) => t.id),
		...waiting(root, config).filter(
			(name) => !plan?.tasks.some((t) => t.record?.includes(name)),
		),
	];
	if (asked.length)
		console.log(
			`사용자 확인을 기다린다: ${asked.join(", ")} → 확인을 받으면 pnpm dev-cycle confirm ${asked[0]} "<사용자 말>"`,
		);
	for (const line of repeatedFindings(root, config))
		console.log(
			`되풀이된 지적: ${line} → 검사로 옮긴다(prokit-dev-cycle "되풀이되면")`,
		);
	// 외부 스킬의 새 판은 하루에 한 번만 확인한다
	const setup = join(root, "scripts/skills-setup.mjs");
	if (!work && existsSync(setup))
		spawnSync(process.execPath, [setup, "--update", "--check", "--if-due"], {
			cwd: root,
			stdio: "inherit",
		});
	return 0;
}
// 커밋할 것에 비밀값이 없고, 마지막으로 통과한 check와 같은 내용인지 본다. 사람이 고친 커밋(열린 일이 없고 에이전트가 일하는 중도 아닐 때)에서는 비밀값만 본다
function guard(root, config, since) {
	const names = (from, to) => changesBetween(root, from, to, config).files;
	let stale = [];
	let fix =
		"pnpm dev-cycle check를 통과시킨 뒤 커밋한다. 에이전트가 고친 것이 아니면 pnpm dev-cycle drop으로 놓는다";
	if (since) {
		const full = readJson(join(root, STATE_DIR, "full.json"));
		stale = names(since, "HEAD");
		if (stale.length && full && treeOf(root, full.tree)) {
			// 확인할 때 있던 커밋하지 않은 파일(메모 등)은 넘기고, 커밋을 빠뜨린 소스는 잡는다
			const c = changesBetween(root, full.tree, "HEAD", config);
			const moved = new Set(stale);
			stale = c.files.filter((f) => moved.has(f) || c.source.includes(f));
			if (!stale.length && full.unseen?.length)
				console.log(
					`참고: 전체 확인에서 보지 못한 것이 있다(${full.unseen.join(", ")}). 보고에 적는다`,
				);
		}
		fix =
			"커밋을 빠뜨린 파일이면 커밋하거나 지우고, pnpm dev-cycle check --all로 전체를 확인한 뒤 다시 한다";
	} else {
		const leaks = stagedSecrets(root);
		if (leaks.length) {
			console.error(
				`dev-cycle: 커밋할 것에 비밀값이 있다(${leaks.join(", ")}) → .env로 옮긴다. 비밀값이 아니면 git commit --no-verify`,
			);
			return 1;
		}
		const work = loadWork(root) ?? (openTurn(root) ? openWork(root) : null);
		if (!work) return 0;
		const head = headCommit(root);
		const staged = git(root, ["write-tree"]).trim();
		// 이 일에서 바뀌었고, 통과한 뒤에 또 바뀐 것만 본다. 일을 시작하기 전에 사용자가 고쳐 둔 것은 막지 않는다
		const moved = [work.from, work.green?.tree]
			.filter(Boolean)
			.map((tree) => new Set(names(tree, staged)));
		stale = names(head ? treeOf(root, head) : EMPTY_TREE, staged).filter((f) =>
			moved.every((m) => m.has(f)),
		);
	}
	if (!stale.length) return 0;
	console.error(
		`dev-cycle: 확인하지 않은 코드가 있다(${stale.slice(0, 5).join(", ")}${stale.length > 5 ? ` 외 ${stale.length - 5}개` : ""}) → ${fix}`,
	);
	return 1;
}

if (
	process.argv[1] &&
	realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
	// 1은 확인에 걸렸다, 2는 돌리지 못했다
	try {
		process.exitCode = await main(process.argv.slice(2));
	} catch (e) {
		const known =
			e instanceof UsageError || e.code === "ERR_PARSE_ARGS_UNKNOWN_OPTION";
		console.error(`dev-cycle: ${known ? e.message : e.stack}`);
		process.exitCode = 2;
	}
}
