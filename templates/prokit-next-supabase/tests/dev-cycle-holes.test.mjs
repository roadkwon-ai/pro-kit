// 확인하지 않은 것이 통과로 보이던 길. 독립 리뷰가 재현한 상황을 그대로 옮겼다(2027-01-02)
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { routesOf } from "../files/scripts/dev-cycle/app.mjs";
import { changesBetween, loadConfig, snapshot } from "../files/scripts/dev-cycle/core.mjs";
import { screenDir } from "../files/scripts/dev-cycle/measure.mjs";
import { stagedSecrets } from "../files/scripts/dev-cycle/secrets.mjs";
import { makeRepo, verdict } from "./helpers.mjs";

const api = "packages/api/src/routers/item.ts";
const view = "apps/web/src/components/card.tsx";
const page = "apps/web/src/app/items/page.tsx";
const STOP = { hook_event_name: "Stop", stop_hook_active: false };
const back = (eye, text = verdict("approve")) => ({ hook_event_name: "SubagentStop", agent_type: eye, last_assistant_message: text });
const begin = (eye) => ({ hook_event_name: "SubagentStart", agent_type: eye });
const record = (r) => r.read(`tasks/archive/${readdirSync(join(r.root, "tasks/archive")).at(-1)}`);
const script = (r, rel, text) => {
  r.write(rel, text);
  chmodSync(join(r.root, rel), 0o755);
};
const guard = (r) => {
  r.git("add", "-A");
  return r.cli("guard", "--staged");
};
// 늘 답하는 서버와, 측정값만 쓰는 가짜 러너가 있는 앱
let port = 20_000 + (process.pid % 20_000);
async function withApp({ overflow = false }, run) {
  const r = makeRepo({ config: { app: { url: `http://localhost:${++port}`, dev: "true" } } });
  r.write(".gitignore", ".prokit/\nnode_modules/\n");
  r.write("apps/web/package.json", "{}");
  r.git("add", "-A");
  r.git("commit", "-qm", "app");
  r.write("node_modules/@playwright/test/package.json", "{}");
  script(
    r,
    "node_modules/.bin/playwright",
    `#!/usr/bin/env node
const { mkdirSync, readFileSync, writeFileSync } = require("node:fs");
const out = readFileSync(process.argv[process.argv.indexOf("--config") + 1], "utf8").match(/outputFile: ("[^"]+")/)[1];
const dir = process.env.TRY_MEASURE + "/items";
mkdirSync(dir, { recursive: true });
writeFileSync(dir + "/guest-light.json", JSON.stringify({ seen: [{ who: "guest", width: 320, theme: "light", overflow: { over: ${overflow}, culprits: ["div.card"] }, contrast: { fail: [] }, touchTargets: { under24: [], unnamed: [] }, requests: { api: 0, repeated: [] } }], dead: [], errors: [] }));
writeFileSync(JSON.parse(out), JSON.stringify({ suites: [] }));
`,
  );
  const server = spawn(process.execPath, ["-e", `require("http").createServer((q, s) => s.end("ok")).listen(${port}, () => console.log("on"))`], { cwd: r.root });
  try {
    await new Promise((done) => server.stdout.once("data", done));
    run(r);
  } finally {
    server.kill();
  }
}

test("첫 확인 전에 끊고 다시 말하거나 맥락을 압축해도 그때까지 고친 코드가 기준에 묻히지 않는다", () => {
  for (const event of [{ hook_event_name: "UserPromptSubmit", prompt: "색은 파란색으로" }, { hook_event_name: "SessionStart", source: "compact" }]) {
    const r = makeRepo();
    r.write("mine.ts", "export const mine = 1;\n");
    r.say("결제 취소를 넣어줘");
    r.write(api, "export const a = await db.delete(x);\n");
    r.hook(event);
    const { stdout } = r.cli("check");
    assert.match(stdout, /바뀐 파일 1개/, "사용자가 먼저 고쳐 둔 파일은 넣지 않는다");
    assert.match(stdout, /prokit-reviewer를 부른다/);
    assert.match(r.read(".prokit/brief.md"), /> 결제 취소를 넣어줘/);
  }
  // 차례가 끝난 뒤에 사용자가 고친 것은 이 일에 넣지 않는다
  const r = makeRepo();
  r.say("설명해줘");
  assert.equal(r.hook(STOP).out, null);
  r.write(api, "export const mine = 1;\n");
  r.say("이어서 해줘");
  assert.match(r.cli("check").stdout, /바뀐 코드가 없다/);
});

