// 계획과 Task 루프: 다음 Task 고르기, 상태 바꾸기, 새 세션으로 돌리기
import assert from "node:assert/strict";
import { chmodSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { loadConfig } from "../files/scripts/dev-cycle/core.mjs";
import { AGENTS, loop, pickNext, readPlan } from "../files/scripts/dev-cycle/plan.mjs";
import { makeRepo } from "./helpers.mjs";

const plan = (rows, head = "| Task | 제목 | 완료 조건 | 상태 | 기록 |\n|---|---|---|---|---|") => `<!-- dev-cycle:plan doc=docs/plans/a.md -->\n## 진행 계획: 예약\n${head}\n${rows.join("\n")}\n<!-- dev-cycle:plan-end -->\n\n| T1 | 블록 밖의 표 | | 완료 | |\n`;
const row = (id, status, record = "") => `| ${id} | ${id} 제목 | 조건 | ${status} | ${record} |`;
const pick = (rows, head) => {
  const r = makeRepo();
  r.write("tasks/plan.md", plan(rows, head));
  const { task, stop } = pickNext(readPlan(r.root, loadConfig(r.root)));
  return task?.id ?? stop;
};

test("다음 Task: 표의 순서대로 하나. 확인 대기는 앞을 막지 않고, 멈춤은 막는다", () => {
  assert.equal(pick([row("T1", "대기"), row("T2", "대기")]), "T1");
  assert.equal(pick([row("T1", "완료"), row("T2", "확인 대기"), row("T3", "제외"), row("T10", "대기")]), "T10");
  assert.equal(pick([row("T1", "대기"), row("T2", "진행")]), "T2", "하던 것부터");
  assert.match(pick([row("T1", "멈춤", "결제는 어디로?"), row("T2", "대기")]), /T1 T1 제목에 사용자의 답이 필요하다: 결제는 어디로\?/);
  assert.match(pick([row("T1", "완료"), row("T2", "확인 대기")]), /확인을 기다리는 Task만 남았다: T2/);
  assert.match(pick([row("T1", "완료")]), /모든 Task가 끝났다/);
  // 먼저 칸이 있으면 그 Task들만 기다린다
  const head = "| Task | 제목 | 먼저 | 상태 | 기록 |\n|---|---|---|---|---|";
  assert.equal(pick(["| T1 | a | | 멈춤 | |", "| T2 | b | T1 | 대기 | |", "| T3 | c | T4 | 대기 | |", "| T4 | d | T5 | 대기 | |", "| T5 | e | T6, T7 | 대기 | |", "| T6 | f | | 완료 | |", "| T7 | g | | 확인 대기 | |"], head), "T5");
});

test("표가 잘못되면 무엇이 틀렸는지 알리고, 다른 도구가 쓴 계획은 건드리지 않는다", () => {
  const r = makeRepo();
  r.write("tasks/plan.md", "# 다른 도구의 계획\n- [ ] 일\n");
  assert.match(r.cli("plan").stdout, /진행 계획이 없다/);
  r.write("tasks/plan.md", plan(["| T1 | a | b | 거의 완료 | |"]));
  const bad = r.cli("plan");
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /T1: 상태 "거의 완료"는 대기, 진행/);
  r.write("tasks/plan.md", plan(["| T1 | a |"], "| Task | 제목 |\n|---|---|"));
  assert.match(r.cli("next").stderr, /Task, 제목, 상태, 기록 칸/);
});

test("next는 Task를 열고, close가 기록을 잇고, confirm은 나중에 받은 확인을 적는다", () => {
  const r = makeRepo();
  r.write("tasks/plan.md", plan([row("T1", "대기"), row("T2", "대기")]));
  r.git("add", "-A");
  r.git("commit", "-qm", "plan");
  const opened = r.cli("next").stdout;
  assert.match(opened, /T1 T1 제목\n완료 조건: 조건\n자세한 것: docs\/plans\/a\.md의 T1/);
  const again = r.cli("next");
  assert.match(again.stderr, /T1이 아직 닫히지 않았다.*close --pending/);
  assert.match(r.read("tasks/plan.md"), /\| T1 \| T1 제목 \| 조건 \| 진행 \|/);
  r.write("apps/web/src/a.ts", "export const a = 1;\n");
  r.cli("check", "--no-app", "시험");
  assert.equal(r.cli("close", "--pending").status, 0);
  assert.match(r.read("tasks/plan.md"), /\| T1 \| T1 제목 \| 조건 \| 확인 대기 \| \[기록\]\(archive\/[^)]+\.md\) \|/);
  assert.match(r.read("tasks/plan.md"), /블록 밖의 표/);
  assert.match(r.cli("status").stdout, /사용자 확인을 기다린다: T1 → /, "Task의 기록을 따로 또 세지 않는다");
  r.say("T1 확인했어");
  assert.match(r.cli("confirm", "T2", "T1 확인했어").stderr, /T2는 확인 대기가 아니라 대기다/);
  assert.match(r.cli("confirm", "T1", "아주 좋아요").stderr, /사용자 말에 없다/);
  assert.equal(r.cli("confirm", "T1", "T1 확인했어").status, 0);
  assert.match(r.read("tasks/plan.md"), /조건 \| 완료 \|/);
  const path = r.read("tasks/plan.md").match(/\((archive\/[^)]+)\)/)[1];
  assert.match(r.read(`tasks/${path}`), /## 사용자 확인\n"T1 확인했어" \(\d{4}/);
  // Task를 부른 말만으로는 무엇을 만들지 모른다. 완료 조건을 함께 보인다
  r.say("확인했어. 다음 Task도 해줘");
  r.cli("next");
  r.write("packages/api/src/a.ts", "export const a = 1;\n");
  r.cli("check");
  assert.match(r.read(".prokit/brief.md"), /> 진행 계획: 예약의 T2: T2 제목\n> 완료 조건: 조건\n\n> 확인했어\. 다음 Task도 해줘/);
  r.cli("drop");
  assert.equal(r.cli("hold", "T2", "누가 취소할 수 있나?").status, 0);
  assert.match(r.cli("status").stdout, /멈춤: T2 T2 제목에 사용자의 답이 필요하다: 누가 취소할 수 있나\?/);
});

