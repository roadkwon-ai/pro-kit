// 만들기 루프와 남의 눈: 무엇이 실패했는지, 다음에 할 일이 무엇인지, 누구를 부를지
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { changesBetween, loadConfig, run, snapshot } from "../files/scripts/dev-cycle/core.mjs";
import { eyesFor, parseVerdict } from "../files/scripts/dev-cycle/eyes.mjs";
import { makeRepo, verdict } from "./helpers.mjs";

const api = "packages/api/src/routers/item.ts";
const view = "apps/web/src/components/card.tsx";
const page = "apps/web/src/app/items/page.tsx";
// ok.txt가 있으면 통과하는 검사 하나
const gate = { commands: { test: "node -e \"process.exit(require('fs').existsSync('ok.txt') ? 0 : 1)\"" } };
const lines = (n, text = (i) => `export const a${i} = ${i};`) => `${Array.from({ length: n }, (_, i) => text(i)).join("\n")}\n`;
const stop = (r, eye, text) => r.hook({ hook_event_name: "SubagentStop", agent_type: eye, last_assistant_message: text });

test("바뀐 코드가 없으면 일을 열지 않는다", () => {
  const r = makeRepo();
  assert.match(r.cli("check").stdout, /바뀐 코드가 없다/);
  assert.ok(!existsSync(join(r.root, ".prokit/work.json")));
});

test("같은 실패가 이어지면 세 번째에 방법을 바꾸게 하고 다섯 번째에 멈추게 한다. 다른 실패는 새로 센다", () => {
  const r = makeRepo({ config: gate });
  r.write(api, "export const a = 1;\n");
  const next = () => {
    const out = r.cli("check");
    assert.equal(out.status, 1, out.stderr);
    return out.stdout.match(/다음: (.*)/)[1];
  };
  assert.match(next(), /위 실패를 고치고/);
  next();
  assert.match(next(), /방법을 바꾼다. 같은 실패가 3번/);
  next();
  assert.match(next(), /멈춘다. 같은 실패가 5번/);
  assert.match(r.cli("status").stdout, /같은 실패가 이어져 멈췄다/);
  // 코드를 더 고치면 다시 확인할 것이 된다
  r.write(api, "export const a = 2;\n");
  assert.match(r.cli("status").stdout, /아직 확인하지 않았다/);
  r.write(".dev-cycle.json", JSON.stringify({ commands: { test: "echo 다른 실패; exit 1" } }));
  assert.match(next(), /위 실패를 고치고/);
});

test("깊이는 바뀐 코드가 정한다: 작은 화면 글자는 아무도, 서버는 reviewer, 서버와 화면은 tester까지, 새 화면은 designer까지", () => {
  const eyes = (files) => {
    const r = makeRepo();
    for (const [f, text] of files) r.write(f, text);
    const config = loadConfig(r.root);
    return eyesFor(changesBetween(r.root, r.git("rev-parse", "HEAD").trim(), snapshot(r.root), config), config).map((e) => e.replace("prokit-", ""));
  };
  assert.deepEqual(eyes([[view, "export const A = () => <p>들어가기</p>;\n"]]), []);
  assert.deepEqual(eyes([[api, "export const a = 1;\n"]]), ["reviewer"]);
  assert.deepEqual(eyes([[view, lines(31)]]), ["reviewer"], "30줄이 넘는 코드");
  assert.deepEqual(eyes([[view, "const save = useMutation(x);\n"]]), ["reviewer", "tester"], "위험한 줄이 든 화면");
  assert.deepEqual(eyes([[api, "export const a = 1;\n"], [view, "export const A = () => <p>1</p>;\n"]]), ["reviewer", "tester"]);
  assert.deepEqual(eyes([[page, "export default function P() {\n  return <p>1</p>;\n}\n"]]), ["designer"]);
  assert.deepEqual(eyes([[view, lines(81, (i) => `<p key="${i}">a</p>`)]]), ["reviewer", "tester", "designer"]);
  // 부르는 줄 수는 프로젝트가 바꿀 수 있다
  const r = makeRepo({ config: { eyes: { review: 100 } } });
  r.write(view, lines(31));
  assert.match(r.cli("check", "--no-app", "시험").stdout, /남의 눈은 필요 없다/);
});