test("check를 한 번도 돌리지 않아도 에이전트가 일하는 중이면 커밋을 막는다. 사용자가 고친 것은 막지 않는다", () => {
  const r = makeRepo();
  r.write("mine.ts", "export const mine = 1;\n");
  r.say("고쳐줘");
  r.git("add", "-A");
  assert.equal(r.cli("guard", "--staged").status, 0, "말하기 전에 고쳐 둔 것");
  r.write(api, "export const a = 1;\n");
  r.git("add", "-A");
  const held = r.cli("guard", "--staged");
  assert.match(held.stderr, new RegExp(`확인하지 않은 코드가 있다\\(${api}\\)`));
  r.cli("check");
  assert.equal(r.cli("guard", "--staged").status, 0);
  r.write("package.json", "{}\n");
  r.git("add", "-A");
  assert.equal(r.cli("guard", "--staged").status, 1, "통과한 뒤에 바꾼 설정과 의존성도 본다");
  // 사용자가 직접 고친 것이면 놓는다
  assert.match(r.cli("drop").stdout, /기록 없이 놓았다. 바뀐 코드 2개는 그대로 있다/);
  assert.equal(r.cli("guard", "--staged").status, 0);
  assert.match(r.cli("drop").stderr, /놓을 일이 없다/);
});

test("한 차례에 여러 번 커밋해도, 커밋한 뒤에 고친 코드를 본다", () => {
  const r = makeRepo();
  r.write("tools/mine.ts", "export const mine = 1;\n");
  r.say("README 고쳐 커밋하고, 취소 API와 환불 API도 넣어 커밋해줘");
  r.write("README.md", "고침\n");
  r.git("commit", "-qm", "docs", "README.md");
  assert.equal(guard(r).status, 0, "말하기 전에 사용자가 고쳐 둔 것은 커밋한 뒤에도 막지 않는다");
  r.git("commit", "-qm", "mine");
  r.write(api, "export const a = await db.delete(x);\n");
  assert.match(guard(r).stderr, /확인하지 않은 코드가 있다/);
  assert.equal(r.hook(STOP).out.decision, "block");
  r.cli("check");
  r.hook(back("prokit-reviewer"));
  r.cli("close", "--pending");
  assert.equal(guard(r).status, 0);
  r.git("commit", "-qm", "a");
  r.write(api, "export const a = await db.delete(y);\n");
  assert.equal(guard(r).status, 1);
  // 앞의 일을 닫고 이어서 하는 일의 요청도 이 말이다
  r.cli("check");
  assert.match(r.read(".prokit/brief.md"), /> README 고쳐 커밋하고/);
  // 되돌리기는 커밋 훅을 거치지 않는다
  r.cli("drop");
  r.git("checkout", "-q", "HEAD", "--", ".");
  r.say("마지막 커밋을 되돌려줘");
  r.git("revert", "--no-edit", "HEAD");
  assert.match(r.hook(STOP).out.reason, new RegExp(`바뀐 코드\\(${api}\\)가 아직 확인되지 않았다`));
});

test("끊긴 차례의 표시는 사람의 커밋을 막아도 drop으로 내려가고, 에이전트가 명령을 부르면 다시 올라간다", () => {
  const r = makeRepo();
  r.say("이것 좀 봐줘"); // Esc로 끊겨 Stop 훅이 오지 않았다
  r.write(api, "export const mine = 1;\n");
  assert.match(guard(r).stderr, /pnpm dev-cycle drop으로 놓는다/);
  assert.match(r.cli("drop").stdout, /바뀐 코드 1개는 그대로 있다/);
  r.write(api, "export const mine = 2;\n");
  assert.equal(guard(r).status, 0);
  r.say("이어서 환불도 넣어줘");
  assert.equal(guard(r).status, 0, "말하기 전에 사람이 고친 것");
  assert.equal(r.hook(STOP).out, null);
  // 다른 훅이 차례를 되돌려 에이전트가 이어서 일한다
  r.hook({ hook_event_name: "PreToolUse", tool_input: { command: "ls" } });
  r.write(api, "export const a = await db.delete(x);\n");
  assert.equal(guard(r).status, 1);
  // 훅이 없는 도구에서는 닫은 뒤에 표시가 남지 않는다
  const q = makeRepo();
  q.write(api, "export const a = 1;\n");
  q.cli("check");
  q.cli("close", "--pending", "--without", "시험");
  q.write("packages/api/src/mine.ts", "export const mine = 1;\n");
  assert.equal(guard(q).status, 0);
});

