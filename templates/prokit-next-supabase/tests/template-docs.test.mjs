// 템플릿 문서가 실제 명령, 파일, 설치기와 맞는지. 문장이 들어 있는지는 보지 않는다
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { TEMPLATE, TEMPLATE_FILES } from "./helpers.mjs";

const read = (rel) => readFileSync(join(TEMPLATE_FILES, rel), "utf8");
// 공통 값 표시(<!-- v:키 -->…<!-- /v -->)를 뗀 글로 본다
const readme = readFileSync(join(TEMPLATE, "README.md"), "utf8").replace(/<!-- (?:v:[\w.-]+|\/v) -->/g, "");
const section = (title) => readme.split(`\n## ${title}\n`)[1]?.split("\n## ")[0] ?? "";

test("AGENTS.md와 CLAUDE.md는 프로킷 블록으로 감싸고, 블록은 올릴 때 통째로 바꿀 수 있다", () => {
  for (const f of ["AGENTS.md", "CLAUDE.md"]) {
    const s = read(f).trim();
    assert.ok(s.startsWith("<!-- prokit-template:start -->") && s.endsWith("<!-- prokit-template:end -->"), f);
  }
  assert.match(read("CLAUDE.md"), /^@AGENTS\.md$/m);
});

test("README의 명령표는 러너와 설치기가 아는 명령만 적는다", () => {
  const usage = spawnSync(process.execPath, [join(TEMPLATE_FILES, "scripts/dev-cycle.mjs")], { encoding: "utf8" }).stderr;
  const known = new Set([...usage.matchAll(/^ {2}([a-z]+)/gm)].map((m) => m[1]).concat("next"));
  const used = [...readme.matchAll(/pnpm dev-cycle ([a-z]+)/g)].map((m) => m[1]);
  assert.ok(used.includes("check") && used.includes("loop"));
  for (const c of used) assert.ok(known.has(c), `dev-cycle ${c}`);
  const installer = readFileSync(join(TEMPLATE, "install.mjs"), "utf8");
  for (const [flag] of section("옵션").matchAll(/(?<=`)--[a-z-]+/g)) assert.ok(installer.includes(`"${flag}"`) || read("scripts/skills-setup.mjs").includes(`"${flag}"`), `옵션 ${flag}`);
});

test("README 준비물은 설치기와 같은 Node 하한(22.20)과 권장(24)을 적는다", () => {
  assert.match(section("준비물").trim(), /^- Node 22\.20 이상\(24 권장\)/);
});

test("문서가 가리키는 파일이 템플릿에 있다", () => {
  for (const f of ["GLOSSARY.md", "docs/domain/project.md", "docs/adr/0001-prokit-next-supabase-stack.md", "e2e/rig.mjs", ".vercelignore"]) assert.ok(existsSync(join(TEMPLATE_FILES, f)), f);
  const project = read("docs/domain/project.md");
  for (const k of ["## 주요 흐름", "## 기능", "| 프로시저 | 용어 |", "| 테이블 | 용어 |"]) assert.ok(project.includes(k), k);
  // 지운 1판 파일을 가리키는 글이 남지 않는다
  for (const f of ["docs/dev-workflow.md", "tasks/todo.md", "scripts/delegation.mjs", "scripts/resource-guard.mjs"]) {
    assert.ok(!existsSync(join(TEMPLATE_FILES, f)), f);
    assert.ok(!readme.includes(f), `README의 ${f}`);
  }
});

test("Vercel 배포: README와 스킬이 실측한 함정을 같게 적는다", () => {
  const dep = section("Vercel 배포");
  const skill = ["SKILL.md", "references/setup.md", "references/release.md"].map((f) => read(`.agents/skills/prokit-deploy/${f}`)).join("\n");
  for (const text of [dep, skill]) {
    assert.match(text, /--root-directory apps\/web/, "모노레포는 Root Directory를 apps/web로 둬야 빌드된다");
    assert.match(text, /git checkout -- \.gitignore/, "vercel link가 .gitignore에 .env*를 더한다");
    // vercel link --yes는 새 프로젝트를 만들 때 git 원격을 묻지 않고 연결한다(CLI 60.1 실측). push가 곧 production 배포가 되지 않게 끊는다
    assert.match(text, /vercel git disconnect --yes/);
    assert.match(text, /pnpm release --publish/);
  }
  for (const s of ["vercel-deploy-claimable", "/vercel:deploy", "land-and-deploy"]) assert.ok(skill.includes(s), `prokit-deploy가 ${s}를 쓰지 않는다고 적어야 한다`);
});

test("DB: Supabase로 만들고, 모든 테이블의 RLS를 켜고, 보안 advisor를 확인에 넣는다", () => {
  const create = readme.split("pnpm create better-t-stack")[1].split("```")[0];
  assert.match(create, /--db-setup supabase --manual-db\b/);
  const db = read(".agents/skills/prokit-db/SKILL.md");
  const flow = read(".agents/skills/prokit-db/references/migration-flow.md");
  assert.match(db, /pgTable\.withRLS/);
  assert.match(db + flow, /ENABLE ROW LEVEL SECURITY/);
  assert.match(read("AGENTS.md"), /pgTable\.withRLS/);
  assert.doesNotMatch(db + flow + read("AGENTS.md"), /neon/i);
  assert.match(flow, /:5432\/#\\1:6543\//, "session pooler(5432)와 transaction pooler(6543)는 호스트가 같다");
  const { checks } = JSON.parse(read(".dev-cycle.json"));
  assert.ok(checks.some((c) => c.when === "db" && /db advisors --local --type security/.test(c.run)));
});

test("Windows: README가 WSL2에서 하는 절차와 Linux에서 필요한 설정을 안내한다", () => {
  const win = readme.split("\n### Windows\n")[1]?.split("\n## ")[0] ?? "";
  assert.match(win, /wsl --install/);
  assert.match(win, /agent-browser install --with-deps/, "새 Ubuntu에는 Chrome이 쓰는 시스템 라이브러리가 없다");
  assert.match(win, /systemctl --user enable --now podman\.socket/);
  assert.match(win, /DOCKER_HOST="unix:\/\/\$XDG_RUNTIME_DIR\/podman\/podman\.sock"/);
  assert.match(win, /Podman\(무료, 5 이상\)/, "Podman 4.9에서는 supabase stop이 실패한다");
});
