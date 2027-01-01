import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parseAgent, sync, toAntigravity, toToml } from "../files/scripts/sync-agents.mjs";
import { TEMPLATE_FILES } from "./helpers.mjs";

function project() {
  const root = mkdtempSync(join(tmpdir(), "sa-"));
  mkdirSync(join(root, ".claude"), { recursive: true });
  cpSync(join(TEMPLATE_FILES, ".claude/agents"), join(root, ".claude/agents"), { recursive: true });
  return root;
}
const tomlOk = (file) =>
  spawnSync("python3", ["-c", "import sys,tomllib; tomllib.load(open(sys.argv[1],'rb'))", file]).status === 0;

const AGENTS = ["prokit-analyzer", "prokit-designer", "prokit-reviewer", "prokit-tester"];

test("템플릿 에이전트 넷을 유효한 TOML(Codex)과 md(Antigravity)로 생성한다. 시나리오를 쓰는 tester만 파일을 쓴다", () => {
  const root = project();
  const { diffs } = sync(root);
  assert.deepEqual(readdirSync(join(root, ".claude/agents")).sort(), AGENTS.map((a) => `${a}.md`));
  assert.equal(diffs.length, AGENTS.length * 2);
  for (const name of AGENTS) {
    const f = join(root, ".codex/agents", `${name}.toml`);
    assert.ok(tomlOk(f), `${name} TOML 파싱`);
    assert.match(readFileSync(f, "utf8"), name === "prokit-tester" ? /sandbox_mode = "workspace-write"/ : /sandbox_mode = "read-only"/, name);
    // Antigravity(.agents/agents): 쓰기 도구가 없는 에이전트는 읽기·검색·명령 도구만 적는다(빼면 도구가 없다)
    const agy = readFileSync(join(root, `.agents/agents/${name}.md`), "utf8");
    assert.equal(parseAgent(agy).meta.name, name);
    assert.match(agy, /^mainAgent: false$/m);
    assert.match(agy, name === "prokit-tester" ? /^tools:\n {2}- view_file\n {2}- grep_search\n {2}- run_command\n {2}- read_file\n {2}- write_file\n {2}- edit_file$/m : /^tools:\n {2}- view_file\n {2}- grep_search\n {2}- run_command\n---$/m);
    assert.ok(agy.includes(parseAgent(readFileSync(join(root, `.claude/agents/${name}.md`), "utf8")).body));
  }
  assert.deepEqual(sync(root, { check: true }), { diffs: [], notes: [] });
});

test("--check: 정본 수정·누락·고아를 잡고 파일은 바꾸지 않는다", () => {
  const root = project();
  sync(root);
  const md = join(root, ".claude/agents/prokit-reviewer.md");
  writeFileSync(md, readFileSync(md, "utf8").replace("쓰지 않은 리뷰어", "쓰지 않은 검토자"));
  const before = readFileSync(join(root, ".codex/agents/prokit-reviewer.toml"), "utf8");
  assert.deepEqual(sync(root, { check: true }).diffs, [
    "불일치: .codex/agents/prokit-reviewer.toml",
    "불일치: .agents/agents/prokit-reviewer.md",
  ]);
  assert.equal(readFileSync(join(root, ".codex/agents/prokit-reviewer.toml"), "utf8"), before);

  const orphan = join(root, ".codex/agents/old.toml");
  writeFileSync(orphan, `${before.split("\n")[0]}\nname = "old"\n`);
  writeFileSync(join(root, ".codex/agents/mine.toml"), 'name = "mine"\n');
  assert.ok(sync(root, { check: true }).diffs.includes("고아 생성물: .codex/agents/old.toml"));
  const agOrphan = join(root, ".agents/agents/old.md");
  writeFileSync(agOrphan, readFileSync(join(root, ".agents/agents/prokit-reviewer.md"), "utf8"));
  writeFileSync(join(root, ".agents/agents/mine.md"), "---\nname: mine\ndescription: d\n---\n");
  assert.ok(sync(root, { check: true }).diffs.includes("고아 생성물: .agents/agents/old.md"));
  assert.equal(existsSync(agOrphan), true);
  sync(root);
  assert.equal(existsSync(orphan), false);
  assert.equal(existsSync(agOrphan), false);
  assert.equal(existsSync(join(root, ".codex/agents/mine.toml")), true);
  assert.equal(existsSync(join(root, ".agents/agents/mine.md")), true);
});

