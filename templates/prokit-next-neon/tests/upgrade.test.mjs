// 1판 프로젝트를 명령 하나로 올리기(install.sh --upgrade)
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { ADOPT_AREAS } from "../install.mjs";
import { TEMPLATE, TEMPLATE_FILES } from "./helpers.mjs";

const upgrade = (root, ...flags) => spawnSync("bash", [join(TEMPLATE, "install.sh"), root, "--upgrade", "--skip-skills", ...flags], { encoding: "utf8" });
// 템플릿 저장소의 이력에 있는 내용. 어느 판이든 프로젝트가 고치지 않은 파일은 이런 내용이다
const KNOWN = readFileSync(join(TEMPLATE_FILES, "licenses/PROKIT-LICENSE.txt"), "utf8");
const history = spawnSync("git", ["log", "-1", "--format=%h", "--", "files/licenses/PROKIT-LICENSE.txt"], { cwd: TEMPLATE, encoding: "utf8" }).stdout.trim() !== "";
const old = (cmd) => `node "$CLAUDE_PROJECT_DIR/scripts/dev-cycle.mjs" ${cmd}`;

function v1({ config = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), "prokit-v1-"));
  const write = (rel, s) => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), typeof s === "string" ? s : `${JSON.stringify(s, null, "\t")}\n`);
  };
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...args], { cwd: root, encoding: "utf8" });
  write("package.json", { name: "shop", scripts: { dev: "pnpm run prokit:resource:dev", build: "pnpm run prokit:resource:build", "prokit:original:dev": "turbo run dev", "prokit:resource:dev": "node scripts/resource-guard.mjs run --kind dev -- pnpm run prokit:original:dev", "prokit:original:build": "turbo run build", "prokit:resource:build": "node scripts/resource-guard.mjs run --kind build -- pnpm run prokit:original:build", "resource:check": "node scripts/resource-guard.mjs check", "delegation:validate": "node scripts/delegation.mjs validate", mine: "echo 1" } });
  write("apps/web/package.json", { dependencies: { next: "16.0.0" } });
  write("packages/db/drizzle.config.ts", "export default {};\n");
  write("packages/db/src/schema/a.ts", "export const a = 1;\n");
  write("packages/api/src/index.ts", "\n");
  write("packages/auth/src/index.ts", "\n");
  write(".dev-cycle.json", { brain: "superpowers", simplicity: "ponytail", uiSkill: "hallmark", defaultBranch: "main", todoPath: "tasks/todo.md", planPath: "tasks/plan.md", archiveDir: "tasks/archive", workflowDoc: "docs/dev-workflow.md", rules: [{ match: "^packages/db/", case: "E" }, { match: "^(packages/api/|packages/auth/)", case: "D" }, { match: "^(apps/web/src|packages/ui)/", case: "B" }], ui: { auditMin: 16 }, resources: { roots: [] }, commands: { test: "pnpm test" }, ...config });
  write(".claude/settings.json", { enabledPlugins: { "a@b": true }, hooks: { PreToolUse: [{ matcher: "Edit", hooks: [{ type: "command", command: old("edit-guard") }] }, { matcher: "Bash", hooks: [{ type: "command", command: old("shell-guard") }, { type: "command", command: "echo mine" }] }], SubagentStop: [{ hooks: [{ type: "command", command: old("agent-stop") }] }] } });
  write("AGENTS.md", "# 우리 규칙\n- 한국어\n\n<!-- prokit-template:start -->\n옛 블록\n<!-- prokit-template:end -->\n\n## 뒤의 규칙\n");
  for (const f of ["scripts/dev-cycle.mjs", "scripts/delegation.mjs", "scripts/load-keys.mjs", "docs/dev-workflow.md", ".agents/skills/prokit-verify/SKILL.md", ".agents/skills/prokit-verify/references/browser.md", ".agents/skills/prokit-dev-cycle/references/brains/none.md", ".claude/agents/prokit-implementer.md"]) write(f, KNOWN);
  write(".agents/skills/prokit-web/SKILL.md", "# 우리가 고친 웹 스킬\n");
  write(".agents/skills/mine/SKILL.md", "# 프로젝트 스킬\n");
  write("scripts/mine.mjs", "// 프로젝트 스크립트\n");
  write("GLOSSARY.md", "# 우리 용어\n");
  write("docs/adr/0001-bts-next-neon-stack.md", "# 1\n");
  write("tasks/todo.md", "# 할 일\n- [ ] 결제\n");
  write(".gitignore", ".prokit/\nnode_modules\n");
  mkdirSync(join(root, ".claude/skills"), { recursive: true });
  symlinkSync("../../.agents/skills/prokit-verify", join(root, ".claude/skills/prokit-verify"));
  git("init", "-q", "-b", "main");
  git("add", "-A");
  git("commit", "-qm", "v1");
  return { root, write, git, read: (rel) => readFileSync(join(root, rel), "utf8"), json: (rel) => JSON.parse(readFileSync(join(root, rel), "utf8")) };
}