test("hold: 멈춘 Task를 놓고 먼저 할 수 있는 Task로 간다. 답을 받으면 그 Task를 이름으로 연다", () => {
  const r = makeRepo();
  const row4 = (id, needs, status) => `| ${id} | ${id} 제목 | 조건 | ${needs} | ${status} | |`;
  const table = (...rows) => `<!-- dev-cycle:plan -->\n## 계획\n| Task | 제목 | 완료 조건 | 먼저 | 상태 | 기록 |\n|---|---|---|---|---|---|\n${rows.join("\n")}\n<!-- dev-cycle:plan-end -->\n`;
  r.write("tasks/plan.md", table(row4("T1", "-", "대기"), row4("T2b", "-", "대기"), row4("T3", "T1, T2b", "대기")));
  r.git("add", "-A");
  r.git("commit", "-qm", "plan");
  assert.match(r.cli("next").stdout, /^T1 /);
  // 물음에 든 |와 줄바꿈은 표를 깨뜨리지 않는다
  assert.match(r.cli("hold", "T1", "무료 | 유료?\n언제부터?").stdout, /다른 Task는 pnpm dev-cycle next, 사용자가 답하면 pnpm dev-cycle next T1/);
  assert.match(r.read("tasks/plan.md"), /\| T1 \| T1 제목 \| 조건 \| - \| 멈춤 \| 무료 \/ 유료\? \/ 언제부터\? \|/);
  assert.match(r.cli("next").stdout, /^T2b /, "T로 시작하는 다른 꼴의 이름도 읽는다");
  // 바뀐 코드가 남아 있으면 일을 놓지 않는다. 확인하고 닫아도 Task는 멈춤이다
  r.write("apps/web/src/a.ts", "export const a = 1;\n");
  assert.match(r.cli("hold", "T2b", "색은?").stdout, /바뀐 코드가 남아 있어 일은 아직 열려 있다/);
  assert.match(r.cli("next").stderr, /T2b이 아직 닫히지 않았다/);
  r.cli("check", "--no-app", "시험");
  assert.equal(r.cli("close", "--pending").status, 0);
  assert.match(r.read("tasks/plan.md"), /\| T2b .* \| 멈춤 \| 색은\? \[기록\]\(archive\//);
  assert.match(r.cli("next").stdout, /^멈춤: T1/, "T3은 앞의 둘을 기다린다");
  assert.match(r.cli("next", "T1").stdout, /^T1 /);
  assert.match(r.read("tasks/plan.md"), /\| T1 \| T1 제목 \| 조건 \| - \| 진행 \| {2}\|/);
  assert.match(r.cli("next", "T9").stderr, /T1이 아직 닫히지 않았다/);
  // 답을 받아 이어 만들면 멈추기 전의 기록도 남고, 나중에 받은 확인은 두 기록에 모두 적는다
  r.cli("hold", "T1", "언제?");
  assert.match(r.cli("next", "T2b").stdout, /^T2b /);
  assert.match(r.read("tasks/plan.md"), /\| T2b .* \| 진행 \| \[기록\]\(archive\/[^)]+\) \|/);
  r.write("apps/web/src/a.ts", "export const a = 2;\n");
  r.cli("check", "--no-app", "시험");
  r.cli("close", "--pending");
  const made = r.read("tasks/plan.md").match(/\| T2b .*/)[0].match(/archive\/[^)]+/g);
  assert.equal(made.length, 2);
  r.say("둘 다 좋아");
  assert.equal(r.cli("confirm", "T2b", "둘 다 좋아").status, 0);
  for (const f of made) assert.match(r.read(`tasks/${f}`), /## 사용자 확인\n"둘 다 좋아"/);
  const bad = makeRepo();
  bad.write("tasks/plan.md", table(row4("T1", "T7", "대기")));
  assert.match(bad.cli("next").stdout, /멈춤: T1의 먼저 칸에 적힌 T7가 표에 없다/);
  assert.match(bad.cli("next", "T9").stderr, /T9를 열 수 없다\(없는 Task\)/);
});

test("계획에 없는 일도 나중에 확인받는다: 확인 대기인 기록을 status가 알리고 confirm이 닫는다", () => {
  const r = makeRepo();
  r.say("문구 고쳐줘");
  r.write("apps/web/src/a.ts", "export const a = 1;\n");
  r.cli("check", "--no-app", "시험");
  assert.equal(r.cli("close", "--pending").status, 0);
  const name = r.cli("status").stdout.match(/사용자 확인을 기다린다: (\S+) →/)[1];
  r.say("그거 확인했어");
  assert.equal(r.cli("confirm", `tasks/archive/${name}.md`, "그거 확인했어").status, 0);
  assert.match(r.read(`tasks/archive/${name}.md`), /## 사용자 확인\n"그거 확인했어"/);
  assert.doesNotMatch(r.cli("status").stdout, /확인을 기다린다/);
});

// 세션 대신 도는 가짜 에이전트. 계획의 Task마다 정한 대로 움직인다
function fakeAgent(r, script) {
  r.write(".prokit/agent.sh", `#!/bin/bash\nset -e\nd() { node scripts/dev-cycle.mjs "$@"; }\n${script}\n`);
  chmodSync(join(r.root, ".prokit/agent.sh"), 0o755);
  AGENTS.fake = { cmd: join(r.root, ".prokit/agent.sh"), run: [], free: [] };
}
const DO = "d next; n=$(date +%s%N); echo \"export const a = '$n$RANDOM';\" > apps/web/src/a.ts; d check --no-app 시험; d close --pending; git add -A; git commit -qm task --no-verify";
const runLoop = async (rows, script, max = 5) => {
  const r = makeRepo();
  r.write("tasks/plan.md", plan(rows));
  r.write("apps/web/src/a.ts", "export const a = 0;\n");
  r.git("add", "-A");
  r.git("commit", "-qm", "plan");
  fakeAgent(r, script);
  const said = [];
  await loop(r.root, loadConfig(r.root), { max, agent: "fake", say: (s) => said.push(s) });
  return { r, said: said.join("\n") };
};

test("루프: Task마다 새 세션을 띄우고, 확인한 커밋이 있어야 끝난 것으로 본다", async () => {
  const { said, r } = await runLoop([row("T1", "대기"), row("T2", "대기")], DO);
  assert.match(said, /\[1\/5\] T1 T1 제목\n {2}끝남: 확인 대기, \w+ task\n\[2\/5\] T2 T2 제목\n {2}끝남: 확인 대기/);
  assert.match(said, /멈춤: 사용자 확인을 기다리는 Task만 남았다: T1 T1 제목, T2 T2 제목/);
  assert.equal(r.git("status", "--porcelain").trim(), "");
});

test("루프: 말로만 끝났다고 하거나 확인을 건너뛰면 세지 않고, 두 번 이어 진전이 없으면 멈춘다", async () => {
  const lazy = await runLoop([row("T1", "대기")], "echo 다 끝냈습니다");
  assert.match(lazy.said, /끝나지 않았다\(상태 대기, 커밋 없음, 확인 없음\)/);
  assert.match(lazy.said, /멈춤: 두 번 이어 진전이 없다/);
  // 상태를 손으로 바꾸고 커밋만 했다
  const fake = await runLoop([row("T1", "대기")], "perl -pi -e 's/대기/완료/' tasks/plan.md; git commit -qam x --no-verify");
  assert.match(fake.said, /끝나지 않았다\(상태 완료, 커밋 있음, 확인 없음\)/);
});

test("루프: 사용자의 답이 필요하면 멈추고, 횟수를 다 쓰거나 커밋하지 않은 변경이 있으면 멈춘다", async () => {
  const held = await runLoop([row("T1", "대기"), row("T2", "대기")], 'd hold T1 "결제는 어디로?"; git commit -qam hold --no-verify');
  assert.match(held.said, /사용자의 답이 필요하다: 결제는 어디로\?\n멈춤: T1/);
  const two = await runLoop([row("T1", "대기"), row("T2", "대기"), row("T3", "대기")], DO, 2);
  assert.match(two.said, /멈춤: 정한 횟수\(2\)를 다 썼다/);
  const messy = await runLoop([row("T1", "대기"), row("T2", "대기")], `${DO}; echo x > left.txt`);
  assert.match(messy.said, /멈춤: 커밋하지 않은 변경이 있다/);
});
