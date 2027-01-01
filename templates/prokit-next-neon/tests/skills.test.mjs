// 스킬과 진입 문서: 꼴, 링크, 크기 상한, 명령과 이름이 실제와 맞는지
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { TEMPLATE, TEMPLATE_FILES } from "./helpers.mjs";

const SKILLS_DIR = join(TEMPLATE_FILES, ".agents/skills");
const read = (rel) => readFileSync(join(TEMPLATE_FILES, rel), "utf8");
const json = (rel) => JSON.parse(read(rel));
const SKILLS = ["prokit-api", "prokit-db", "prokit-deploy", "prokit-dev-cycle", "prokit-pack-use", "prokit-skills-manage", "prokit-skills-update", "prokit-ui", "prokit-web"];
// 하네스가 말하는 모든 글. 벤더 스킬은 설치할 때 받으므로 여기에 없다
const docs = ["AGENTS.md", "CLAUDE.md", ...readdirSync(SKILLS_DIR, { recursive: true }).filter((f) => f.endsWith(".md")).map((f) => `.agents/skills/${f}`), ...readdirSync(join(TEMPLATE_FILES, ".claude/agents")).map((f) => `.claude/agents/${f}`)];

function resolveSkillCreator() {
  if (process.env.SKILL_CREATOR_DIR) return process.env.SKILL_CREATOR_DIR;
  const cacheDir = join(homedir(), ".claude/plugins/cache/claude-plugins-official/skill-creator");
  return existsSync(cacheDir) ? readdirSync(cacheDir).sort().reverse().map((v) => join(cacheDir, v, "skills/skill-creator")).find((d) => existsSync(join(d, "scripts/quick_validate.py"))) : null;
}
const SKILL_CREATOR = resolveSkillCreator();
// quick_validate.py는 PyYAML이 필요하다. python3에 없으면 전역 설치 없이 uv 임시 환경으로 돌린다
const PYTHON = spawnSync("python3", ["-c", "import yaml"]).status === 0 ? ["python3"] : ["uv", "run", "-q", "--no-project", "--with", "pyyaml", "python"];

test("스킬은 정한 아홉 개다. 늘리기 전에 줄일 것을 먼저 본다", () => assert.deepEqual(readdirSync(SKILLS_DIR).filter((n) => !n.startsWith(".")).sort(), SKILLS));

for (const name of SKILLS)
  test(`${name}: 꼴과 링크`, () => {
    assert.ok(SKILL_CREATOR, "skill-creator를 찾지 못했다. SKILL_CREATOR_DIR로 경로를 지정한다");
    const r = spawnSync(PYTHON[0], [...PYTHON.slice(1), join(SKILL_CREATOR, "scripts/quick_validate.py"), join(SKILLS_DIR, name)], { encoding: "utf8" });
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}${r.error?.message ?? ""}`);
    const [, front, body] = read(`.agents/skills/${name}/SKILL.md`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    assert.match(front, new RegExp(`^name: ${name}$`, "m"));
    assert.match(front, /Better-T-Stack/, "description에 프로젝트 조건(Better-T-Stack)");
    // Claude Code는 본문의 느낌표와 백틱이 붙은 꼴을 불러올 때 셸 명령으로 실행하고, 실패하면 스킬을 불러오지 못한다(실측)
    assert.doesNotMatch(body, /!`/);
    // 참조 문서는 SKILL.md나 그것이 링크한 문서에서 닿아야 한다
    const reached = new Set();
    const walk = (rel) => {
      if (reached.has(rel)) return;
      reached.add(rel);
      for (const [, link] of readFileSync(join(SKILLS_DIR, name, rel), "utf8").matchAll(/\]\(([\w./-]+\.(?:md|js|mjs))(?:#[^)]*)?\)/g)) {
        const to = join(dirname(rel), link);
        if (to.startsWith("..")) continue;
        assert.ok(existsSync(join(SKILLS_DIR, name, to)), `${name}/${rel}: 링크 ${link}`);
        walk(to);
      }
    };
    walk("SKILL.md");
    const refs = join(SKILLS_DIR, name, "references");
    for (const f of existsSync(refs) ? readdirSync(refs) : []) assert.ok(reached.has(`references/${f}`), `${name}: references/${f}에 닿는 링크가 없다`);
  });

