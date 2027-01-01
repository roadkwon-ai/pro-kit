// 훅 하나(dev-cycle hook): 상태 알리기, 사용자의 말 남기기, 위험한 셸 막기, 판정 받기, 확인 없이 끝내기 막기
import assert from "node:assert/strict";
import { test } from "node:test";
import { shellGuard } from "../files/scripts/dev-cycle/hooks.mjs";
import { makeRepo, verdict } from "./helpers.mjs";

const api = "packages/api/src/routers/item.ts";
const STOP = { hook_event_name: "Stop", stop_hook_active: false };

test("확인 없이 끝내려 하면 한 번 되돌리고, 같은 상태에서는 두 번 막지 않는다", () => {
  const r = makeRepo();
  r.say("고쳐줘");
  assert.equal(r.hook(STOP).out, null, "바꾼 것이 없다");
  r.write("docs/a.md", "글\n");
  assert.equal(r.hook(STOP).out, null, "문서만 바꿨다");
  r.write(api, "export const a = 1;\n");
  const held = r.hook(STOP).out;
  assert.equal(held.decision, "block");
  assert.match(held.reason, new RegExp(`바뀐 코드\\(${api}\\)가 아직 확인되지 않았다`));
  assert.equal(r.hook(STOP).out, null);
  r.write(api, "export const a = 2;\n");
  assert.equal(r.hook(STOP).out.decision, "block", "더 고쳤으면 다시 알린다");
  r.cli("check");
  assert.match(r.hook(STOP).out.reason, /prokit-reviewer의 결과가 아직 없다.*pnpm dev-cycle verdict/);
  assert.equal(r.hook(STOP).out, null);
});

test("부른 눈이 배경에서 도는 동안에는 끝내도 막지 않는다. 결과가 오면 사용자 확인만 남는다", () => {
  const r = makeRepo();
  r.say("고쳐줘");
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  assert.equal(r.hook({ ...STOP, background_tasks: [{ status: "running" }] }).out, null);
  const done = { hook_event_name: "SubagentStop", agent_type: "prokit-reviewer", stop_hook_active: false };
  const bad = r.hook({ ...done, last_assistant_message: "좋습니다" }).out;
  assert.match(bad.reason, /판정 JSON이 없다.*JSON 하나만 다시 낸다/);
  assert.equal(r.hook({ ...done, stop_hook_active: true, last_assistant_message: "좋습니다" }).out, null, "두 번 되돌리지 않는다");
  assert.equal(r.hook({ ...done, last_assistant_message: verdict("approve") }).out, null);
  assert.equal(r.work().cycle.asks[0].verdicts[0].verdict, "approve");
  assert.equal(r.hook(STOP).out, null);
  assert.match(r.cli("status").stdout, /사용자가 확인하면/);
  assert.equal(r.hook({ ...done, agent_type: "general-purpose", last_assistant_message: "x" }).out, null, "다른 에이전트는 보지 않는다");
});

test("눈이 일하는 동안 앱 코드가 바뀌었으면 남긴다", () => {
  const r = makeRepo();
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  r.write(api, "export const a = 2;\n");
  r.hook({ hook_event_name: "SubagentStop", agent_type: "prokit-reviewer", last_assistant_message: verdict("approve") });
  assert.deepEqual(r.work().cycle.asks[0].verdicts[0].touched, [api]);
});

test("세션을 열거나 맥락을 압축하면 진행 중인 일과 계획을 알린다. 없으면 조용하다", () => {
  const r = makeRepo();
  assert.equal(r.hook({ hook_event_name: "SessionStart", source: "startup" }).out, null);
  r.say("찜 버튼을 넣어줘");
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  assert.match(r.hook({ hook_event_name: "SessionStart", source: "compact" }).out, /\[dev-cycle\]\n진행 중: 찜 버튼을 넣어줘 \(0분, 확인 1번\)\n다음: prokit-reviewer/);
});

test("Antigravity: 사용자의 말을 다른 이벤트에서 받고, 그 도구의 꼴로 답한다", () => {
  const r = makeRepo();
  const agy = (x) => r.hook({ conversationId: "c", ...x });
  assert.deepEqual(agy({ hookEventName: "SessionStart" }).out, {});
  assert.deepEqual(agy({ hookEventName: "PreToolUse", lastUserInput: "고쳐줘", toolCall: { name: "run_command", args: { CommandLine: "ls" } } }).out, { decision: "allow" });
  assert.equal(agy({ hookEventName: "PreToolUse", toolCall: { name: "run_command", args: { CommandLine: "pkill node" } } }).out.decision, "deny");
  r.write(api, "export const a = 1;\n");
  assert.equal(agy({ hookEventName: "Stop", lastUserInput: "고쳐줘" }).out.decision, "continue");
  assert.match(r.read(".prokit/prompts.jsonl"), /고쳐줘/);
});