test("올리기: 프로젝트가 매니페스트에 더한 스킬은 지키고, 템플릿이 뺀 스킬은 되살리지 않는다", () => {
  const p = v1();
  const now = JSON.parse(readFileSync(join(TEMPLATE_FILES, "skills.manifest.json"), "utf8"));
  const mine = { agents: ["claude-code"], source: "me/skills", skills: ["my-skill"] };
  const [first] = now.skills;
  p.write("skills.manifest.json", { skills: [{ ...first, skills: [...first.skills, "my-other"] }, mine] });
  p.git("add", "-A");
  p.git("commit", "-qm", "manifest");
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /프로젝트가 더한 스킬은 지킴: my-other, my-skill/);
  const next = p.json("skills.manifest.json");
  assert.deepEqual(next, { ...now, skills: [...now.skills, { ...first, skills: ["my-other"] }, mine] });
  assert.match(upgrade(p.root, "--diff").stdout + upgrade(p.root, "--diff").stderr, /my-other, my-skill|커밋하지 않은/);
});

test("올리기: .vercelignore는 새 판의 목록에 프로젝트가 더한 줄을 이어 붙인다", () => {
  const p = v1();
  p.write(".vercelignore", "# 옛 머리말\n.env\n.my-secrets\n/generated\n");
  p.git("add", "-A");
  p.git("commit", "-qm", "ignore");
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const now = readFileSync(join(TEMPLATE_FILES, ".vercelignore"), "utf8");
  assert.equal(p.read(".vercelignore"), `${now.trimEnd()}\n\n# 옛 머리말\n.my-secrets\n/generated\n`);
  assert.match(now, /^\.envrc$/m);
  assert.doesNotMatch(r.stdout.match(/프로젝트가 고쳤던 파일.*/)[0], /vercelignore/, "잃은 것이 없으니 다시 넣으라고 하지 않는다");
});

