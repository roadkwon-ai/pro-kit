// 바뀐 코드를 읽는 법: 영역, 줄 수, 모양, 위험한 줄, 시작 전 모습
import assert from "node:assert/strict";
import { readFileSync, rmSync, symlinkSync, utimesSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { addPrompt, changesBetween, endTurn, legacyAreas, loadConfig, markBefore, openWork, prompts, requestsOf, scenariosFor, snapshot } from "../files/scripts/dev-cycle/core.mjs";
import { makeRepo, TEMPLATE_FILES } from "./helpers.mjs";

const list = "apps/web/src/components/(app)/[id]/saved-list.tsx";
const api = "packages/api/src/routers/item.ts";
function setup() {
  const repo = makeRepo();
  const config = loadConfig(repo.root);
  const base = snapshot(repo.root);
  const now = (from = base) => changesBetween(repo.root, from, snapshot(repo.root), config);
  return { ...repo, config, base, now, risks: (from) => now(from).risk.map((r) => r.surface) };
}

test("영역과 줄 수: 경로로 가르고, 문서·테스트·하네스·생성물은 코드로 세지 않는다", () => {
  const r = setup();
  r.write("docs/a.md", "글\n");
  assert.deepEqual(r.now().files, []);
  r.write("e2e/a.flow.mjs", "x();\n");
  r.write("packages/api/src/a.test.ts", "x();\n");
  r.write("packages/db/src/migrations/meta/0000_snapshot.json", "{}\n");
  r.write("scripts/dev-cycle/core.mjs", "x();\n");
  r.write("scripts/resource-guard.mjs", "db.delete(x);\n"); // 1판을 올리면 지워지는 파일이다
  assert.deepEqual(r.now().source, []);
  assert.equal(r.now().files.length, 5, "확인은 다시 해야 한다");
  r.write(list, 'import a from "a";\n\n// 주석\nexport const A = () => <p className="x">a</p>;\n}\n');
  r.write(api, "export const a = 1;\n");
  r.write("packages/db/src/schema/item.ts", "export const t = 1;\n");
  const c = r.now();
  assert.deepEqual([...c.areas].sort(), ["db", "server", "ui"]);
  assert.equal(c.lines, 3, "빈 줄, 주석, 불러오기, 괄호만 있는 줄은 세지 않는다");
  assert.equal(c.look, 1);
  // 제네릭은 모양이 아니다
  r.write(list, "const q = useState<string>(a);\n");
  assert.equal(r.now().look, 0);
});

test("새 화면: 더한 page 파일을 센다. 주소가 /tests인 화면도 제품 코드다", () => {
  const r = setup();
  const page = "apps/web/src/app/(app)/tests/page.tsx";
  r.write(page, "export default function Page() {}\n");
  assert.deepEqual(r.now().newScreens, [page]);
  assert.deepEqual(r.now().source, [page]);
  const after = snapshot(r.root);
  r.write(page, "export default function Page() { return 1; }\n");
  assert.deepEqual(r.now(after).newScreens, []);
});

test("새 화면: 넘기기만 하던 쪽을 화면으로 바꾸거나 반 넘게 다시 그리면 새 화면이다. 조금 고친 쪽과 넘기기만 하는 새 쪽은 아니다", () => {
  const r = setup();
  const page = "apps/web/src/app/page.tsx";
  const draw = (...lines) => `export default function Home() {\n  return (\n    <main>\n${lines.map((l) => `      <p>${l}</p>\n`).join("")}    </main>\n  );\n}\n`;
  const many = (word) => Array.from({ length: 24 }, (_, i) => `${word} ${i}`);
  r.write(page, 'import { redirect } from "next/navigation";\n\nexport default function Home() {\n  redirect("/events");\n}\n');
  assert.deepEqual(r.now().newScreens, [], "넘기기만 하는 쪽은 화면이 아니다");
  const stub = snapshot(r.root);
  r.write(page, draw(...many("소개")));
  assert.deepEqual(r.now(stub).newScreens, [page]);
  const first = snapshot(r.root);
  r.write(page, draw("새 줄", ...many("소개")));
  assert.deepEqual(r.now(first).newScreens, []);
  r.write(page, draw(...many("다른 글")));
  assert.deepEqual(r.now(first).newScreens, [page]);
  // 얇은 쪽에서 몇 줄을 바꾼 것은 새 화면이 아니다
  r.write(page, draw("가", "나"));
  const thin = snapshot(r.root);
  r.write(page, draw("다", "라"));
  assert.deepEqual(r.now(thin).newScreens, []);
  rmSync(join(r.root, page));
  assert.deepEqual(r.now(thin).newScreens, [], "지운 쪽");
});

test("위험한 줄: 바뀐 줄과 지운 줄에서 찾고, 표면마다 볼 시나리오 문장이 문서에 있다", () => {
  const r = setup();
  r.write(list, 'const save = useMutation(orpc.item.save.mutationOptions());\nlocalStorage.setItem("draft", text);\n');
  r.write(api, "const rows = await context.db\n  .select().from(item);\nif (row.expiresAt < new Date()) return;\nexport const mine = protectedProcedure;\n");
  r.write("packages/api/src/pay.ts", 'await fetch("https://pay.example/charge", { signal: AbortSignal.timeout(1000) });\n');
  r.write("packages/db/src/schema/item.ts", "export const t = 1;\n");
  const all = ["인증·권한", "외부 호출", "DB", "화면 캐시", "저장·파일", "시간·만료", "재시도·반복", "DB 구조"];
  assert.deepEqual(r.risks(), all);
  assert.deepEqual(r.now().risk.find((x) => x.surface === "화면 캐시").at, [`${list}:1`]);
  const said = scenariosFor(TEMPLATE_FILES, [...all, "계산·해석"].map((surface) => ({ surface })));
  assert.equal(said.length, all.length + 1, "러너가 찾는 표면마다 시나리오가 있다");
  const after = snapshot(r.root);
  r.write(list, 'localStorage.setItem("draft", text);\n');
  assert.deepEqual(r.risks(after), ["화면 캐시"], "지운 useMutation 줄");
});

test("위험한 줄: 주석·불러오기·화면 글자·설정은 세지 않고, 계산은 한 모듈에 모일 때만 센다", () => {
  const r = setup();
  r.write(list, 'import { useMutation } from "@tanstack/react-query";\n// useMutation(…)을 여기서 부른다\nexport const a = <p>Resend email. Expires soon. Please retry.</p>;\nconst n = Number(value) + Math.round(x);\n');
  r.write("scripts/dev-cycle/a.mjs", "fetch(url);\n");
  assert.deepEqual(r.risks(), []);
  const calc = "Number(a);\nMath.round(b);\nparseInt(c, 10);\nd.toFixed(2);\n";
  r.write("apps/web/src/lib/reading.ts", calc);
  assert.deepEqual(r.risks(), [], "네 줄");
  r.write("apps/web/src/lib/reading.ts", `${calc}e.normalize();\n`);
  assert.deepEqual(r.risks(), ["계산·해석"]);
});

test("위험한 줄: 머리처럼 생긴 지운 줄, 깨진 링크, 이름만 바꾼 파일에 속지 않는다", () => {
  const r = setup();
  const sql = "packages/api/src/sql.ts";
  r.write(sql, "const q = `\n-- a/comment\n`;\nconst n = 1;\n");
  symlinkSync("nowhere", join(r.root, "apps.ts"));
  const before = snapshot(r.root);
  r.write(sql, "const q = `\n`;\nconst rows = await db.select();\n");
  assert.deepEqual(r.now(before).risk, [{ surface: "DB", at: [`${sql}:3`] }]);
  r.git("add", "-A");
  r.git("commit", "-qm", "query");
  const moved = snapshot(r.root);
  r.git("mv", sql, "packages/api/src/query.ts");
  assert.deepEqual(r.now(moved).risk, []);
});

test("작업 트리를 남길 때 사용자의 인덱스를 건드리지 않는다. 스테이징한 것, 한글 경로, 커밋이 없는 저장소도 본다", () => {
  const r = setup();
  r.write("apps/web/src/가나.ts", "export const a = 1;\n");
  r.write("staged.ts");
  r.git("add", "staged.ts");
  assert.deepEqual(r.now().files, ["apps/web/src/가나.ts", "staged.ts"]);
  assert.match(r.git("status", "--porcelain"), /^A {2}staged\.ts$/m);
  assert.match(r.git("status", "--porcelain"), /^\?\? /m);
  const fresh = makeRepo({ commit: false });
  const work = openWork(fresh.root);
  assert.equal(work.base, null);
  assert.ok(changesBetween(fresh.root, work.from, snapshot(fresh.root), loadConfig(fresh.root)).files.includes(".dev-cycle.json"));
});

test("커밋한 바로 그 초에 같은 길이로 고친 것도 놓치지 않는다", () => {
  const r = setup();
  r.git("config", "core.trustctime", "false");
  const at = new Date(Date.now() - 10_000);
  const write = (text) => {
    r.write(api, text);
    utimesSync(join(r.root, api), at, at);
  };
  write("export const a = 1;\n");
  r.git("add", "-A");
  r.git("commit", "-qm", "a");
  utimesSync(join(r.root, ".git/index"), at, at);
  const before = r.git("rev-parse", "HEAD").trim();
  write("export const a = 2;\n");
  assert.deepEqual(r.now(before).source, [api]);
});

test("일의 시작: 사용자가 말하기 전 모습이 기준이다. 그 뒤 커밋한 파일은 커밋의 것을 보고, 기록이 없으면 HEAD다", () => {
  const r = setup();
  r.write(api, "export const mine = 1;\n");
  addPrompt(r.root, "버튼을 고쳐줘");
  markBefore(r.root);
  r.write(list, "export const b = 1;\n");
  const work = openWork(r.root);
  assert.deepEqual(r.now(work.from).source, [list], "사용자가 먼저 고쳐 둔 파일은 이 일에 넣지 않는다");
  assert.deepEqual(requestsOf(r.root, work), ["버튼을 고쳐줘"]);
  r.git("add", "-A");
  r.git("commit", "-qm", "x");
  assert.equal(r.now(openWork(r.root).from).files.length, 0);
  // 먼저 고쳐 두고 커밋하지 않은 파일은, 다른 것을 커밋한 뒤에도 이 일의 것이 아니다
  endTurn(r.root);
  r.write("tools/내 것.ts", "export const mine = 1;\n");
  markBefore(r.root);
  r.write(list, "export const b = 2;\n");
  r.write("tools/새 것.ts", "export const c = 1;\n");
  r.git("rm", "-q", api);
  r.git("add", list, "tools/새 것.ts");
  r.git("commit", "-qm", "y");
  assert.deepEqual(r.now(openWork(r.root).from).files, []);
  r.write(list, "export const b = 3;\n");
  assert.deepEqual(r.now(openWork(r.root).from).files, [list]);
});

test("loop가 띄운 세션의 요청에는 앞 대화의 말이 섞이지 않는다", async () => {
  const { root } = makeRepo();
  addPrompt(root, "결제는 이번에 빼자. 루프 돌릴게");
  await new Promise((done) => setTimeout(done, 5));
  process.env.DEV_CYCLE_LOOP = "1";
  try {
    markBefore(root);
    assert.deepEqual(requestsOf(root, openWork(root, { task: "T1", request: "T1: 목록" })), ["T1: 목록"]);
  } finally {
    delete process.env.DEV_CYCLE_LOOP;
  }
});

test("사용자의 말: 하위 에이전트 보고와 알림은 남기지 않고, 같은 말을 되풀이해 싣는 도구에서는 한 번만 남긴다", () => {
  const { root } = makeRepo();
  for (const s of ["<task-notification>끝</task-notification>", "[SYSTEM NOTIFICATION] x", "", undefined]) assert.equal(addPrompt(root, s), false);
  assert.equal(addPrompt(root, " 좋아 "), true);
  assert.equal(addPrompt(root, "좋아", { again: true }), false);
  assert.deepEqual(prompts(root).map((p) => p.text), ["좋아"]);
});

test("설정: 1판의 경로 규칙을 영역으로 읽고, 잘못된 정규식은 이름과 함께 알린다", () => {
  assert.deepEqual(legacyAreas({ rules: [{ match: "^db/", case: "E" }, { match: "^api/", case: "D" }, { match: "^srv/", case: "D" }, { match: "^x/", case: "H" }], authPaths: "^auth/" }), { db: "^db/", server: "^api/|^srv/", auth: "^auth/" });
  assert.deepEqual(legacyAreas({}), {});
  const { root } = makeRepo({ config: { areas: { ui: "(" } } });
  assert.throws(() => loadConfig(root), /areas\.ui 정규식 오류/);
  const old = makeRepo({ config: { rules: [{ match: "^web/", case: "B" }] } });
  assert.ok(loadConfig(old.root).re.ui.test("web/a.tsx"));
  assert.ok(readFileSync(join(TEMPLATE_FILES, ".dev-cycle.json"), "utf8").length < 1500, "기본값은 러너에 있고 설정에는 다른 것만 적는다");
});