test("깨진 입력과 모르는 이벤트는 세션을 막지 않는다", () => {
  const r = makeRepo();
  for (const x of ["깨진 입력", "", "{}", { hook_event_name: "PostToolUse" }, { hook_event_name: "PreToolUse" }]) assert.equal(r.hook(x).code, 0);
  r.write(".dev-cycle.json", "{");
  assert.deepEqual([r.hook(STOP).code, r.hook(STOP).out], [0, null]);
});

test("셸: heredoc이 든 명령의 읽을 것 없는 cat은 막고, 파일이나 파이프나 heredoc을 읽는 cat은 둔다", () => {
  for (const bad of ["sed -n 1,9p a.ts\ncat > /dev/null; node - <<'E'\n1\nE", "cat; python3 - <<'E'\n1\nE", "ls && cat > /dev/null && node - <<'E'\n1\nE"]) assert.match(shellGuard(bad) ?? "", /입력이 올 때까지 멈춘다/, bad);
  for (const ok of ["cat > /dev/null; echo 1", "cat a.ts > /dev/null; node - <<'E'\n1\nE", "ls | cat; node - <<'E'\n1\nE", "cat > a.ts <<'E'\ncat > /dev/null\nE", "cat <<'E' > b.ts\n1\nE", "python3 - <<'E' | cat\n1\nE"]) assert.equal(shellGuard(ok), null, ok);
});
test("셸: 120초 넘는 sleep은 막고, 짧거나 배경이거나 글 속의 sleep은 둔다", () => {
  for (const bad of ["sleep 590; date", "cd x && sleep 3m", "until curl -s localhost; do sleep 200; done", "date\n  sleep 121", 'bash -c "sleep 600"', "x=\"$(sleep 300; date)\"", "pnpm dev & sleep 300", "sleep 590 2>&1 | cat", "bash -e <<'E'\nsleep 590\nE", "bash -o errexit <<'E'\nsleep 590\nE", "echo it\\'s; sleep 600; echo 'ok'", "# don't stop\nsleep 600\necho 'ok'", "sleep 600; echo done & wait", "pnpm dev & (sleep 300); date", "sleep 600; for f in a b; do if [ -f $f ]; then echo $f; fi; done &", "sleep 600 |& tee log"]) assert.match(shellGuard(bad) ?? "", /초로 기다리지 않는다/, bad);
  for (const ok of ["sleep 120; date", "for i in 1 2 3; do sleep 60; done", "sleep 600 & echo $!", "sleep 600 >/dev/null 2>&1 &", "(sleep 600; echo done) &", "(sleep 600; kill 1) >/dev/null 2>&1 &", "(sleep 300; kill \"$(cat .pid)\") > /tmp/x.log &", "{ sleep 300; (echo x); } &", "sleep 600 && \\\n  echo done >> log &", "while true; do sleep 150; date; done >/tmp/l &", "sleep 600 && kill $P & wait", "grep -rn 'x\\|sleep 300' docs", 'git commit -m "fix: block; sleep 590 was\nsleep 590"', "cat > w.sh <<'E'\nsleep 600\nE"]) assert.equal(shellGuard(ok), null, ok);
  assert.equal(shellGuard("sleep 600", true), null);
});

test("셸: 이름·포트로 골라 끄는 명령은 막고, PID로 끄는 것과 그 말을 담은 글은 둔다", () => {
  const r = makeRepo();
  for (const bad of ['kill -- -$PG; sleep 2; pkill -f "next-server" 2>/dev/null', "killall node", "sudo pkill next", "lsof -ti:3001 | xargs kill -9", "pgrep -f next | xargs -r kill", "kill $(lsof -t -iTCP:3001)", "echo x && kill -9 $(pgrep -f next-server)", "(pkill -P 123)"]) assert.match(shellGuard(bad) ?? "", /이름이나 포트로 골라 끄는 명령/, bad);
  for (const ok of ["kill -- -$(ps -o pgid= -p $PID | tr -d ' ')", "kill 38382 38514", 'grep -n "pkill" docs/a.md', "lsof -nP -iTCP:3001 -sTCP:LISTEN", "pgrep -fl next-server", "pnpm dev:web"]) assert.equal(shellGuard(ok), null, ok);
  const held = r.hook({ hook_event_name: "PreToolUse", tool_name: "Bash", tool_input: { command: "pkill node" } });
  assert.equal(held.code, 2);
  assert.match(held.err, /끄지 않고 보고한다/);
});