test("올리기: 하네스 파일은 새 판으로 바꾸고, 프로젝트의 것은 두고, 설정과 훅과 명령을 옮긴다", () => {
  const p = v1();
  const head = p.git("rev-parse", "HEAD");
  const look = upgrade(p.root, "--diff");
  assert.equal(look.status, 0, look.stderr);
  assert.match(look.stdout, /하네스 올리기\(미리 보기\)/);
  assert.equal(p.git("status", "--porcelain"), "", "미리 보기는 쓰지 않는다");
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of ["scripts/dev-cycle.mjs", "scripts/load-keys.mjs", ".agents/skills/prokit-web/SKILL.md", ".claude/agents/prokit-tester.md", "scripts/dev-cycle/check.mjs"]) assert.equal(p.read(f), readFileSync(join(TEMPLATE_FILES, f), "utf8"), f);
  for (const f of ["scripts/delegation.mjs", "docs/dev-workflow.md", ".agents/skills/prokit-verify", ".claude/skills/prokit-verify", ".agents/skills/prokit-dev-cycle/references/brains", ".claude/agents/prokit-implementer.md"]) assert.ok(!existsSync(join(p.root, f)), f);
  for (const [f, s] of [[".agents/skills/mine/SKILL.md", "# 프로젝트 스킬\n"], ["scripts/mine.mjs", "// 프로젝트 스크립트\n"], ["GLOSSARY.md", "# 우리 용어\n"], ["tasks/todo.md", "# 할 일\n- [ ] 결제\n"]]) assert.equal(p.read(f), s, f);
  assert.ok(!existsSync(join(p.root, "docs/adr/0001-prokit-next-neon-stack.md")), "0001을 두 개 만들지 않는다");
  assert.match(r.stdout, /tasks\/todo\.md는 그대로 둔다/);

  const agents = p.read("AGENTS.md");
  assert.match(agents, /^# 우리 규칙\n- 한국어\n\n<!-- prokit-template:start -->\n# 일하는 법/);
  assert.match(agents, /<!-- prokit-template:end -->\n\n## 뒤의 규칙\n$/);
  assert.doesNotMatch(agents, /옛 블록/);

  const cfg = p.json(".dev-cycle.json");
  assert.deepEqual([cfg.brain, cfg.simplicity, cfg.uiSkill, cfg.commands.test], ["superpowers", "ponytail", "hallmark", "pnpm test"]);
  for (const k of ["rules", "authPaths", "todoPath", "workflowDoc", "ui", "resources"]) assert.equal(cfg[k], undefined, k);
  assert.equal(cfg.areas, undefined, "새 기본값으로도 같은 파일을 가리키면 적지 않는다");

  const { scripts } = p.json("package.json");
  assert.deepEqual([scripts.dev, scripts.build, scripts.mine, scripts["dev-cycle"]], ["turbo run dev", "turbo run build", "echo 1", "node scripts/dev-cycle.mjs"]);
  assert.ok(!Object.keys(scripts).some((k) => /^(?:prokit:|resource:|delegation:)/.test(k)), Object.keys(scripts).join());

  const { hooks, enabledPlugins } = p.json(".claude/settings.json");
  assert.deepEqual(enabledPlugins, { "a@b": true });
  const commands = Object.values(hooks).flat().flatMap((g) => g.hooks.map((h) => h.command));
  assert.ok(commands.includes("echo mine"));
  assert.ok(!commands.some((c) => /(?:edit-guard|shell-guard|agent-stop)$/.test(c)));
  for (const e of ["SessionStart", "UserPromptSubmit", "PreToolUse", "SubagentStart", "SubagentStop", "Stop"]) assert.ok(hooks[e].some((g) => g.hooks.some((h) => h.command.endsWith('dev-cycle.mjs" hook'))), e);

  const edited = r.stdout.match(/프로젝트가 고쳤던 파일[^\n]*: ([^\n]*)/)[1];
  assert.ok(edited.includes(".agents/skills/prokit-web/SKILL.md"), edited);
  if (history) assert.ok(!edited.includes("load-keys") && !edited.includes("dev-workflow"), `고치지 않은 파일은 알리지 않는다: ${edited}`);
  assert.equal(p.git("rev-parse", "HEAD"), head, "커밋하지 않는다");
});

test("두 번째 올리기는 바꾸는 것이 없다", () => {
  const p = v1();
  assert.equal(upgrade(p.root).status, 0);
  p.git("add", "-A");
  p.git("commit", "-qm", "v2");
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /바꿈 0개, 지움 0개/);
  assert.equal(p.git("status", "--porcelain"), "");
});

test("프로젝트 구조에 맞춘 경로 규칙은 areas로 옮긴다", () => {
  const p = v1({ config: { rules: [{ match: "^server/", case: "D" }, { match: "^(apps/web/src|packages/ui)/", case: "B" }], authPaths: "^server/auth/" } });
  p.write("server/auth/a.ts", "export const a = 1;\n");
  p.git("add", "-A");
  p.git("commit", "-qm", "server");
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(p.json(".dev-cycle.json").areas, { server: "^server/", auth: "^server/auth/" });
});

test("진행 중인 일, 커밋하지 않은 변경, 설치하지 않은 프로젝트에서는 아무것도 바꾸지 않고 멈춘다", () => {
  const dirty = v1();
  dirty.write("scripts/load-keys.mjs", "// 고치는 중\n");
  assert.match(upgrade(dirty.root).stderr, /커밋하지 않은 변경이 있다/);
  assert.equal(dirty.read("scripts/load-keys.mjs"), "// 고치는 중\n");
  const open = v1();
  open.write("tasks/todo.md", "<!-- dev-cycle:start case=B -->\n");
  assert.match(upgrade(open.root).stderr, /열린 dev-cycle 라운드가 있다/);
  const work = v1();
  work.write(".prokit/work.json", "{}");
  assert.match(upgrade(work.root).stderr, /진행 중인 일이 있다/);
  const none = v1();
  none.git("rm", "-q", ".dev-cycle.json");
  none.git("commit", "-qm", "x");
  assert.match(upgrade(none.root).stderr, /프로킷을 설치한 프로젝트가 아니다/);
  for (const p of [open, work, none]) assert.equal(p.read("docs/dev-workflow.md"), KNOWN);
});