test("릴리스할 때 커밋하지 않는 메모는 넘기고, 커밋을 빠뜨린 소스는 잡는다", () => {
  const r = makeRepo();
  const base = r.git("rev-parse", "HEAD").trim();
  const since = () => r.cli("guard", "--since", base);
  r.write(api, "export const a = 1;\n");
  r.git("add", "-A");
  r.git("commit", "-qm", "a");
  r.write("notes.json", "{}\n");
  r.cli("check", "--all", "--no-app", "시험");
  assert.equal(since().status, 0);
  r.write("packages/api/src/left.ts", "export const left = 1;\n");
  r.cli("check", "--all", "--no-app", "시험");
  assert.match(since().stderr, /확인하지 않은 코드가 있다\(packages\/api\/src\/left\.ts\) → 커밋을 빠뜨린 파일이면 커밋하거나 지우고/);
});

test("저장소의 하위 폴더에 설치해도 그 폴더의 바뀐 줄을 알아본다", () => {
  const r = makeRepo();
  const web = join(r.root, "web");
  cpSync(join(r.root, ".dev-cycle.json"), join(web, ".dev-cycle.json"));
  r.git("add", "-A");
  r.git("commit", "-qm", "web");
  r.write(`web/${api}`, "export const a = await db.delete(x);\n");
  r.write(`web/${page}`, "export default function P() {\n  return <p>1</p>;\n}\n");
  r.write("other/b.ts", "export const b = 1;\n");
  const c = changesBetween(web, "HEAD", snapshot(web), loadConfig(web));
  assert.deepEqual(c.source.sort(), [page, api].sort());
  assert.deepEqual([...c.areas].sort(), ["server", "ui"]);
  assert.deepEqual(c.newScreens, [page]);
  assert.match(c.risk[0].at[0], new RegExp(`^${api}`));
  // 커밋에는 폴더 밖의 파일도 들어간다
  r.write("other/c.txt", `github_pat_${"A1".repeat(20)}\n`);
  r.git("add", "-A");
  assert.deepEqual(stagedSecrets(web), ["other/c.txt: GitHub 토큰"]);
});

test("사람의 커밋에서도 비밀값은 막는다", () => {
  const r = makeRepo();
  r.write("docs/a.md", `github_pat_${"A1".repeat(20)}\n`);
  r.write("docs/b.md", `vcp_${"A1".repeat(20)}\n`);
  r.write(".envrc", "export VERCEL_TOKEN=Abc123-local-token\n");
  r.write("docs/c.md", "Abc123-local-token\n");
  r.git("add", "docs");
  assert.match(r.cli("guard", "--staged").stderr, /비밀값이 있다\(docs\/a\.md: GitHub 토큰, docs\/b\.md: Vercel 토큰, docs\/c\.md: \.envrc의 VERCEL_TOKEN 값\)/);
  // 다른 변수를 가리키는 값과 코드로 이어 붙인 DB 주소는 비밀값이 아니다
  const ok = makeRepo();
  ok.write(".envrc", 'export GH_TOKEN="$MY_GH_TOKEN"\n');
  ok.write("docs/a.md", 'GH_TOKEN="$MY_GH_TOKEN" gh api user\n');
  ok.write("tools/url.ts", "export const url = `postgres://${user}:${encodeURIComponent(password)}@${host}/db`;\n");
  assert.equal(guard(ok).status, 0);
});