test("앱을 띄울 수 없는 곳(--no-app): 코드를 읽는 눈만 부르고 보지 못한 것을 적게 한다", () => {
  const r = makeRepo();
  r.write(view, "const save = useMutation(x);\n");
  const out = r.cli("check", "--no-app", "컨테이너가 없다").stdout;
  assert.match(out, /다음: prokit-reviewer를 부른다/);
  assert.match(out, /prokit-tester는 부르지 않는다. 화면과 동작을 보지 못했다고 보고에 적는다/);
  assert.deepEqual(r.work().green.unseen, ["앱(컨테이너가 없다)"]);
  const one = makeRepo();
  one.write(page, "export default function P() {\n  return <p>1</p>;\n}\n");
  assert.match(one.cli("check", "--no-app", "x").stdout, /다음: 보고한다. 앱을 띄우지 않아\(x\) prokit-designer는/);
});

test("지시 파일에는 사용자의 말, 바뀐 것, 위험한 줄, 볼 시나리오가 있다", () => {
  const r = makeRepo();
  r.say("찜 버튼을 넣어줘");
  r.write(view, "const save = useMutation(orpc.save.mutationOptions());\n");
  const out = r.cli("check", "--no-app", "시험").stdout;
  assert.match(out, /다음: prokit-reviewer를 부른다/);
  const brief = r.read(".prokit/brief.md");
  for (const re of [/> 찜 버튼을 넣어줘/, new RegExp(`화면 캐시: ${view}:1`), /\*\*화면 캐시\*\*: \S/, /card\.tsx +\| 1 \+/]) assert.match(brief, re);
});

test("두 바퀴가 끝: 작은 수정은 다시 부르지 않고, 위험한 줄을 고치면 고친 줄만 한 번 더 보이고, 그 뒤로는 보고한다", () => {
  const r = makeRepo();
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  // 결과가 오기 전에는 기다리게 한다
  assert.match(r.cli("check").stdout, /prokit-reviewer의 결과가 아직 없다/);
  stop(r, "prokit-reviewer", verdict("changes", [{ severity: "high", surface: "DB", where: `${api}:1`, what: "두 번 저장된다" }]));
  r.write(api, "export const a = 2;\n");
  assert.match(r.cli("check").stdout, /본 뒤에 고친 2줄은 위험한 줄이 아니라/);
  r.write(api, "export const a = await db.insert(x);\n");
  assert.match(r.cli("check").stdout, /recheck\.md의 고친 줄만 다시 보인다/);
  assert.match(r.read(".prokit/recheck.md"), /\+export const a = await db\.insert/);
  stop(r, "prokit-reviewer", verdict("approve"));
  r.write(api, "export const a = await db.update(x);\n");
  assert.match(r.cli("check").stdout, /두 바퀴를 돌았다/);
  // 사용자가 새로 말하면 그 뒤에 바뀐 줄로 처음부터 정한다
  r.say("하나만 더 바꿔줘");
  r.write(api, "export const a = await db.delete(x);\n");
  assert.match(r.cli("check").stdout, /brief\.md를 읽고/);
  assert.match(r.read(".prokit/brief.md"), /> 하나만 더 바꿔줘/);
});

test("부르기 전에 더 고치면 그 부름은 버리고 지금 코드로 다시 정한다", () => {
  const r = makeRepo();
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  const first = r.work().cycle.asks[0].tree;
  r.write(api, "export const a = 2;\n");
  assert.match(r.cli("check").stdout, /다음: prokit-reviewer를 부른다/);
  const { asks } = r.work().cycle;
  assert.equal(asks.length, 1);
  assert.notEqual(asks[0].tree, first);
});

test("비밀값, 마이그레이션을 빠뜨린 스키마, 프로젝트가 더한 검사도 확인에 든다", () => {
  const r = makeRepo({
    config: {
      commands: { dbGenerate: 'f() { [ "$2" = --name ] || [ "$1" = --name ]; }; grep -q 새열 packages/db/src/schema/item.ts && echo "alter" > packages/db/src/migrations/0001_prokit_check.sql; true' },
      checks: [{ name: "서버 규칙", run: "echo {files}; exit 1", when: "server" }, { name: "화면 규칙", run: "exit 1", when: "ui" }],
    },
  });
  r.write("packages/db/src/migrations/0000_a.sql", "create\n");
  r.write("packages/db/src/schema/item.ts", "export const t = '새열';\n");
  r.write(api, "export const a = 1;\n");
  r.write("apps/web/.env", "STRIPE_SECRET_KEY=abcDEF123456\n");
  r.write("packages/api/src/b.ts", 'export const k = "abcDEF123456";\n');
  const { stdout, status } = r.cli("check");
  assert.equal(status, 1);
  assert.match(stdout, /실패: 마이그레이션\n.*마이그레이션이 없다/);
  assert.match(stdout, /실패: 비밀값\npackages\/api\/src\/b\.ts: apps\/web\/\.env의 STRIPE_SECRET_KEY 값/);
  assert.match(stdout, new RegExp(`실패: 서버 규칙\n.*${api}`));
  assert.doesNotMatch(stdout, /화면 규칙|abcDEF123456/);
  assert.ok(!existsSync(join(r.root, "packages/db/src/migrations/0001_prokit_check.sql")), "만들어 본 파일은 되돌린다");
});