// 바꾸기 전에 커밋한다
const commit = (p) => {
  p.git("add", "-A");
  p.git("commit", "-qm", "x");
};

test("되찾을 수 없는 것은 덮지 않는다: git이 모르는 고친 파일, 커밋이 없는 저장소", () => {
  const p = v1();
  p.write(".gitignore", ".prokit/\n.agents/\n");
  p.git("rm", "-rq", "--cached", ".agents");
  commit(p);
  const r = upgrade(p.root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /덮으면 되찾을 수 없는 파일이 있다: .*prokit-web\/SKILL\.md/);
  assert.equal(p.read(".agents/skills/prokit-web/SKILL.md"), "# 우리가 고친 웹 스킬\n");
  assert.equal(p.read("docs/dev-workflow.md"), KNOWN, "하나라도 걸리면 아무것도 바꾸지 않는다");
  assert.match(upgrade(p.root, "--diff").stdout, /경고: .*덮으면 되찾을 수 없는/);
  const fresh = v1();
  fresh.git("update-ref", "-d", "HEAD");
  fresh.git("rm", "-rq", "--cached", ".");
  assert.match(upgrade(fresh.root).stderr, /커밋이 하나도 없다/);
});

test("CLAUDE.md가 AGENTS.md의 링크여도 규칙이 남는다. 블록의 끝 표시가 없으면 멈춘다", () => {
  const p = v1();
  symlinkSync("AGENTS.md", join(p.root, "CLAUDE.md"));
  commit(p);
  assert.equal(upgrade(p.root).status, 0);
  assert.match(p.read("AGENTS.md"), /pnpm dev-cycle check/);
  assert.doesNotMatch(p.read("AGENTS.md"), /^@AGENTS\.md/m);
  const broken = v1();
  broken.write("AGENTS.md", "<!-- prokit-template:start -->\n옛 블록\n");
  commit(broken);
  assert.match(upgrade(broken.root).stderr, /AGENTS\.md의 프로킷 블록에 끝 표시/);
  assert.equal(broken.read("docs/dev-workflow.md"), KNOWN);
});

test("프로젝트의 파일은 내용이 템플릿의 것과 우연히 같아도 지우지 않는다. 앱 폴더와 폴더 링크도 그대로 둔다", () => {
  const p = v1();
  for (const f of ["scripts/.gitkeep", "scripts/tools/__init__.py"]) p.write(f, "");
  p.write("scripts/license.mjs", KNOWN);
  p.write(".agents/skills/prokit-dev-cycle/references/brains/my-notes.md", "# 우리 메모\n");
  p.write(".agents/skills/bts-conventions/SKILL.md", "# 우리 관례\n");
  p.write("CONTEXT.md", "# 도메인 배경\n");
  p.git("rm", "-q", "GLOSSARY.md");
  p.write("tools/a.mjs", "x\n");
  symlinkSync("../tools", join(p.root, "scripts/linked"));
  commit(p);
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  for (const f of ["scripts/.gitkeep", "scripts/tools/__init__.py", "scripts/license.mjs", ".agents/skills/prokit-dev-cycle/references/brains/my-notes.md", ".agents/skills/bts-conventions/SKILL.md", "scripts/linked/a.mjs", "CONTEXT.md"]) assert.ok(existsSync(join(p.root, f)), f);
  assert.ok(!existsSync(join(p.root, "apps/web/src/components/prokit-credit.tsx")), "지운 제작 표시를 되살리지 않는다");
});

test("읽을 수 없는 설정이 있으면 쓰기 전에 멈춘다. 스킬 링크 자리에 폴더가 있으면 두고 알린다", () => {
  for (const [file, body] of [[".codex/hooks.json", "{ 깨짐"], [".dev-cycle.json", JSON.stringify({ rules: [{ match: "^(", case: "D" }] })]]) {
    const p = v1();
    p.write(file, body);
    commit(p);
    const r = upgrade(p.root);
    assert.equal(r.status, 1, file);
    assert.match(r.stderr, /바꾼 것은 없다/);
    assert.equal(p.git("status", "--porcelain"), "", file);
  }
  const p = v1();
  rmSync(join(p.root, ".claude/skills/prokit-verify"));
  p.write(".claude/skills/prokit-verify/SKILL.md", "# 복사본\n");
  commit(p);
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /링크가 아니라 폴더라 두었다.*prokit-verify/);
  assert.equal(p.read(".claude/skills/prokit-verify/SKILL.md"), "# 복사본\n");
});