test("확인하는 동안 바뀐 코드는 통과로 찍지 않는다", () => {
  const r = makeRepo({ config: { commands: { test: `echo 'export const b = 2;' >> ${api}` } } });
  r.write(api, "export const a = 1;\n");
  const { status, stdout } = r.cli("check");
  assert.equal(status, 1);
  assert.match(stdout, new RegExp(`실패: 확인하는 동안 바뀐 코드\n${api}`));
  assert.equal(r.work().green, undefined);
});

test("돌리지 못한 마이그레이션 검사는 통과가 아니라 보지 못한 것으로 남는다", () => {
  const r = makeRepo({ config: { commands: { lint: "true", dbGenerate: "exit 1" } } });
  r.write("packages/db/src/migrations/0000_a.sql", "create\n");
  r.git("add", "-A");
  r.git("commit", "-qm", "db");
  r.write("packages/db/src/schema/item.ts", "export const t = 1;\n");
  const { stdout } = r.cli("check");
  assert.match(stdout, /통과: 린트 [\d.]+초\n참고: 마이그레이션이 스키마와 맞는지 보지 못했다/);
  assert.match(r.read(".prokit/brief.md"), /기계가 통과시킨 것: 린트\. .*\n기계가 보지 못한 것: 마이그레이션\n/);
  r.cli("close", "--pending", "--without", "시험");
  assert.match(record(r), /- 기계: 린트\n- 보지 못함: 마이그레이션\n/);
});

test("돌릴 확인이 하나도 없거나 볼 화면을 모르면 통과하지 않는다", () => {
  const none = makeRepo({ config: { commands: {} } });
  none.write(api, "export const a = 1;\n");
  const r = none.cli("check");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /돌릴 확인이 하나도 없다/);
  const ui = makeRepo();
  ui.write(view, "export const A = () => <p>1</p>;\n");
  const asked = ui.cli("check");
  assert.equal(asked.status, 1);
  assert.match(asked.stdout, new RegExp(`볼 주소를 모른다\\(${view}\\)[^]*--url /경로`));
  assert.equal(guard(ui).status, 1, "훅이 없는 도구에서도 일은 열려 있다");
});

test("시작한 눈이 있으면 그 부름을 버리지 않는다. 그 뒤에 고친 줄은 다시 보인다", () => {
  const r = makeRepo();
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  r.hook(begin("prokit-reviewer"));
  r.write(api, "export const a = await db.delete(x);\n");
  assert.match(r.cli("check").stdout, /prokit-reviewer의 결과가 아직 없다/);
  r.hook(back("prokit-reviewer"));
  // 판정이 check보다 늦게 와도, 그 눈이 보지 못한 줄이 남아 있으면 닫히지 않는다
  assert.match(r.cli("status").stdout, /본 뒤에 고친 줄을 아직 다시 보이지 않았다/);
  assert.equal(r.hook(STOP).out.decision, "block");
  assert.match(r.cli("close", "--pending").stderr, /다시 보이지 않았다/);
  assert.match(r.cli("check").stdout, /recheck\.md의 고친 줄만 다시 보인다/);
  r.hook(back("prokit-reviewer"));
  assert.equal(r.cli("close", "--pending").status, 0);
});

test("판정은 부른 눈에게서만 받는다. 명령으로 남긴 판정은 기록에 그렇게 적는다", () => {
  const r = makeRepo();
  const byHand = (env = {}) => spawnSync(process.execPath, ["scripts/dev-cycle.mjs", "verdict", "prokit-reviewer"], { cwd: r.root, input: verdict("approve"), encoding: "utf8", env: { ...process.env, CLAUDECODE: "", CLAUDE_PROJECT_DIR: "", ...env } });
  assert.match(byHand().stdout, /부른 눈이 없다/);
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  const made = byHand({ CLAUDECODE: "1" });
  assert.equal(made.status, 1);
  assert.match(made.stdout, /시작된 기록이 없다/);
  assert.equal(byHand().status, 0);
  r.cli("close", "--pending");
  assert.match(record(r), /- prokit-reviewer: approve, 지적 0개\(훅이 아니라 명령으로 남긴 판정\)/);
});

