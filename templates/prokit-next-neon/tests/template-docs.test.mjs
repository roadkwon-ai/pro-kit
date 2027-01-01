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
  for (const f of ["GLOSSARY.md", "docs/domain/project.md", "docs/adr/0001-prokit-next-neon-stack.md", "e2e/rig.mjs", ".vercelignore"]) assert.ok(existsSync(join(TEMPLATE_FILES, f)), f);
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

test("DB: 로컬은 컨테이너, 배포는 Neon이다", () => {
  const create = readme.split("pnpm create better-t-stack")[1].split("```")[0];
  assert.match(create, /--db-setup docker\b/);
  const flow = read(".agents/skills/prokit-db/references/migration-flow.md");
  assert.match(flow, /neon cs develop --pooled/);
  assert.match(flow, /url="\$\(neon cs/, "느린 명령을 vercel env add에 바로 파이프하면 값이 빈다");
});

test("Windows: README가 WSL2에서 하는 절차와 Linux에서 필요한 설정을 안내한다", () => {
  const win = readme.split("\n### Windows\n")[1]?.split("\n## ")[0] ?? "";
  assert.match(win, /wsl --install/);
  assert.match(win, /agent-browser install --with-deps/, "새 Ubuntu에는 Chrome이 쓰는 시스템 라이브러리가 없다");
  assert.match(win, /unqualified-search-registries = \["docker.io"\]/, "Ubuntu의 Podman은 postgres:18 같은 짧은 이름을 못 찾는다");
});