// 1판은 규칙을 더하기만 해서 작은 수정 하나에 읽는 글이 10만 자를 넘었다. 늘 읽는 글과 스킬 하나의 글자 수에 천장을 둔다
test("크기 상한: 늘 읽는 글 7,000자, 스킬 본문 6,000자, 참조 9,000자, 에이전트 정의 3,500자", () => {
  const size = (rel) => [...read(rel)].length;
  assert.ok(size("AGENTS.md") + size("CLAUDE.md") <= 7000, `AGENTS.md + CLAUDE.md ${size("AGENTS.md") + size("CLAUDE.md")}자`);
  for (const f of docs.filter((d) => d.startsWith("."))) {
    const limit = f.endsWith("SKILL.md") ? 6000 : f.startsWith(".claude") ? 3500 : 9000;
    assert.ok(size(f) <= limit, `${f} ${size(f)}자(상한 ${limit}). 기계가 볼 수 있는 것은 check로 옮기고, 겹치는 말은 한 곳에만 둔다`);
  }
});

test("글에 적힌 dev-cycle 명령과 pnpm 명령은 실제로 있다", () => {
  const usage = spawnSync(process.execPath, [join(TEMPLATE_FILES, "scripts/dev-cycle.mjs")], { encoding: "utf8" }).stderr;
  const commands = new Set([...usage.matchAll(/^ {2}([a-z]+)/gm)].map((m) => m[1]).concat("next"));
  const flags = new Set([...usage.matchAll(/--[a-z-]+/g)].map((m) => m[0]));
  for (const f of docs) {
    for (const [, cmd, rest] of read(f).matchAll(/pnpm dev-cycle ([a-z]+)([^`\n]*)/g)) {
      assert.ok(commands.has(cmd), `${f}: dev-cycle ${cmd}`);
      for (const [flag] of rest.split(" -- ")[0].matchAll(/--[a-z-]+/g)) assert.ok(flags.has(flag), `${f}: dev-cycle ${cmd} ${flag}`);
    }
    assert.doesNotMatch(read(f), /대조표|라운드|케이스 [A-L]\b|prokit-(?:verify|implementer|ui-builder|api-builder|db-builder|runtime-checker|skills-assign)|specialist-reviewer|dev-workflow\.md|process-routing/, `${f}: 1판의 말`);
  }
});

test("글이 가리키는 공식 스킬은 매니페스트가 설치한다", () => {
  const m = json("skills.manifest.json");
  const all = [...m.skills, ...Object.values(m.optional), ...Object.values(m.brains), ...Object.values(m.simplicity), ...Object.values(m.uiSkills)].flatMap((g) => (Array.isArray(g.skills) && typeof g.skills[0] === "string" ? g.skills : (g.skills ?? []).flatMap((e) => e.skills)));
  const installed = new Set([...all, ...m.mattpocock.pool, ...SKILLS]);
  for (const f of docs) for (const [, name] of read(f).matchAll(/\.agents\/skills\/([a-z][a-z0-9-]+)\//g)) assert.ok(installed.has(name), `${f}: ${name}`);
  // 늘 설치하는 공식 스킬은 어딘가에서 쓰는 때를 알려 준다. 아무도 열지 않는 스킬은 목록만 길게 한다
  const corpus = docs.map(read).join("\n");
  for (const n of m.skills.flatMap((e) => e.skills)) assert.ok(corpus.includes(n), `${n}을 어떤 문서도 가리키지 않는다`);
});

test("팩 활용 스킬은 실제 복원 도구를 가리킨다", () => {
  const pack = read(".agents/skills/prokit-pack-use/SKILL.md");
  assert.ok(existsSync(join(TEMPLATE, "../../scripts/apply-pack.mjs")));
  assert.match(pack, /apply-pack\.mjs/);
});