test("두 눈이 함께 끝나거나 확인이 도는 동안 끝나도 판정이 사라지지 않는다", async () => {
  const r = makeRepo({ config: { commands: { lint: "[ ! -f slow ] || sleep 1" } } });
  const send = (input) =>
    new Promise((done) => {
      const p = spawn(process.execPath, [join(r.root, "scripts/dev-cycle.mjs"), "hook"], { cwd: r.root, env: { ...process.env, CLAUDE_PROJECT_DIR: r.root } });
      p.on("close", done);
      p.stdin.end(JSON.stringify(input));
    });
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  const open = r.work();
  open.cycle.asks[0].eyes = ["prokit-reviewer", "prokit-tester"];
  r.write(".prokit/work.json", JSON.stringify(open));
  r.write("slow");
  const running = spawn(process.execPath, ["scripts/dev-cycle.mjs", "check"], { cwd: r.root });
  await Promise.all([new Promise((done) => running.on("close", done)), send(back("prokit-reviewer")), send(back("prokit-tester", verdict("pass")))]);
  assert.deepEqual(r.work().cycle.asks[0].verdicts.map((v) => v.eye).sort(), ["prokit-reviewer", "prokit-tester"]);
});

test("앱을 띄우지 못해 부르지 않은 눈은 기록에 남고, 띄울 수 있게 되면 부른다", () => {
  const r = makeRepo();
  r.write(view, "const save = useMutation(x);\n");
  r.cli("check", "--no-app", "컨테이너가 없다");
  r.hook(back("prokit-reviewer"));
  r.cli("close", "--pending");
  assert.match(record(r), /- 부르지 않은 눈: prokit-tester\(앱을 띄우지 않음: 컨테이너가 없다\)/);
  assert.match(record(r), /- 보지 못함: 앱\(컨테이너가 없다\)/);
});

test("디자이너에게는 자동 검사가 찾은 것을 알리지 않고, 기록에는 남긴다", () =>
  withApp({ overflow: true }, (r) => {
    r.write(page, "export default function P() {\n  return <p>1</p>;\n}\n");
    const first = r.cli("check");
    assert.match(first.stdout, /고칠 것: 가로 넘침 \[guest 320px div\.card\]/);
    assert.equal(first.status, 1, "처음 보는 지적은 고칠지 정하게 한다");
    assert.match(r.cli("check").stdout, /다음: prokit-designer를 부른다/);
    const brief = r.read(".prokit/brief.md");
    assert.match(brief, /화면 \/items/);
    assert.doesNotMatch(brief, /넘침|measure/);
    r.hook(back("prokit-designer", verdict("pass")));
    r.cli("close", "--pending");
    assert.match(record(r), /- 화면에 남은 것: \/items 가로 넘침/);
  }));

test("앱 없이 미룬 눈만 부르고 끝내지 않는다. 그사이 더한 위험한 코드는 reviewer도 본다", () =>
  withApp({}, (r) => {
    r.write(page, "export default function P() {\n  return <p>1</p>;\n}\n");
    assert.match(r.cli("check", "--no-app", "컨테이너가 없다").stdout, /prokit-designer는 부르지 않는다/);
    r.write("apps/web/src/app/items/actions.ts", "export const a = await db.delete(x);\n");
    assert.match(r.cli("check").stdout, /다음: prokit-designer, prokit-reviewer, prokit-tester를 한 메시지에서 함께 부른다/);
  }));

test("미룬 눈만 부른 뒤에 사용자가 말해도, reviewer가 보지 않은 줄을 잊지 않는다", () =>
  withApp({}, (r) => {
    r.say("저장 버튼을 넣어줘");
    r.write(view, "const save = useMutation(x);\n");
    r.cli("check", "--no-app", "컨테이너가 없다");
    r.hook(back("prokit-reviewer"));
    r.write("apps/web/src/app/items/actions.ts", "export const a = await db.delete(x);\n");
    assert.match(r.cli("check", "--url", "/items").stdout, /다음: prokit-tester를 부른다/);
    r.hook(back("prokit-tester", verdict("pass")));
    r.say("어떻게 돼가?");
    assert.match(r.cli("check", "--url", "/items").stdout, /다음: prokit-reviewer/);
  }));

