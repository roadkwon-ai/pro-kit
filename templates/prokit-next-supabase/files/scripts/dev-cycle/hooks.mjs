// 훅 진입점 하나(dev-cycle hook). Claude Code와 Codex는 같은 꼴, Antigravity는 conversationId가 있는 꼴로 부른다.
// 훅은 안전망이다. 어떤 오류도 세션을 막지 않는다
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stateOf } from "./check.mjs";
import {
	addPrompt,
	changesBetween,
	endTurn,
	loadConfig,
	loadWork,
	markBefore,
	openWork,
	readJson,
	STATE_DIR,
	saveWork,
	snapshot,
	wake,
} from "./core.mjs";
import { EYES, markStart, recordVerdict } from "./eyes.mjs";
import { planLine, readPlan } from "./plan.mjs";

export function hook(root, raw) {
	let e = {};
	try {
		e = JSON.parse(raw);
	} catch {}
	if (!e || typeof e !== "object") return { code: 0 };
	const agy = "conversationId" in e;
	const event = e.hook_event_name ?? e.hookEventName;
	// Antigravity에는 사용자 말 이벤트가 없어 다른 이벤트에 실려 온 말을 남긴다
	const quiet = agy ? { code: 0, out: "{}" } : { code: 0 };
	try {
		if (agy && addPrompt(root, e.lastUserInput, { again: true }))
			markBefore(root, loadConfig(root));
		if (event === "SessionStart") {
			markBefore(root, loadConfig(root), { open: false });
			const text = sessionText(root);
			return agy || !text ? quiet : { code: 0, out: text };
		}
		if (event === "UserPromptSubmit") {
			addPrompt(root, e.prompt);
			markBefore(root, loadConfig(root));
			return quiet;
		}
		if (event === "PreToolUse") {
			wake(root);
			const why = shellGuard(
				e.tool_input?.command ??
					e.toolCall?.args?.CommandLine ??
					e.toolCall?.args?.command ??
					"",
				Boolean(e.tool_input?.run_in_background),
			);
			if (agy)
				return {
					code: 0,
					out: JSON.stringify(
						why ? { decision: "deny", reason: why } : { decision: "allow" },
					),
				};
			return why ? { code: 2, err: why } : quiet;
		}
		const keep = (reason) =>
			reason
				? {
						code: 0,
						out: JSON.stringify({
							decision: agy ? "continue" : "block",
							reason,
						}),
					}
				: quiet;
		if (event === "SubagentStart") {
			markStart(root, e.agent_type);
			return quiet;
		}
		if (event === "SubagentStop") {
			if (!EYES[e.agent_type]) return quiet;
			const problem = recordVerdict(
				root,
				loadConfig(root),
				e.agent_type,
				e.last_assistant_message,
				snapshot(root),
			);
			return keep(
				problem && !e.stop_hook_active
					? `${problem}. 정의의 마지막 메시지 꼴대로 JSON 하나만 다시 낸다. 본 내용은 바꾸지 않는다.`
					: null,
			);
		}
		if (event === "Stop") {
			const why = stopReason(root, e);
			if (!why) endTurn(root);
			return keep(why);
		}
	} catch {}
	return quiet;
}
function sessionText(root) {
	const config = loadConfig(root);
	const work = loadWork(root);
	const out = [];
	if (work) {
		const { head, next } = stateOf(root, config, work);
		out.push(head, `다음: ${next}`);
	}
	try {
		const plan = readPlan(root, config);
		if (plan) out.push(planLine(plan));
	} catch (e) {
		out.push(e.message);
	}
	return out.length ? `[dev-cycle]\n${out.join("\n")}` : "";
}
// 끝내기 전: 바뀐 코드를 확인하지 않았거나 부르라고 한 눈을 부르지 않았으면 한 번 되돌린다. 같은 상태에서 두 번 막지 않는다
function stopReason(root, e) {
	const busy = (e.background_tasks ?? []).some(
		(t) => !/^(?:completed|failed|stopped|killed)$/.test(t.status ?? ""),
	);
	const config = loadConfig(root);
	const now = snapshot(root);
	// 일을 연 적이 없으면 사용자가 말하기 전 모습과 견준다. 그 기록이 없는 도구에서는 판단하지 않는다
	const before = readJson(join(root, STATE_DIR, "before.json"));
	const work = loadWork(root) ?? (before ? openWork(root) : null);
	if (!work) return null;
	const { next, state } = stateOf(root, config, work, now);
	if (!["unchecked", "eyes"].includes(state)) return null;
	if (state === "eyes" && busy) return null;
	const key = `${state}:${now}:${e.session_id ?? ""}`;
	if (work.gate === key) return null;
	work.gate = key;
	saveWork(root, work);
	const files = changesBetween(root, work.from, now, config).source.slice(0, 5);
	return state === "unchecked"
		? `바뀐 코드(${files.join(", ")})가 아직 확인되지 않았다. ${next} 사용자에게 물을 것이 있어 멈추는 것이면 그대로 끝낸다. 네가 고친 것이 아니면 pnpm dev-cycle drop으로 놓는다.`
		: `${next} 부를 수 없으면 그 까닭을 보고에 적고 끝낸다.`;
}