test("tools가 없으면 workspace-write(Antigravity는 쓰기 도구 목록), 본문에 ''' 는 거부, frontmatter 필수", () => {
  const a = parseAgent('---\nname: x\ndescription: "설명"\n---\n본문\n');
  assert.match(toToml(a), /workspace-write/);
  // Antigravity는 tools를 빼면 도구가 없어 쓰기 에이전트도 실측한 도구를 적는다
  assert.match(toAntigravity(a), /^tools:\n {2}- view_file\n {2}- grep_search\n {2}- run_command\n {2}- read_file\n {2}- write_file\n {2}- edit_file\n---$/m);
  assert.equal(parseAgent(toAntigravity(a)).meta.description, "설명");
  // description은 YAML에서도 원문 그대로 읽히게 JSON 문자열로 쓴다(따옴표·콜론·#·백슬래시)
  const desc = 'a: "b" # c \\ d';
  const line = toAntigravity({ meta: { name: "x", description: desc }, body: "b" })
    .split("\n")
    .find((l) => l.startsWith("description: "));
  assert.equal(JSON.parse(line.slice("description: ".length)), desc);
  assert.throws(() => toToml(parseAgent("---\nname: x\ndescription: d\n---\na '''\n")), /'''/);
  assert.throws(() => parseAgent("본문만"), /frontmatter/);
  assert.throws(() => parseAgent("---\nname: x\n---\n본문"), /description/);
});

test("사람이 쓴 것은 덮지 않는다: 같은 이름의 TOML은 두고 알리고, 머리말 없는 파일은 건너뛰고, 여러 줄 설명을 한 줄로 읽는다", () => {
  const root = project();
  writeFileSync(join(root, ".claude/agents/README.md"), "# 이 폴더\n에이전트를 모아 둔다.\n");
  writeFileSync(join(root, ".claude/agents/mine.md"), "---\nname: mine\ndescription: >-\n  배포 전에\n  비용을 본다\ntools: Read\n---\n본문\n");
  mkdirSync(join(root, ".codex/agents"), { recursive: true });
  writeFileSync(join(root, ".codex/agents/prokit-tester.toml"), 'name = "prokit-tester"\n');
  const { notes } = sync(root);
  assert.equal(readFileSync(join(root, ".codex/agents/prokit-tester.toml"), "utf8"), 'name = "prokit-tester"\n');
  assert.match(notes.join("\n"), /건너뜀.*README\.md\n충돌.*prokit-tester\.toml/);
  assert.match(readFileSync(join(root, ".codex/agents/mine.toml"), "utf8"), /^description = "배포 전에 비용을 본다"$/m);
  writeFileSync(join(root, ".claude/agents/bad.md"), "---\nname: bad\n---\n본문\n");
  assert.throws(() => sync(root), /bad\.md: .*description/, "어느 파일인지 알린다");
});

test("CLI --check 종료 코드", () => {
  const root = project();
  const cli = join(TEMPLATE_FILES, "scripts/sync-agents.mjs");
  assert.equal(spawnSync(process.execPath, [cli, "--check"], { cwd: root }).status, 1);
  assert.equal(spawnSync(process.execPath, [cli], { cwd: root }).status, 0);
  assert.equal(spawnSync(process.execPath, [cli, "--check"], { cwd: root }).status, 0);
});

test("에이전트 name은 파일 이름으로 안전해야 하고 중복되면 안 된다", () => {
  const root = project();
  const md = (name) => `---\nname: ${name}\ndescription: x\ntools: Read\n---\n본문\n`;
  writeFileSync(join(root, ".claude/agents/evil.md"), md("../../escaped"));
  assert.throws(() => sync(root), /name/);
  assert.equal(existsSync(join(root, "escaped.toml")), false);
  writeFileSync(join(root, ".claude/agents/evil.md"), md("prokit-reviewer"));
  assert.throws(() => sync(root), /중복/);
});