test("미룬 눈을 다시 부르기 전에 더 고쳐도 그 눈을 잊지 않는다", () =>
  withApp({}, (r) => {
    r.write(view, "const save = useMutation(x);\n");
    r.cli("check", "--no-app", "컨테이너가 없다");
    r.hook(back("prokit-reviewer"));
    assert.match(r.cli("check", "--url", "/items").stdout, /다음: prokit-tester를 부른다/);
    r.write(view, "const save = useMutation(y);\n");
    assert.match(r.cli("check", "--url", "/items").stdout, /다음: prokit-tester를 부른다/);
    r.hook(back("prokit-tester", verdict("pass")));
    // 미뤘다 부른 것은 바퀴로 세지 않아, 본 뒤에 고친 줄을 아직 보일 수 있다
    assert.match(r.cli("check", "--url", "/items").stdout, /같은 prokit-reviewer를 이어서 불러 \.prokit\/recheck\.md의 고친 줄만 다시 보인다/);
  }));

test("줄 파일이 없으면 포맷 도구를 부르지 않는다(경로 없이 부르면 프로젝트 전체를 고친다)", () => {
  const r = makeRepo();
  r.write(".gitignore", ".prokit/\nnode_modules/\n");
  script(r, "node_modules/.bin/biome", '#!/bin/sh\necho "$@" >> .prokit/biome.log\n');
  r.write("packages/db/src/migrations/0001_a.sql", "alter\n");
  r.cli("check");
  assert.ok(!existsSync(join(r.root, ".prokit/biome.log")));
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  assert.match(r.read(".prokit/biome.log"), new RegExp(`^check --write --no-errors-on-unmatched ${api}\n$`));
});

test("사용자가 말에 붙여 넣은 비밀값은 커밋되는 기록과 파일 이름에 남지 않는다", () => {
  const r = makeRepo();
  const token = `vcp_${"Zz9".repeat(10)}`;
  r.say(`Vercel 토큰은 ${token} 이야`);
  r.write("apps/web/src/a.ts", "export const a = 1;\n");
  r.cli("check", "--no-app", "시험");
  assert.match(r.cli("close", "--pending").stdout, /Vercel-토큰은-비밀값-이야\.md/);
  assert.match(record(r), /> Vercel 토큰은 \[비밀값\] 이야/);
  assert.ok(!record(r).includes(token));
});

test("확인은 그 일을 닫은 뒤에 한 말로만 받고, 빈 말과 loop가 띄운 세션의 말은 받지 않는다", () => {
  const r = makeRepo();
  r.say("이어서 해줘");
  r.write("apps/web/src/a.ts", "export const a = 1;\n");
  r.cli("check", "--no-app", "시험");
  assert.match(r.cli("close", " ").stderr, /사용자가 확인한 말을 그대로 준다/);
  r.cli("close", "--pending");
  const name = readdirSync(join(r.root, "tasks/archive"))[0].slice(0, -3);
  assert.match(r.cli("confirm", name, "이어서 해줘").stderr, /아직 답하지 않았다/);
  r.say("확인");
  assert.equal(r.cli("confirm", name, "확인").status, 0);
  // 같은 말을 이어 해도 새로 들은 말이다
  r.write("apps/web/src/a.ts", "export const a = 2;\n");
  r.cli("check", "--no-app", "시험");
  r.say("확인");
  const env = { ...process.env, DEV_CYCLE_LOOP: "1" };
  assert.match(spawnSync(process.execPath, ["scripts/dev-cycle.mjs", "close", "확인"], { cwd: r.root, encoding: "utf8", env }).stderr, /답할 사용자가 없다/);
  assert.equal(r.cli("close", "확인").status, 0);
  // 루프의 지시문은 사용자의 말이 아니다
  r.say("[harness] 다음 Task 하나만 끝내줘");
  assert.doesNotMatch(r.read(".prokit/prompts.jsonl"), /harness/);
});