test("판정 읽기: 글이나 울타리가 섞여도 읽고, 빠진 것은 무엇이 빠졌는지 답한다", () => {
  const good = { verdict: "changes", findings: [{ severity: "high", what: "a { b } c" }] };
  for (const s of [JSON.stringify(good), `봤다.\n\`\`\`json\n${JSON.stringify(good, null, 2)}\n\`\`\``, `{"x":1} 그리고 ${JSON.stringify(good)}`]) assert.deepEqual(parseVerdict(s), { verdict: good });
  for (const [s, re] of [["좋아 보인다", /판정 JSON이 없다/], ['{"verdict":"ok","findings":[]}', /가운데 하나/], ['{"verdict":"pass"}', /findings 배열/], ['{"verdict":"fail","findings":[{"severity":"critical","what":"a"}]}', /severity/], ["", /없다/]]) assert.match(parseVerdict(s).problem, re);
});

test("전체 확인(--all)이 지나간 코드만 릴리스할 수 있다. 커밋은 마지막으로 통과한 코드와 같아야 한다", () => {
  const r = makeRepo({ config: gate });
  const base = r.git("rev-parse", "HEAD").trim();
  assert.equal(r.cli("guard", "--since", base).status, 0);
  r.write(api, "export const a = 1;\n");
  r.git("add", "-A");
  assert.equal(r.cli("guard", "--staged").status, 0, "에이전트가 연 일이 없으면 사람의 커밋을 막지 않는다");
  r.cli("check");
  const held = r.cli("guard", "--staged");
  assert.equal(held.status, 1);
  assert.match(held.stderr, new RegExp(`확인하지 않은 코드가 있다\\(${api}\\)`));
  r.write("ok.txt", "1\n");
  r.git("add", "-A");
  r.cli("check");
  assert.equal(r.cli("guard", "--staged").status, 0);
  r.write(api, "export const a = 2;\n");
  r.git("add", "-A");
  assert.equal(r.cli("guard", "--staged").status, 1, "통과한 뒤에 고쳤다");
  r.git("commit", "-qm", "feat", "--no-verify");
  assert.equal(r.cli("guard", "--since", base).status, 1);
  assert.equal(r.cli("check", "--all").status, 0);
  assert.equal(r.cli("guard", "--since", base).status, 0);
  assert.ok(readFileSync(join(r.root, ".prokit/full.json"), "utf8").includes("tree"));
});

test("굳은 명령은 끄고 한 번 더 돌린다. 두 번 굳으면 실패로 알리고, 끝난 명령의 자식이 출력을 붙잡아도 기다리지 않는다", async () => {
  const r = makeRepo();
  process.env.DEV_CYCLE_LIMIT = "1500";
  try {
    const sh = (name, command) => run(r.root, name, "bash", ["-c", command]);
    const once = await sh("한 번만 굳음", "[ -f seen ] && { echo ok; exit 0; }; touch seen; sleep 60");
    assert.deepEqual([once.code, once.out.trim()], [0, "ok"]);
    const at = Date.now();
    const stuck = await sh("늘 굳음", "echo $$ > pid; sleep 61");
    assert.ok(stuck.late);
    assert.match(stuck.out, /2초 동안 끝나지 않아 껐다\(두 번\)/);
    assert.ok(Date.now() - at < 10_000);
    assert.equal(spawnSync("ps", ["-o", "pid=", "-g", r.read("pid").trim()], { encoding: "utf8" }).stdout.trim(), "", "자식까지 끈다");
  } finally {
    delete process.env.DEV_CYCLE_LIMIT;
  }
  const at = Date.now();
  const left = await run(r.root, "자식이 남음", "bash", ["-c", "sleep 20 & echo done"]);
  assert.equal(left.code, 0);
  assert.ok(Date.now() - at < 6000);
});

test("1판 명령은 무엇으로 바뀌었는지 알리고, 1판 훅은 세션을 막지 않는다", () => {
  const r = makeRepo();
  const old = r.cli("table", "B", "--write");
  assert.equal(old.status, 2);
  assert.match(old.stderr, /2판에서 없어졌다: 대조표는 없다/);
  for (const h of ["edit-guard", "shell-guard", "skill-log", "agent-stop"]) {
    const out = r.cli(h);
    assert.deepEqual([out.status, out.stdout.trim()], [0, "{}"], h);
  }
  assert.equal(r.cli("check", "--bogus").status, 2);
});
