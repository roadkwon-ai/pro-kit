// 비밀값 검사(pnpm dev-cycle secrets). check는 바뀐 줄을 같은 함수로 본다
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { makeRepo, TEMPLATE_FILES } from "./helpers.mjs";

test("스테이징한 변경의 .env 값과 흔한 키 꼴을 잡되 값은 출력하지 않는다", () => {
  const r = makeRepo();
  const secret = "s3cr3t-Value-For-Auth-0123456789abcdef";
  r.write("apps/web/.env", `NODE_ENV=development\nBETTER_AUTH_SECRET="${secret}"\nDATABASE_URL=postgresql://postgres:password@localhost:5432/app\n`);
  r.write("docs/ok.md", "로컬 주소 postgresql://postgres:password@localhost:5432/app 와 development\n");
  r.git("add", "docs/ok.md");
  const ok = r.cli("secrets");
  assert.deepEqual([ok.status, ok.stdout.trim()], [0, "스테이징한 변경에 비밀값이 없다"]);

  r.write("docs/leak.md", `증거: ${secret}\n`);
  r.write("notes/token.txt", `ghp_${"a".repeat(36)}\n`);
  r.write("notes/unstaged.txt", `${secret}\n`);
  r.git("add", "docs/leak.md", "notes/token.txt");
  const hit = r.cli("secrets");
  assert.equal(hit.status, 1);
  assert.match(hit.stderr, /^비밀값: docs\/leak\.md: apps\/web\/\.env의 BETTER_AUTH_SECRET 값$/m);
  assert.match(hit.stderr, /^비밀값: notes\/token\.txt: GitHub 토큰$/m);
  assert.doesNotMatch(hit.stderr, /unstaged/);
  assert.ok(!(hit.stdout + hit.stderr).includes(secret));
});

test(".env 읽기와 diff 읽기의 모서리: 빈 값, 주석, 백틱, .env.*, 자리표시자, ++로 시작하는 줄, 한글 경로, -diff 속성, 사용자 git 설정, 하위 폴더", () => {
  const r = makeRepo();
  r.git("config", "diff.mnemonicPrefix", "true");
  const v = { token: "Tk-After-Empty-0123456789", quoted: "Qw3rty-Quoted-987654", bare: "Zx9-Bare-Value-55", pooled: "Unp00led-Pass-13579", tick: "Bq7-Backtick-Val-42", dev: "Dv3-Dev-Local-Secret-77" };
  const example = "Ex4mple-Should-Skip-1";
  r.write(".gitignore", ".env\n.env.local\n.env.*.local\n");
  r.write("apps/web/.env", `EMPTY_VALUE=\nAPI_TOKEN=${v.token}\r\nSTRIPE_KEY="${v.quoted}" # 테스트 키\nOTHER_SECRET=${v.bare} # 메모\nDEMO_SECRET=changeme-please\nTICK_TOKEN=\`${v.tick}\`\n`);
  r.write(".env.local", `DATABASE_URL_UNPOOLED=${v.pooled}\n`);
  r.write("apps/web/.env.development.local", `DEV_SECRET=${v.dev}\n`);
  r.write("apps/web/.env.example", `EXAMPLE_KEY=${example}\n`);
  r.write("docs/placeholder.md", `changeme-please\n${example}\n`);
  r.git("add", "docs/placeholder.md");
  assert.equal(r.cli("secrets").status, 0);

  r.write("notes/with space.txt", `${v.token}\n`);
  r.write("notes/pp.txt", `++ ${v.quoted}\n`);
  r.write("notes/more.txt", `${v.bare}\n`);
  r.write("notes/메모.txt", `${v.pooled}\n`);
  r.write("notes/tick.txt", `${v.tick}\n`);
  r.write(".gitattributes", "notes/attr.txt -diff\n");
  r.write("notes/attr.txt", `${v.dev}\n`);
  r.git("add", "notes", ".gitattributes");
  const hit = spawnSync(process.execPath, [join(r.root, "scripts/dev-cycle.mjs"), "secrets"], { cwd: join(r.root, "apps/web"), encoding: "utf8" });
  assert.equal(hit.status, 1);
  assert.deepEqual(hit.stderr.trim().split("\n").sort(), [
    "비밀값: notes/attr.txt: apps/web/.env.development.local의 DEV_SECRET 값",
    "비밀값: notes/more.txt: apps/web/.env의 OTHER_SECRET 값",
    "비밀값: notes/pp.txt: apps/web/.env의 STRIPE_KEY 값",
    "비밀값: notes/tick.txt: apps/web/.env의 TICK_TOKEN 값",
    "비밀값: notes/with space.txt: apps/web/.env의 API_TOKEN 값",
    "비밀값: notes/메모.txt: .env.local의 DATABASE_URL_UNPOOLED 값",
  ]);
});

test("문법 강조 번들의 식별자는 키로 보지 않고, 같은 줄의 실제 키는 잡는다", () => {
  const word = "erilog-sk-prompt-state-selector";
  const key = `sk-${"A".repeat(24)}`;
  for (const [content, status] of [[`|${word}|`, 0], [`|${word}| prefix-${key}`, 1], [`|${word}-extra|`, 1]]) {
    const r = makeRepo();
    r.write("bundle.js", content);
    r.git("add", "bundle.js");
    assert.equal(r.cli("secrets").status, status, content);
  }
});

test("돌리지 못하면 exit 2다(1은 비밀값을 찾았을 때)", () => {
  const root = mkdtempSync(join(tmpdir(), "dc-nogit-"));
  cpSync(join(TEMPLATE_FILES, "scripts"), join(root, "scripts"), { recursive: true });
  const r = spawnSync(process.execPath, [join(root, "scripts/dev-cycle.mjs"), "secrets"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 2, r.stderr);
});