test("판정 낱말: 로그인 확인과 소유자 조건을 지우거나 캐시를 바꾼 줄도 위험한 줄이다", () => {
  const r = makeRepo();
  const config = loadConfig(r.root);
  const risks = (text, file = view) => {
    r.write(file, "export const a = 1;\n");
    const from = snapshot(r.root);
    r.write(file, `export const a = 1;\n${text}\n`);
    return changesBetween(r.root, from, snapshot(r.root), config);
  };
  for (const [text, surface] of [
    ['if (!session) redirect("/login");', "인증·권한"],
    ["await authClient.signOut();", "인증·권한"],
    ["const { data } = authClient.useSession();", "인증·권한"],
    ["  .where(eq(note.ownerId, userId))", "DB"],
    ['"use cache";', "화면 캐시"],
    ["export const revalidate = 60;", "화면 캐시"],
  ])
    assert.deepEqual(risks(text).risk.map((x) => x.surface), [surface], text);
  assert.equal(risks('const button = cva("inline-flex gap-2", {\n  size: { sm: "text-sm px-2" },\n});').look, 2, "cva의 클래스도 모양이다");
});

test("새 화면: 동적 경로의 새 쪽은 세고, 자리만 옮긴 쪽은 세지 않는다", () => {
  const r = makeRepo();
  const config = loadConfig(r.root);
  const from = snapshot(r.root);
  const text = `export default function P() {\n  return (\n    <main>\n${"      <p>글</p>\n".repeat(30)}    </main>\n  );\n}\n`;
  const at = "apps/web/src/app/notes/[id]/page.tsx";
  r.write(at, "export default function P() {\n  return <p>1</p>;\n}\n");
  assert.deepEqual(changesBetween(r.root, from, snapshot(r.root), config).newScreens, [at]);
  r.write("apps/web/src/app/a/page.tsx", text);
  r.git("add", "-A");
  r.git("commit", "-qm", "a");
  const before = snapshot(r.root);
  r.git("mv", "apps/web/src/app/a", "apps/web/src/app/b");
  assert.deepEqual(changesBetween(r.root, before, snapshot(r.root), config).newScreens, []);
});

test("볼 화면을 짐작할 때 route.ts는 열지 않고, 한글 주소의 사진은 겹치지 않는다", () => {
  const app = { dir: "apps/web" };
  assert.deepEqual(routesOf(app, ["apps/web/src/app/cron/purge/route.ts", "apps/web/src/app/(app)/items/page.tsx", "apps/web/src/app/layout.tsx"]), ["/items", "/"]);
  assert.deepEqual(["/", "/모임", "/모임/신청", "/a/b?q=1"].map(screenDir), ["home", "모임", "모임-신청", "a-b-q-1"]);
});

test("기준으로 삼은 모습이 git에서 치워졌거나 담을 수 없는 안쪽 저장소가 있어도 돈다", () => {
  const r = makeRepo();
  r.write(api, "export const a = 1;\n");
  r.cli("check");
  r.cli("check", "--all");
  r.write(api, "export const a = 2;\n");
  r.git("add", "-A");
  r.git("commit", "-qm", "a");
  r.git("prune", "--expire=now");
  r.write(api, "export const a = 3;\n");
  assert.match(r.cli("status").stdout, /진행 중/);
  assert.match(r.cli("check").stdout, /바뀐 파일 1개/);
  const base = r.git("rev-parse", "HEAD").trim();
  assert.equal(r.cli("guard", "--since", base).status, 0);
  spawnSync("git", ["init", "-q", join(r.root, "inner")]);
  writeFileSync(join(r.root, "inner/a.ts"), "x\n");
  r.write(api, "export const a = 4;\n");
  assert.match(r.cli("check").stdout, /바뀐 파일 1개/);
});

test("질문만 한 다른 창이 먼저 끝나도 고친 창은 그대로 끝나지 않는다. 읽을 수 없는 입력은 막지 않는다", () => {
  const r = makeRepo();
  r.say("고쳐줘");
  r.write(api, "export const a = 1;\n");
  assert.equal(r.hook({ ...STOP, session_id: "a" }).out.decision, "block");
  assert.equal(r.hook({ ...STOP, session_id: "a" }).out, null);
  assert.equal(r.hook({ ...STOP, session_id: "b" }).out.decision, "block");
  assert.equal(r.hook("null").code, 0);
});