test("명령에 프로젝트가 붙인 것은 지키고, 없어진 명령을 부르는 곳을 알린다", () => {
  const p = v1();
  const pkg = p.json("package.json");
  Object.assign(pkg.scripts, { dev: "PORT=4000 pnpm run prokit:resource:dev", verify: "node scripts/resource-guard.mjs check && pnpm test && pnpm lint", ci: "pnpm run prokit:original:build && echo ok", watch: "node scripts/resource-guard.mjs run --kind dev -- pnpm dev", odd: "node scripts/delegation.mjs validate || true" });
  p.write("package.json", pkg);
  p.write(".github/workflows/ci.yml", "steps:\n  - run: pnpm resource:check\n");
  commit(p);
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const { scripts } = p.json("package.json");
  assert.deepEqual([scripts.dev, scripts.build, scripts.verify, scripts.ci, scripts.watch, scripts["resource:check"]], ["PORT=4000 turbo run dev", "turbo run build", "pnpm test && pnpm lint", "pnpm run build && echo ok", "pnpm dev", undefined]);
  assert.match(r.stdout, /직접 고친다 odd/);
  assert.match(r.stdout, /없어진 명령을 부르는 파일이 있다.*\.github\/workflows\/ci\.yml/);
});

test("할 일 파일의 위치를 바꾼 프로젝트에서도 열린 라운드를 알아본다", () => {
  const p = v1({ config: { todoPath: "docs/todo.md" } });
  p.write("docs/todo.md", "<!-- dev-cycle:start case=B -->\n");
  commit(p);
  assert.match(upgrade(p.root).stderr, /열린 dev-cycle 라운드가 있다/);
});

test("1판 adopt 프로젝트는 새 판의 adopt 경로를 모두 받고, 프로젝트가 정한 경로는 지킨다", () => {
  const rules = [{ match: "^(AGENTS|CLAUDE)", case: "H" }, { match: "(^|/)(prisma|drizzle|migrations)/|(^|/)schema\\.prisma$", case: "E" }, { match: "^lib/server/", case: "D" }, { match: "(^|/)(src/)?(app|pages|components|styles)/", case: "B" }];
  const p = v1({ config: { adopt: true, projectType: "operating", rules } });
  p.write("package.json", { name: "shop", dependencies: { next: "16.0.0" }, scripts: {} });
  commit(p);
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(p.json(".dev-cycle.json").areas, { ...ADOPT_AREAS, server: "^lib/server/" });
});

test("미리 보기는 새로 들어갈 파일과 설정까지 보인다", () => {
  const out = upgrade(v1().root, "--diff").stdout;
  assert.match(out, /파일: 복사 예정 .*scripts\/dev-cycle\/check\.mjs/);
  assert.match(out, /\.claude\/settings\.json 추가 예정: 훅/);
  assert.match(out, /의존성 추가 예정: .*@playwright\/test/);
  assert.doesNotMatch(out, /유지\(템플릿과 다름\) .*prokit-web/, "바꿀 파일을 유지한다고 하지 않는다");
});

test("2026-10 전 판: 용어집 이름을 바꾸고 bts-* 스킬을 지운다", () => {
  const p = v1();
  p.git("mv", "GLOSSARY.md", "CONTEXT.md");
  p.write(".agents/skills/bts-web/SKILL.md", KNOWN);
  p.write("AGENTS.md", "<!-- bts-template:start -->\n옛 블록\n<!-- bts-template:end -->\n");
  p.git("add", "-A");
  p.git("commit", "-qm", "old");
  const r = upgrade(p.root);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(p.read("GLOSSARY.md"), "# 우리 용어\n");
  assert.ok(!existsSync(join(p.root, ".agents/skills/bts-web")));
  assert.match(p.read("AGENTS.md"), /^<!-- prokit-template:start -->/);
});
