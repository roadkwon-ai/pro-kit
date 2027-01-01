// 닫기와 기록: 사용자의 실제 말, 기계가 아는 사실, 되풀이된 지적
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, verdict } from "./helpers.mjs";

const api = "packages/api/src/routers/item.ts";
const records = (r) => readdirSync(join(r.root, "tasks/archive")).map((f) => r.read(`tasks/archive/${f}`));

test("닫으려면 확인을 통과하고, 부른 눈의 결과가 오고, 사용자가 실제로 확인해야 한다", () => {
  const r = makeRepo();
  const close = (...args) => r.cli("close", ...args);
  assert.match(close("좋아").stderr, /닫을 일이 없다/);
  r.say("찜을 넣어줘");
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  assert.match(close("좋아").stderr, /prokit-reviewer의 결과가 없다/);
  r.hook({ hook_event_name: "SubagentStop", agent_type: "prokit-reviewer", last_assistant_message: verdict("changes", [{ severity: "medium", surface: "DB", where: `${r.root}/${api}:1`, what: "두 번\n저장된다" }]) });
  assert.match(close().stderr, /사용자가 확인한 말을 그대로 준다/);
  assert.match(close("찜을 넣어줘").stderr, /아직 답하지 않았다/, "확인하기 전에 한 말은 확인이 아니다");
  r.say("확인했어. 좋네");
  assert.match(close("완벽합니다").stderr, /사용자 말에 없다.*마지막 말: "확인했어\. 좋네"/);
  r.write(api, "export const a = 2;\n");
  assert.match(close("확인했어").stderr, /확인하지 않은 변경이 있다/);
  r.write(api, "export const a = 1;\n");
  const done = close("확인했어", "--note", "알림은 다음에");
  assert.match(done.stdout, /닫았다 → tasks\/archive\/\d{4}-\d{2}-\d{2}-찜을-넣어줘\.md/);
  const [text] = records(r);
  for (const re of [/> 찜을 넣어줘/, /item\.ts \| 1 \+/, /- prokit-reviewer: changes, 지적 1개/, new RegExp(`- \\[DB\\] medium ${api}:1: 두 번 저장된다`), /- 알림은 다음에/, /## 사용자 확인\n"확인했어"/]) assert.match(text, re);
  assert.ok(!existsSync(join(r.root, ".prokit/work.json")));
  assert.match(r.cli("status").stdout, /진행 중인 일이 없다/);
});

test("확인을 나중에 받거나(--pending) 눈을 부를 수 없으면(--without) 그 사실이 기록에 남는다", () => {
  const r = makeRepo();
  r.write(api, "export const a = 1;\n");
  r.cli("check", "--request", "찜을 넣어줘");
  assert.equal(r.cli("close", "--pending", "--without", "하위 에이전트가 없는 도구").status, 0);
  const [text] = records(r);
  assert.match(text, /## 사용자 확인\n대기/);
  assert.match(text, /부르지 못한 눈: 하위 에이전트가 없는 도구/);
  assert.match(text, /> 찜을 넣어줘/, "훅이 없는 도구에서는 에이전트가 준 요청을 쓴다");
});

test("같은 갈래의 지적이 세 작업에서 나오면 검사로 옮기라고 알린다. 작은 지적과 한 작업 안의 되풀이는 세지 않는다", () => {
  const r = makeRepo();
  const line = (surface, level) => `- [${surface}] ${level} a.ts:1: 무엇\n`;
  for (const [day, text] of [["01", line("DB", "high").repeat(3)], ["02", line("DB", "medium") + line("화면 캐시", "low")], ["03", line("화면 캐시", "low")]]) r.write(`tasks/archive/2027-01-${day}-가.md`, text);
  r.write("tasks/archive/2026-10.md", line("DB", "high"));
  assert.doesNotMatch(r.cli("status").stdout, /되풀이된 지적/);
  r.write("tasks/archive/2027-01-04-나.md", line("DB", "medium"));
  const { stdout } = r.cli("status");
  assert.match(stdout, /되풀이된 지적: DB: 최근 작업 3개에서 나왔다/);
  assert.doesNotMatch(stdout, /화면 캐시/);
});

test("같은 날 같은 이름으로 닫아도 앞 기록을 덮지 않는다", () => {
  const r = makeRepo();
  for (const n of [1, 2, 3]) {
    r.write("apps/web/src/a.ts", `export const a = ${n};\n`);
    r.cli("check", "--title", "글자", "--no-app", "시험");
    assert.equal(r.cli("close", "--pending").status, 0);
    r.git("add", "-A");
    r.git("commit", "-qm", "x", "--no-verify");
  }
  assert.equal(records(r).length, 3);
});