// 이름이나 포트로 골라 끄는 명령: 같은 기기의 다른 프로젝트 서버까지 끈다(2026-11-02 실측).
// shortcut: 셸을 해석하지 않고 명령 첫머리의 pkill·killall과 pgrep·lsof 결과를 kill에 넘기는 꼴만 본다
const KILL_BY_NAME =
	/(?:^|[;&|(\n]|\$\()\s*(?:sudo\s+)?(?:pkill|killall)\b|\b(?:pgrep|lsof)\b[^;&\n]*\|\s*xargs\s+(?:-\S+\s+)*kill\b|(?:^|[;&|(\n])\s*kill\b[^;&|\n]*\$\(\s*(?:pgrep|lsof)\b/;
export function shellGuard(command, background = false) {
	const shell = withoutScripts(String(command));
	if (KILL_BY_NAME.test(unquoted(shell)))
		return `dev-cycle: 이름이나 포트로 골라 끄는 명령(pkill, killall, pgrep·lsof 결과를 넘긴 kill)은 쓰지 않는다. 같은 기기의 다른 프로젝트 서버까지 꺼진다. 띄울 때 적어 둔 PID만 끈다(dev-cycle이 띄운 개발 서버는 ${STATE_DIR}/dev.json). 다른 프로세스가 포트를 쓰면 끄지 않고 보고한다.`;
	if (/<<(?!<)/.test(command) && BARE_CAT.test(shell))
		return "dev-cycle: 읽을 것이 없는 cat은 입력이 올 때까지 멈춘다(heredoc이 든 명령에서는 시간 제한까지). 그 cat을 빼고 다시 실행한다.";
	const wait = blockingSleep(shell);
	return wait && !background
		? `dev-cycle: sleep ${wait}초로 기다리지 않는다. 시작·만료처럼 시각이 지나야 보이는 상태는 시험 데이터의 시각을 당겨서 본다. 에이전트와 배경 명령의 결과는 알림으로 받는다. 외부 서비스를 기다려야 하면 120초 이하로 나눠 확인한다.`
		: null;
}
// 에이전트가 명령 사이에 습관처럼 넣는 cat > /dev/null. heredoc이 없으면 셸의 입력이 비어 있어 바로 끝난다
const BARE_CAT = /(?:^|[;&\n({])\s*cat\s*(?:>\s*\/dev\/null\s*)?(?=[;&\n)}]|$)/;
// heredoc 본문과 인라인 스크립트(python -c 등)는 셸이 실행하는 글이 아니라 뺀다. 셸에 넘긴 본문(bash <<E, sh -c)은 남긴다
const SHELL_STDIN =
	/(?<![\w.-])(?:ba|z|da)?sh(?:\s+(?:-[A-Za-z]*o\s+\w+|-\S+))*\s*<<(?!<)/;
export function withoutScripts(command) {
	const lines = command.split("\n");
	const shell = [];
	for (let i = 0; i < lines.length; i++) {
		const head = lines[i];
		shell.push(head);
		if (SHELL_STDIN.test(head)) continue;
		for (const [, , tag] of head.matchAll(
			/(?<!<)<<(?!<)-?\s*(["']?)([\w.-]+)\1/g,
		))
			while (++i < lines.length && lines[i].trim() !== tag);
	}
	return shell
		.join("\n")
		.replaceAll(
			/(\b(?:python3?|node|ruby|bun|deno)\b[^\n;&|]*?\s-[a-zA-Z]*[cep]\s+)(?:'[^']*'|"(?:[^"\\]|\\.)*")/g,
			"$1''",
		)
		.replaceAll(
			/(\b(?:(?:ba|z|da)?sh\b[^\n;&|]*?\s-[a-zA-Z]*c|eval)\s+)(?:'([^']*)'|"((?:[^"\\]|\\.)*)")/g,
			(_, lead, single, double) =>
				`${lead}; ${single ?? double.replaceAll(/\\(["\\$`])/g, "$1")}`,
		);
}
// 따옴표 안의 글과 주석은 셸이 실행하지 않는다. 안에서 명령을 부르는 것("$(…)")만 남긴다
const unquoted = (cmd) =>
	cmd.replaceAll(
		/\\[\s\S]|(?<![^\s;&|(])#[^\n]*|'[^']*'|"(?:[^"\\]|\\.)*"/g,
		(q) => (/^".*(?:\$\(|`)/s.test(q) ? q : /^['"]/.test(q) ? "''" : " "),
	);
// 에이전트를 붙들어 두는 120초 넘는 sleep(초). 따옴표 안의 글과 주석, 배경(&)으로 도는 것은 뺀다. 없으면 0
// shortcut: 셸을 해석하지 않는다. case 안의 )는 묶음의 끝으로 본다
export function blockingSleep(cmd) {
	const text = unquoted(cmd).replaceAll(
		/\d?>&\d?-?|[&\d]?>>?\s*[^\s;&|()]+/g,
		" ",
	);
	for (const m of text.matchAll(
		/(?:^|[;&|({\n]|\b(?:do|then|else))\s*sleep\s+(\d+(?:\.\d+)?)([smhd]?)\b/g,
	)) {
		const wait = m[1] * ({ m: 60, h: 3600, d: 86400 }[m[2]] ?? 1);
		if (wait <= 120) continue;
		// 이 sleep이 든 목록이나 그것을 감싼 묶음(괄호, 중괄호, do…done, if…fi)의 바로 뒤에 &가 오면 배경이다
		let depth = 0;
		let open = true;
		let background = false;
		for (const [k] of text
			.slice(m.index + m[0].length)
			.matchAll(
				/(?:&&|\|[|&]?)\s*|[;&\n(){}]|\b(?:do|done|if|fi)\b(?<=(?:[;&|\n({]\s*|\b(?:then|do|else)\s+)\w+)/g,
			)) {
			if (/^(?:[({]|do|if)$/.test(k)) depth++;
			else if (/^(?:[)}]|done|fi)$/.test(k)) {
				// 짝 없이 닫히면 이 sleep을 감싼 묶음의 끝이다. 묶음 뒤의 &를 이어서 본다
				open ||= !depth;
				depth = Math.max(0, depth - 1);
			} else if (depth || /^(?:&&|\|)/.test(k)) continue;
			else if (k !== "&") open = false;
			else if (open) {
				background = true;
				break;
			}
		}
		if (!background) return wait;
	}
	return 0;
}
export const readInput = () => {
	try {
		return readFileSync(0, "utf8");
	} catch {
		return "";
	}
};
