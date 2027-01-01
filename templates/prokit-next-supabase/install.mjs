#!/usr/bin/env node
// pro-kit 템플릿 설치기. install.sh가 이 파일을 실행한다. prokit-next-neon과 prokit-next-supabase에서 내용이 같다(tests/shared-files.test.mjs).
// 사용법: install.sh <project-dir> [--upgrade] [--diff] [--skip-skills] [--with-global]
//          [--brain <이름|none>] [--simplicity <이름|none>] [--ui-skill <이름|none>] [--matt <스킬>[,…]] [--optional <묶음>[,…]]
import { spawnSync } from "node:child_process";
import {
  appendFileSync, copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync, symlinkSync, writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readChoices, recordChoices } from "./files/scripts/skills-setup.mjs";
import { upgrade } from "./upgrade.mjs";

export const TEMPLATE_DIR = dirname(fileURLToPath(import.meta.url));
export const FILES_DIR = join(TEMPLATE_DIR, "files");
const MARK_START = "<!-- prokit-template:start -->";
// bts-starter-kit 시절 설치본의 마커. 이 블록이 있어도 덧붙이지 않는다(옮기는 법은 템플릿 저장소 AGENTS.md의 갱신 절차).
const LEGACY_MARK_START = "<!-- bts-template:start -->";
export const MERGE_MD = new Set(["AGENTS.md", "CLAUDE.md"]);
const IGNORE = new Set([".DS_Store", ".omc"]);
// 설치기가 첫 복사 뒤 프로젝트 값으로 채우는 파일. 템플릿과 늘 다르므로 "유지(템플릿과 다름)"·--diff에서 뺀다.
export const FILLED = new Set([".dev-cycle.json"]);
// 프로젝트가 채워 가는 파일(용어집, 서비스 문서, 시험 계정 만드는 법). 템플릿은 빈 틀이라 다르면 프로젝트 쪽이 맞다. --diff에서 diff를 보이지 않는다.
export const OWNED = new Set(["GLOSSARY.md", "docs/domain/project.md", "e2e/rig.mjs"]);
// 값을 받는 인자. 그대로 skills-setup.mjs에 넘긴다.
const VALUE_FLAGS = new Set(["--brain", "--simplicity", "--ui-skill", "--matt", "--optional"]);
// 설치기만 쓰는 값 인자. .dev-cycle.json에 기록한다(projectType, legacy.path).
// --default-branch: 도입 브랜치(prokit/setup)에서 계속 작업할 때 dev-cycle의 기준 브랜치로 기록한다.
const OWN_VALUE_FLAGS = new Set(["--project-type", "--legacy", "--default-branch"]);
const BOOL_FLAGS = new Set(["--diff", "--skip-skills", "--with-global", "--adopt", "--upgrade"]);
export const PROJECT_TYPES = ["new", "early", "operating", "migration"];
// --adopt: Better-T-Stack 구조가 아닌 Next.js 프로젝트에는 하네스만 복사한다. AGENTS.md·CLAUDE.md 블록은 adopt/에서 가져온다.
const ADOPT_DIR = join(TEMPLATE_DIR, "adopt");
const ADOPT_SKILLS = ["prokit-dev-cycle", "prokit-web", "prokit-ui", "prokit-skills-update", "prokit-skills-manage"];
const ADOPT_SCRIPTS = ["dev-cycle", "skills-setup", "sync-agents", "load-keys"];
const ADOPT_ONLY = new Set(["AGENTS.md", "CLAUDE.md", ".agents/hooks.json", ".dev-cycle.json", "skills.manifest.json", "GLOSSARY.md", "docs/domain/project.md", "e2e/rig.mjs"]);
export function adoptFile(rel) {
  const skill = rel.match(/^\.agents\/skills\/([^/]+)\//)?.[1];
  if (skill) return ADOPT_SKILLS.includes(skill);
  const script = rel.match(/^scripts\/([^/]+?)(?:\.mjs$|\/)/)?.[1];
  if (script) return ADOPT_SCRIPTS.includes(script);
  return /^(\.claude\/agents|licenses)\//.test(rel) || ADOPT_ONLY.has(rel);
}
// adopt 프로젝트의 경로. 흔한 Next.js 배치로 짐작한다. 정밀 분석 뒤 프로젝트 구조에 맞게 고친다.
// auth.config.ts·lib/auth-client.ts·lib/next-auth.ts·app/(auth)/·app/(protected)/도 인증 경로로 본다.
export const ADOPT_AREAS = {
  db: "(^|/)(prisma|drizzle|migrations)/|(^|/)schema\\.prisma$",
  server: "(^|/)(src/)?(app|pages)/api/|(^|/)(server|trpc)/|(^|/)actions?\\.[jt]s$|(^|/)route\\.[jt]s$",
  ui: "(^|/)(src/)?(app|pages|components|styles)/",
  auth: "(^|/)(auth|middleware|proxy)(/|\\.[cm]?[jt]sx?$)|(^|/)(next-)?auth([.-][\\w.-]*)?\\.[cm]?[jt]sx?$|(^|/)\\((auth[\\w-]*|protected)\\)/|(^|/)\\.env\\.schema$",
};
// 다른 판의 하네스 위에 파일을 섞어 넣지 않는다. 옛 러너에 새 훅을 더하면 모든 셸 명령이 막힌다
const OTHER_VERSION =
  "이 프로젝트에는 다른 판의 프로킷 하네스가 있다. 섞어 넣지 않는다 → 커밋한 깨끗한 상태에서 install.sh <프로젝트> --upgrade --diff로 미리 보고 --upgrade로 올린다";
const USAGE = "사용법: install.sh <project-dir> [--upgrade] [--diff] [--skip-skills] [--with-global] [--brain <이름>[,…]|none] [--simplicity <이름|none>] [--ui-skill <이름>[,…]|none] [--matt <스킬>[,…]] [--optional <묶음>[,…]] [--project-type new|early|operating|migration] [--legacy <기존 코드 경로>] [--adopt] [--default-branch <브랜치>]";

export const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: "utf8", ...opts });

// 루트, 바로 아래 폴더, 작업 공간(apps/*, packages/*)의 package.json에 next가 있으면 그 경로를 돌려준다.
export function findNext(target) {
  const nested = ["", "apps/", "packages/"].flatMap((d) => {
    try {
      return readdirSync(join(target, d)).filter((n) => n !== "node_modules").map((n) => `${d}${n}/package.json`);
    } catch {
      return [];
    }
  });
  return ["package.json", ...nested].find((p) => {
    try {
      const j = JSON.parse(readFileSync(join(target, p), "utf8"));
      return Boolean(j?.dependencies?.next || j?.devDependencies?.next);
    } catch {
      return false;
    }
  }) ?? null;
}

export function preflight(target, platform = process.platform, node = process.versions.node, { adopt = false } = {}) {
  const errors = [];
  const warnings = [];
  // 설치기와 스킬은 bash, 심볼릭 링크, Linux·macOS 명령을 전제한다. Windows 셸에서는 pnpm.cmd·npx.cmd부터 띄우지 못한다.
  if (platform === "win32") return { errors: ["Windows에서는 WSL2(Ubuntu) 안에서 실행한다 (템플릿 README의 준비물 절)"], warnings };
  if (!existsSync(target) || !lstatSync(target).isDirectory()) return { errors: [`대상 디렉터리가 없다: ${target}`], warnings };
  const top = run("git", ["rev-parse", "--show-toplevel"], { cwd: target });
  if (top.status !== 0) errors.push("git 저장소가 아니다 (Better-T-Stack 생성 때 --git을 쓰거나 git init을 먼저 한다)");
  // 확인 명령과 훅은 저장소 루트의 경로로 바뀐 코드를 가른다. 하위 폴더에 설치하면 아무것도 걸리지 않는다
  else if (realpathSync(top.stdout.trim()) !== realpathSync(target)) errors.push(`git 저장소의 하위 폴더다(루트: ${top.stdout.trim()}). 저장소 루트에 설치한다. 루트에 package.json이 없는 저장소는 아직 지원하지 않는다`);
  try {
    const pkg = JSON.parse(readFileSync(join(target, "package.json"), "utf8"));
    if (!pkg || typeof pkg !== "object" || Array.isArray(pkg)) throw new Error("JSON 객체가 아니다");
  } catch (e) {
    errors.push(`루트 package.json을 읽을 수 없다: ${e.code === "ENOENT" ? "파일 없음" : e.message}`);
  }
  if (adopt) {
    if (!findNext(target)) errors.push("next 의존성을 찾지 못했다(루트, 바로 아래 폴더, apps/*, packages/*의 package.json) → Next.js가 아닌 프로젝트는 전환(migration)으로 새 폴더에 만든다");
  } else {
    const webPkg = join(target, "apps/web/package.json");
    try {
      const web = existsSync(webPkg) ? JSON.parse(readFileSync(webPkg, "utf8")) : {};
      if (!web?.dependencies?.next && !web?.devDependencies?.next) {
        errors.push(`apps/web/package.json에 next 의존성이 없다 (Better-T-Stack --frontend next 프로젝트가 아니다${findNext(target) ? ". Better-T-Stack 구조가 아닌 Next.js 프로젝트는 --adopt로 하네스만 설치한다" : ""})`);
      }
    } catch (e) {
      errors.push(`apps/web/package.json을 읽을 수 없다: ${e.message}`);
    }
  }
  // 22.20: skills CLI(engines)가 요구하는 하한. 24: 지금 LTS이고 agent-browser가 engines에 적은 판(22에서도 돈다)
  const [major, minor] = node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 20)) errors.push(`Node 22.20 이상이 필요하다 (현재 ${node})`);
  else if (major < 24) warnings.push(`Node 24 이상을 권장한다 (현재 ${node})`);
  if (run("pnpm", ["--version"]).status !== 0) errors.push("pnpm이 없다");
  for (const p of adopt ? [] : ["packages/db/drizzle.config.ts", "packages/api", "packages/auth"]) {
    if (!existsSync(join(target, p))) warnings.push(`${p} 없음 — .dev-cycle.json의 areas를 프로젝트에 맞게 고친다`);
  }
  return { errors, warnings };
}

export function walk(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else out.push(relative(base, p));
  }
  return out.sort();
}

// 운영 중인 프로젝트에는 앱 폴더에 파일을 더하지 않는다(쓰지 않는 제작 표시 컴포넌트).
const APP_CREDIT = "apps/web/src/components/prokit-credit.tsx";
export const templateFiles = ({ adopt = false, operating = false } = {}) => walk(FILES_DIR).filter((f) => (!adopt || adoptFile(f)) && !(operating && f === APP_CREDIT));
export const sourceOf = (rel, adopt) => (adopt && MERGE_MD.has(rel) ? join(ADOPT_DIR, rel) : join(FILES_DIR, rel));
export function copyFiles(target, { diff = false, adopt = false, operating = false } = {}) {
  const r = { copied: [], appended: [], same: [], kept: [], filled: [], owned: [] };
  for (const rel of templateFiles({ adopt, operating })) {
    const src = sourceOf(rel, adopt);
    const dest = join(target, rel);
    if (!existsSync(dest)) {
      // 끊긴 링크에 쓰면 링크를 따라 프로젝트 밖에 파일이 생긴다
      if (lstatSync(dest, { throwIfNoEntry: false })) {
        r.kept.push({ rel: `${rel}(끊긴 링크)`, diff: "" });
        continue;
      }
      // 첫 결정 기록이 이미 있는 프로젝트(옛 이름의 0001)에는 두 번째 0001을 만들지 않는다
      if (/^docs\/adr\/0001-/.test(rel) && existsSync(dirname(dest)) && readdirSync(dirname(dest)).some((n) => n.startsWith("0001-"))) continue;
      if (!diff) {
        mkdirSync(dirname(dest), { recursive: true });
        copyFileSync(src, dest);
      }
      r.copied.push(rel);
      continue;
    }
    const cur = readFileSync(dest);
    const content = readFileSync(src);
    if (cur.equals(content)) {
      r.same.push(rel);
      continue;
    }
    if (FILLED.has(rel)) {
      r.filled.push(rel);
      continue;
    }
    if (OWNED.has(rel)) {
      r.owned.push(rel);
      continue;
    }
    const text = cur.toString("utf8");
    if (MERGE_MD.has(rel) && !text.includes(MARK_START) && !text.includes(LEGACY_MARK_START)) {
      if (!diff) appendFileSync(dest, `${text.endsWith("\n") ? "" : "\n"}\n${content.toString("utf8")}`);
      r.appended.push(rel);
      continue;
    }
    r.kept.push(diff ? { rel, diff: run("diff", ["-u", dest, src]).stdout } : { rel });
  }
  return r;
}

const sameTarget = (a, b) => {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return false; // 깨진 링크
  }
};

export function linkSkills(target) {
  const created = [];
  const conflicts = [];
  const skillsDir = join(target, ".agents/skills");
  for (const name of readdirSync(skillsDir).filter((n) => n.startsWith("prokit-")).sort()) {
    const link = join(target, ".claude/skills", name);
    const to = `../../.agents/skills/${name}`;
    let st = null;
    try {
      st = lstatSync(link);
    } catch {}
    if (!st) {
      mkdirSync(dirname(link), { recursive: true });
      symlinkSync(to, link);
      created.push(name);
    } else if (!(st.isSymbolicLink() && readlinkSync(link) === to) && !sameTarget(link, join(skillsDir, name))) {
      conflicts.push(name);
    }
  }
  return { created, conflicts };
}

function defaultBranch(target) {
  const remote = run("git", ["symbolic-ref", "--short", "refs/remotes/origin/HEAD"], { cwd: target });
  if (remote.status === 0) return remote.stdout.trim().replace(/^origin\//, "");
  // 기능 브랜치에서 설치해도 그 브랜치를 기본 브랜치로 적지 않도록 main·master를 먼저 본다.
  for (const b of ["main", "master"]) {
    if (run("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${b}`], { cwd: target }).status === 0) return b;
  }
  return run("git", ["branch", "--show-current"], { cwd: target }).stdout.trim() || null;
}

export function configureDevCycle(target, { adopt = false } = {}) {
  const p = join(target, ".dev-cycle.json");
  const cfg = JSON.parse(readFileSync(p, "utf8"));
  if (adopt) {
    cfg.adopt = true;
    cfg.areas = ADOPT_AREAS;
    cfg.checks = [];
    const dir = dirname(findNext(target) ?? "package.json");
    if (dir !== ".") cfg.app = { dir };
  }
  const scripts = JSON.parse(readFileSync(join(target, "package.json"), "utf8")).scripts ?? {};
  const found = {};
  // adopt 프로젝트는 그 프로젝트의 패키지 관리자와 스크립트 이름을 쓴다. Better-T-Stack은 pnpm이다.
  const lock = (f) => existsSync(join(target, f));
  const pm = !adopt || lock("pnpm-lock.yaml") ? "pnpm" : lock("yarn.lock") ? "yarn" : lock("bun.lock") || lock("bun.lockb") ? "bun run" : lock("package-lock.json") ? "npm run" : "pnpm";
  const typecheck = ["check-types", ...(adopt ? ["typecheck", "type-check"] : [])].find((k) => scripts[k]);
  if (typecheck) found.typecheck = `${pm} ${typecheck}`;
  if (existsSync(join(target, "biome.json")) || existsSync(join(target, "biome.jsonc"))) found.lint = `${pm === "pnpm" ? "pnpm exec" : pm === "npm run" ? "npx" : pm === "yarn" ? "yarn" : "bunx"} biome check .`;
  else if (scripts.lint) found.lint = `${pm} lint`;
  if (scripts.build) found.build = `${pm} build`;
  if (scripts.test) found.test = `${pm} test`;
  // Better-T-Stack의 루트 db:* 스크립트는 turbo interactive 태스크라 TTY 없는 에이전트 셸에서 실패한다.
  // `turbo run <s> -F <pkg>` 형태면 그 패키지 스크립트를 pnpm으로 직접 부른다.
  const dbCmd = (s) => {
    const pkg = scripts[s].match(/^turbo run \S+ (?:-F|--filter)[ =](\S+)/)?.[1];
    return pkg ? `pnpm --filter ${pkg} ${s}` : `${pm} ${s}`;
  };
  if (scripts["db:generate"]) found.dbGenerate = dbCmd("db:generate");
  if (scripts["db:migrate"]) found.dbMigrate = dbCmd("db:migrate");
  // db:push는 기록하지 않는다. 쓰는 스킬이 없고, supabase는 로컬에서도 금지한다.
  cfg.commands = { ...found, ...cfg.commands };
  const branch = defaultBranch(target);
  if (branch) cfg.defaultBranch = branch;
  writeFileSync(p, `${JSON.stringify(cfg, null, "\t")}\n`);
  return { commands: cfg.commands, defaultBranch: cfg.defaultBranch };
}

// 프로젝트 유형(projectType), adopt, 전환의 기존 코드 경로(legacy.path), 도입 브랜치(defaultBranch)를 기록한다. 다른 키는 그대로 둔다.
export function recordProject(target, { projectType, adopt, legacy, defaultBranch }) {
  const p = join(target, ".dev-cycle.json");
  const text = readFileSync(p, "utf8");
  const cfg = JSON.parse(text);
  if (projectType) cfg.projectType = projectType;
  // .dev-cycle.json이 이미 있던 프로젝트도 adopt로 기록해야 skills-setup이 Better-T-Stack 전용 스킬을 설치하지 않는다.
  if (adopt) cfg.adopt = true;
  if (legacy) cfg.legacy = { path: legacy };
  if (defaultBranch) cfg.defaultBranch = defaultBranch;
  // 바뀐 것이 없으면 쓰지 않는다. 다시 쓰면 한 줄 배열(brain)이 펼쳐져 Biome 형식과 달라진다.
  if (JSON.stringify(cfg) !== JSON.stringify(JSON.parse(text))) writeFileSync(p, `${JSON.stringify(cfg, null, text.match(/^([ \t]+)"/m)?.[1] ?? "\t")}\n`);
}

export function addScripts(target, { dryRun = false, adopt = false } = {}) {
  const p = join(target, "package.json");
  const text = readFileSync(p, "utf8");
  const pkg = JSON.parse(text);
  const indent = text.match(/^([ \t]+)"/m)?.[1] ?? "  ";
  const want = {
    "dev-cycle": "node scripts/dev-cycle.mjs",
    "agents:sync": "node scripts/sync-agents.mjs",
    "agents:check": "node scripts/sync-agents.mjs --check",
    "skills:setup": "node scripts/skills-setup.mjs",
    "skills:check": "node scripts/skills-setup.mjs --check",
    "skills:update": "node scripts/skills-setup.mjs --update",
    "vercel:deploy": "node scripts/vercel-deploy.mjs",
    "export:html": "node scripts/export-html.mjs",
    release: "node scripts/release.mjs",
  };
  // adopt는 배포·내보내기·릴리스 스크립트를 복사하지 않으므로 그 명령도 더하지 않는다.
  if (adopt) for (const k of ["vercel:deploy", "export:html", "release"]) delete want[k];
  pkg.scripts ??= {};
  const added = Object.keys(want).filter((k) => !(k in pkg.scripts));
  for (const k of added) pkg.scripts[k] = want[k];
  if (added.length && !dryRun) writeFileSync(p, `${JSON.stringify(pkg, null, indent)}\n`);
  return added;
}

// 사용 시나리오(e2e/)와 화면 찍기가 쓰는 Playwright 러너. 브라우저는 agent-browser가 받은 Chrome이나 기기의 Chrome을 쓴다.
// 반환: 더했으면 "added", 이미 있으면 null, 받지 못했으면 직접 할 명령
export function ensurePlaywright(target, { dryRun = false } = {}) {
  const pkg = JSON.parse(readFileSync(join(target, "package.json"), "utf8"));
  if (pkg.devDependencies?.["@playwright/test"] || pkg.dependencies?.["@playwright/test"]) return null;
  const has = (f) => existsSync(join(target, f));
  const yarn1 = has("yarn.lock") && readFileSync(join(target, "yarn.lock"), "utf8").includes("# yarn lockfile v1");
  const [cmd, ...args] = has("yarn.lock")
    ? ["yarn", "add", "-D", ...(yarn1 && pkg.workspaces ? ["-W"] : []), "@playwright/test"]
    : has("bun.lock") || has("bun.lockb")
      ? ["bun", "add", "-d", "@playwright/test"]
      : has("package-lock.json")
        ? ["npm", "install", "-D", "@playwright/test"]
        : ["pnpm", "add", "-D", ...(has("pnpm-workspace.yaml") ? ["-w"] : []), "@playwright/test"];
  const command = [cmd, ...args].join(" ");
  if (dryRun) return command;
  return run(cmd, args, { cwd: target, timeout: 300_000 }).status === 0 ? "added" : command;
}

const GITIGNORE = [
  ["# OMC·OMX·pro-kit 런타임 상태", ".omc/", ".omx/", ".prokit/"],
  // skills-setup이 이 기기 전역의 고르지 않은 두뇌·플러그인을 끄는 개인 설정(기기마다 다르다)
  ["# Claude Code 개인 설정", ".claude/settings.local.json"],
  // impeccable README "Keeping .impeccable out of git"의 권장 블록에서 live 모드 줄을 뺀 것이다(live는 impeccable이
  // .git/info/exclude에 직접 쓴다). critique/*.md, config.json, design.json은 공유 산출물이라 무시하지 않는다.
  [
    "# impeccable 작업 파일(스크린샷, 캐시, 개인 설정)",
    "**/.impeccable/config.local.json",
    "**/.impeccable/hook.cache.json",
    "**/.impeccable/hook.pending.json",
    "**/.impeccable/*.png",
    "**/.impeccable/review/",
    "**/.impeccable/questions/",
  ],
  ["# taste-skill 작업 파일(선택 묶음 taste: 방향 시트, 기록, 검사 화면)", "/.taste-skill/"],
  // hallmark는 화면 찍기·전후 기록을 .hallmark/에 쓴다. log.json(테마 돌려 쓰기 기록)과 design.md는 공유 산출물이라 무시하지 않는다
  ["# hallmark 작업 파일(UI 스킬 hallmark: 검사 화면, 사전 점검 캐시)", "**/.hallmark/shots/", "**/.hallmark/preflight.json"],
  // Better-T-Stack은 apps/web만 .env*를 무시한다. 루트와 packages/*의 .env.production 같은 파일도 막는다
  ["# 환경별 .env (비밀값). 배포 환경변수는 Vercel에 둔다", ".env.*", "!.env.schema", "!.env.example"],
  ["# pnpm export:html 결과(정적 HTML)", "/html/"],
];
export function ensureGitignore(target, { dryRun = false, adopt = false } = {}) {
  const p = join(target, ".gitignore");
  const cur = existsSync(p) ? readFileSync(p, "utf8") : "";
  const norm = (l) => l.trim().replace(/^\/|\/$/g, "");
  const have = new Set(cur.split(/\r?\n/).map(norm));
  const added = [];
  let block = "";
  // adopt는 export:html을 설치하지 않는다. 루트 html/이 그 프로젝트의 실제 폴더일 수 있어 무시하지 않는다.
  for (const [comment, ...lines] of GITIGNORE.filter(([c]) => !adopt || !c.includes("export:html"))) {
    const missing = (l) => !have.has(norm(l));
    // `!` 줄은 앞의 패턴보다 뒤에 있어야 효과가 있으므로, 패턴을 새로 더하면 함께 다시 쓴다
    const grow = lines.some((l) => !l.startsWith("!") && missing(l));
    const miss = lines.filter((l) => missing(l) || (grow && l.startsWith("!")));
    if (miss.length) block += `\n${comment}\n${miss.join("\n")}\n`;
    added.push(...miss);
  }
  if (added.length && !dryRun) appendFileSync(p, `${cur && !cur.endsWith("\n") ? "\n" : ""}${block}`);
  return added;
}

// Claude Code SessionStart 훅: 이미지 생성 키와 배포 토큰을 .env에서 세션 셸 환경으로 불러온다(scripts/load-keys.mjs).
// 다른 키와 훅은 그대로 두고 없을 때만 더한다. 반환: 더했으면 true, 이미 있으면 false, settings.json을 읽지 못하거나
// 모양이 예상과 다르면(객체가 아님, hooks가 객체가 아님, 훅 이벤트 값이 배열이 아님) null.
const KEY_HOOK = 'node "$CLAUDE_PROJECT_DIR/scripts/load-keys.mjs"';
// 나머지 이벤트는 같은 명령 하나를 부른다. 무엇을 하는지는 scripts/dev-cycle/hooks.mjs에 있다: 지금 상태 알리기, 사용자의 말 남기기,
// 이름·포트로 골라 끄는 명령 막기, 눈이 시작한 것과 판정 받기, 확인하지 않은 채 끝내려 하면 한 번 되돌리기.
const CYCLE_HOOK = 'node "$CLAUDE_PROJECT_DIR/scripts/dev-cycle.mjs" hook';
const cycle = (event, matcher) => ({ event, mark: 'dev-cycle.mjs" hook', entry: { ...(matcher ? { matcher } : {}), hooks: [{ type: "command", command: CYCLE_HOOK, timeout: 20 }] } });
const HOOKS = [
  { event: "SessionStart", mark: "scripts/load-keys.mjs", entry: { hooks: [{ type: "command", command: KEY_HOOK }] } },
  cycle("SessionStart"),
  cycle("UserPromptSubmit"),
  cycle("PreToolUse", "Bash"),
  cycle("SubagentStart", "prokit-.*"),
  cycle("SubagentStop", "prokit-.*"),
  cycle("Stop"),
];
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
export function ensureClaudeHook(target, { dryRun = false } = {}) {
  const p = join(target, ".claude/settings.json");
  let cur = {};
  try {
    if (existsSync(p)) cur = JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return null;
  }
  if (!isObject(cur) || !(cur.hooks === undefined || isObject(cur.hooks))) return null;
  if (!HOOKS.every(({ event }) => cur.hooks?.[event] === undefined || Array.isArray(cur.hooks[event]))) return null;
  cur.hooks ??= {};
  let added = false;
  for (const { event, mark, entry } of HOOKS) {
    cur.hooks[event] ??= [];
    if (cur.hooks[event].some((g) => g.hooks?.some((h) => h.command?.includes(mark)))) continue;
    cur.hooks[event].push(entry);
    added = true;
  }
  if (!added) return false;
  if (!dryRun) {
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, `${JSON.stringify(cur, null, 2)}\n`);
  }
  return true;
}
const HOOK_MANUAL = `.claude/settings.json을 읽지 못했다. hooks.SessionStart에 ${KEY_HOOK}와 ${CYCLE_HOOK}, hooks.UserPromptSubmit·Stop과 hooks.PreToolUse(matcher "Bash")·SubagentStart·SubagentStop(matcher "prokit-.*")에 ${CYCLE_HOOK}를 직접 더하세요`;

// git pre-commit 훅: 비밀값이 들었거나, 에이전트가 고친 코드가 마지막으로 통과한 check와 다르면 커밋하지 못하게 한다(scripts/dev-cycle.mjs guard).
// 사람이 고친 커밋에서는 비밀값만 본다. 훅은 .git 안에 있어 이 사본에만 있고, 새로 clone한 사본은 release.mjs의 검사가 뒤를 받친다.
// core.hooksPath는 바꾸지 않는다(husky·LFS 훅을 끈다). 이미 pre-commit이 있으면 덮어쓰지 않는다.
// 훅 폴더가 저장소 밖이면(전역 core.hooksPath) 쓰지 않는다. 모든 저장소의 커밋에서 돌게 된다.
// 반환: 더했으면 "added", 이미 걸려 있으면 false, 직접 더해야 하면 { path, why }, git 저장소 루트가 아니면 null.
const GUARD_CMD = "node scripts/dev-cycle.mjs guard --staged";
const GUARD_HOOK = `#!/bin/sh
# prokit: 에이전트가 고친 코드를 확인(dev-cycle check)하지 않고 커밋하지 못하게 한다.
# scripts/dev-cycle.mjs가 없거나 guard를 모르는 판이면 건너뛴다.
grep -qs '"guard"' scripts/dev-cycle.mjs || exit 0
exec ${GUARD_CMD}
`;
export function ensureGitHook(target, { dryRun = false } = {}) {
  const top = run("git", ["rev-parse", "--show-toplevel"], { cwd: target });
  // 상위 저장소의 하위 폴더면 훅이 저장소 루트에서 돌아 scripts/dev-cycle.mjs를 찾지 못한다.
  if (top.status !== 0 || realpathSync(top.stdout.trim()) !== realpathSync(target)) return null;
  const dir = resolve(target, run("git", ["rev-parse", "--git-path", "hooks"], { cwd: target }).stdout.trim());
  const common = resolve(target, run("git", ["rev-parse", "--git-common-dir"], { cwd: target }).stdout.trim());
  // husky 9는 .husky/_를 다시 만든다. 사람이 고치는 훅은 그 위 폴더에 있다
  const p = join(dir.endsWith(`${sep}.husky${sep}_`) ? dirname(dir) : dir, "pre-commit");
  if (existsSync(p) && readFileSync(p, "utf8").includes(GUARD_CMD)) return false;
  const inside = (root) => dir.startsWith(root + sep);
  if (!inside(common) && !inside(resolve(target))) return { path: p, why: "git 훅 폴더가 저장소 밖(core.hooksPath)이라 쓰지 않았다. 이 저장소에서만 도는 훅에" };
  if (existsSync(p) || p !== join(dir, "pre-commit")) return { path: p, why: "pre-commit 훅은 프로젝트의 것이라 덮어쓰지 않았다. 그 훅에" };
  if (!dryRun) {
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, GUARD_HOOK, { mode: 0o755 });
  }
  return "added";
}
const gitHookLines = (h, dryRun) =>
  h === "added"
    ? [`git pre-commit 훅${dryRun ? " 추가 예정" : " 추가"}: ${GUARD_CMD} (에이전트가 고친 코드를 확인하지 않고 커밋하지 못하게 한다)`]
    : h?.path
      ? [`경고: ${h.why} \`${GUARD_CMD}\` 한 줄을 더한다 (${h.path})`]
      : [];

// 벤더 스킬은 upstream 원본이다. `pnpm check`(biome check --write .)가 고쳐 쓰면 skills-lock.json의 contentHash와 어긋난다.
// OMC·OMX·pro-kit·impeccable·hallmark·tastemaker 상태 파일과 .claude/settings.json, .codex/(OMX 생성물)는 도구가 다시 쓰는 파일이다.
// .agents/agents/(agents:sync가 만드는 Antigravity 에이전트)는 Biome 2.6이 YAML 머리를 다시 맞추면 agents:check가 깨진다.
// biome.json은 vcs.useIgnoreFile이 꺼져 있어 .gitignore만으로는 빠지지 않는다.
// 마이그레이션(drizzle-kit), schema/auth.ts(`auth:generate`), src/env.ts(varlock이 설치·실행 때마다 다시 씀)는 생성물이라
// 포맷해도 다시 생성하면 지적이 돌아온다. html/(pnpm export:html이 만든 정적 사이트)은 빌드 결과물이다.
// .well-known/workflow/는 Workflow SDK가 앱 안에 만드는 생성물이다.
// 마크다운: Biome 2.6부터 표를 칸 너비로 맞추는데, dev-cycle이 고쳐 쓰는 tasks/plan.md의 표와 AGENTS.md 표의 edition 주석 칸이 매번 다시 바뀌어 lint가 실패한다.
const BIOME_IGNORES = [
  "!.agents/skills", "!.agents/agents", "!skills-lock.json", "!**/.omc", "!**/.omx", "!**/.prokit", "!**/.impeccable", "!**/.hallmark", "!**/.tastemaker", "!.claude", "!.codex",
  "!packages/db/src/migrations", "!packages/db/src/schema/auth.ts", "!apps/web/src/env.ts", "!packages/db/src/env.ts",
  "!html", "!**/.well-known/workflow", "!**/*.md",
];
// shadcn의 label.tsx·input-group.tsx는 upstream 코드라 Better-T-Stack 생성 직후부터 a11y 오류 4건이 난다(범용 Label 래퍼,
// role="group", 애드온 클릭 포커스). 고쳐 써도 `shadcn add --overwrite`가 되돌리므로 이 두 파일에서만 세 규칙을 끈다.
const SHADCN_A11Y = ["packages/ui/src/components/label.tsx", "packages/ui/src/components/input-group.tsx"];
const BIOME_OVERRIDE = {
  includes: SHADCN_A11Y,
  linter: { rules: { a11y: { noLabelWithoutControl: "off", useKeyWithClickEvents: "off", useSemanticElements: "off" } } },
};
export function ensureBiomeConfig(target, { dryRun = false, extra = [], adopt = false } = {}) {
  const p = join(target, "biome.json");
  if (!existsSync(p)) return null;
  const text = readFileSync(p, "utf8");
  const cfg = JSON.parse(text);
  // adopt: 그 프로젝트의 Biome 설정은 두고 하네스·벤더 파일만 뺀다. files.includes가 없는 Biome 1 설정은 직접 넣게 한다.
  // 판 번호가 없는 설정은 설치된 Biome의 판과 1판에만 있던 키로 가린다.
  const installed = (() => {
    try {
      return JSON.parse(readFileSync(join(target, "node_modules/@biomejs/biome/package.json"), "utf8")).version;
    } catch {
      return "";
    }
  })();
  if (adopt && (cfg.files?.ignore || cfg.organizeImports || /schemas\/1\./.test(cfg.$schema ?? "") || installed.startsWith("1."))) return "manual";
  cfg.files ??= {};
  cfg.files.includes ??= ["**"];
  const added = [...(adopt ? BIOME_ADOPT_IGNORES : BIOME_IGNORES), ...extra].filter((g) => !cfg.files.includes.includes(g));
  cfg.files.includes.push(...added);
  if (!adopt) {
    cfg.overrides ??= [];
    if (!cfg.overrides.some((o) => o.includes?.some((g) => SHADCN_A11Y.includes(g)))) {
      cfg.overrides.push(BIOME_OVERRIDE);
      added.push("overrides(shadcn label.tsx·input-group.tsx a11y 3개 끔)");
    }
  }
  if (added.length && !dryRun) writeFileSync(p, `${JSON.stringify(cfg, null, text.match(/^([ \t]+)"/m)?.[1] ?? "\t")}\n`);
  return added;
}

// turbo 2.11.5부터 AI 에이전트가 turbo를 실행하면 루트 AGENTS.md에 규칙 블록을 쓰고 "커밋해 두라"고 지시한다(agentGuidance).
// 커밋 규칙과 부딪히므로 끈다. 2.11.4 이하는 이 키를 모르는 키로 거부하므로, 설치된 turbo의 schema.json에 키가 있을 때만 넣는다.
// ponytail: Better-T-Stack turbo.json처럼 "$schema" 줄이 있을 때만 그 뒤에 한 줄을 끼운다(키 순서와 포맷 유지).
// 반환: 넣었으면 "added", 넣어야 하는데 자리를 못 찾았으면(주석이 든 turbo.json, "$schema" 없음) "manual", 할 일이 없으면 null.
export function ensureTurboAgentGuidance(target, { dryRun = false } = {}) {
  const p = join(target, "turbo.json");
  const schema = join(target, "node_modules/turbo/schema.json");
  if (!existsSync(p) || !existsSync(schema) || !readFileSync(schema, "utf8").includes('"agentGuidance"')) return null;
  const text = readFileSync(p, "utf8");
  try {
    if ("agentGuidance" in JSON.parse(text)) return null;
  } catch {
    return "manual";
  }
  const next = text.replace(/^([ \t]*)"\$schema"[^\r\n]*,(\r?\n)/m, '$&$1"agentGuidance": false,$2');
  // 중첩 객체의 "$schema" 줄 뒤에 들어가면 turbo가 모르는 키로 거부하므로 최상위에 들어갔을 때만 쓴다.
  let top = false;
  try {
    top = JSON.parse(next).agentGuidance === false;
  } catch {}
  if (!top) return "manual";
  if (!dryRun) writeFileSync(p, next);
  return "added";
}

// turbo의 엄격 환경 변수 모드는 프록시 변수를 작업에 넘기지 않는다(2.11.7 실측: HTTPS_PROXY가 작업 안에서 비어 있음).
// 프록시 뒤(회사망, Codex 샌드박스)에서 빌드의 next/font/google 받기가 실패하므로 globalPassThroughEnv에 넣는다. 통과 변수는 캐시 해시에 들어가지 않는다.
// 이미 globalPassThroughEnv가 있으면 사용자 목록이라 고치지 않고, 프록시 변수가 빠졌으면 "manual"로 알린다. 반환은 ensureTurboAgentGuidance와 같다.
export const TURBO_PROXY_ENV = ["HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "http_proxy", "https_proxy", "no_proxy"];
export function ensureTurboProxyEnv(target, { dryRun = false } = {}) {
  const p = join(target, "turbo.json");
  if (!existsSync(p)) return null;
  const text = readFileSync(p, "utf8");
  let cfg;
  try {
    cfg = JSON.parse(text);
  } catch {
    return "manual";
  }
  if ("globalPassThroughEnv" in cfg) return TURBO_PROXY_ENV.every((v) => cfg.globalPassThroughEnv?.includes?.(v)) ? null : "manual";
  const next = text.replace(/^([ \t]*)"\$schema"[^\r\n]*,(\r?\n)/m, `$&$1"globalPassThroughEnv": ${JSON.stringify(TURBO_PROXY_ENV)},$2`);
  let top = false;
  try {
    top = JSON.stringify(JSON.parse(next).globalPassThroughEnv) === JSON.stringify(TURBO_PROXY_ENV);
  } catch {}
  if (!top) return "manual";
  if (!dryRun) writeFileSync(p, next);
  return "added";
}

// Better-T-Stack의 build 출력(.next/**)에는 개발 서버가 쓰는 .next/dev도 들어 있다. 빌드 캐시를 되돌릴 때 도는 개발 서버의 파일을 옛것으로
// 덮어 화면이 404나 옛 코드로 보이고(2026-12-31 실측), 캐시도 그만큼 커진다. 반환은 ensureTurboAgentGuidance와 같다.
export function ensureTurboDevOutput(target, { dryRun = false } = {}) {
  const p = join(target, "turbo.json");
  if (!existsSync(p)) return null;
  const text = readFileSync(p, "utf8");
  const next = text.replace(/"outputs"\s*:\s*\[[^\]]*\]/g, (out) => {
    if (!out.includes('".next/**"') || out.includes('"!.next/dev/**"')) return out;
    const at = out.includes('"!.next/cache/**"') ? '"!.next/cache/**"' : '".next/**"';
    return out.replace(at, `${at}, "!.next/dev/**"`);
  });
  if (next === text) return null;
  if (!dryRun) writeFileSync(p, next);
  return "added";
}

const TURBO_PROXY_MANUAL = `turbo.json globalPassThroughEnv에 ${TURBO_PROXY_ENV.join(", ")}를 직접 더하세요 (프록시 뒤에서 빌드가 글꼴을 받게)`;
const TURBO_MANUAL = 'turbo.json에 "agentGuidance": false를 직접 추가하세요 (turbo가 AGENTS.md에 규칙 블록을 쓰지 않게)';

// adopt: 프로젝트의 ESLint가 벤더 스킬(upstream 원본)과 하네스 스크립트까지 검사하면 설치만으로 `lint`가 실패한다.
// 고쳐 쓰면 skills-lock.json의 contentHash와 템플릿 원본에서 어긋나므로 globalIgnores로 뺀다.
// shortcut: create-next-app 16 flat config처럼 `globalIgnores([`가 있을 때만 그 배열 앞에 넣는다. 다른 모양은 "manual"로 알린다.
// 반환: 더한 패턴(이미 다 있으면 []), 넣을 자리를 못 찾았으면 "manual", ESLint 설정이 없으면 null.
export const ESLINT_IGNORES = [".agents/**", ...ADOPT_SCRIPTS.map((s) => `scripts/${s}.mjs`), "scripts/dev-cycle/**", "e2e/rig.mjs"];
export function ensureEslintIgnores(target, { dryRun = false } = {}) {
  const name = ["mjs", "js", "cjs", "ts", "mts", "cts"].map((x) => `eslint.config.${x}`).find((f) => existsSync(join(target, f)));
  if (!name) {
    const legacy =
      readdirSync(target).some((f) => /^\.eslintrc(\.|$)/.test(f)) ||
      "eslintConfig" in JSON.parse(readFileSync(join(target, "package.json"), "utf8"));
    return legacy ? "manual" : null;
  }
  const p = join(target, name);
  const text = readFileSync(p, "utf8");
  const added = ESLINT_IGNORES.filter((g) => !text.includes(`"${g}"`) && !text.includes(`'${g}'`));
  if (!added.length) return [];
  const m = text.match(/globalIgnores\(\s*\[(\r?\n[ \t]*)?/);
  if (!m) return "manual";
  const sep = m[1] ?? " ";
  if (!dryRun) writeFileSync(p, text.replace(m[0], `${m[0]}${added.map((g) => `"${g}",${sep}`).join("")}`));
  return added;
}
const ESLINT_MANUAL = `ESLint 설정에 무시 경로(${ESLINT_IGNORES.join(", ")})를 직접 추가하세요 (벤더 스킬과 하네스 스크립트를 검사하면 lint가 실패한다)`;

// adopt에서 프로젝트 Biome이 검사하지 않게 할 하네스·벤더 파일(설치기가 복사하고 Biome 형식이 그 프로젝트와 다를 수 있다).
const BIOME_ADOPT_IGNORES = ["!.agents", "!.claude", "!.codex", "!skills-lock.json", "!skills.manifest.json", "!.dev-cycle.json", "!tasks", ...ADOPT_SCRIPTS.map((s) => `!scripts/${s}.mjs`), "!scripts/dev-cycle", "!e2e/rig.mjs"];
const adoptBiomeWarning = (target, biome) =>
  biome === "manual" || (biome === null && existsSync(join(target, "biome.jsonc")))
    ? [`경고: Biome 설정의 검사 대상에서 하네스·벤더 파일(${BIOME_ADOPT_IGNORES.map((g) => g.slice(1)).join(", ")})을 직접 빼세요 (그대로 두면 설치만으로 lint가 실패한다)`]
    : [];
const jsoncWarning = (target, biome) =>
  biome === null && existsSync(join(target, "biome.jsonc"))
    ? [`경고: biome.jsonc에 files.includes(${BIOME_IGNORES.join(", ")})와 overrides(${SHADCN_A11Y.join(", ")}: a11y 3개 끔)를 직접 추가하세요`]
    : [];

// 프로젝트의 Biome 형식이 템플릿과 다르면 하네스 파일을 고쳐 쓰지 않고 검사에서 뺀다. 고쳐 쓰면 다시 설치하거나 올릴 때마다
// 프로젝트가 고친 파일로 보인다. 형식이 같으면(Better-T-Stack 기본값) 빼지 않는다
const HARNESS_FILE = /^(?:scripts\/|skills\.manifest\.json$)/;
function harnessIgnores(target) {
  const bin = join(target, "node_modules/.bin/biome");
  const files = templateFiles().filter((f) => HARNESS_FILE.test(f) && existsSync(join(target, f)));
  if (!existsSync(bin) || !files.length) return [];
  const r = run(bin, ["format", "--no-errors-on-unmatched", ...files], { cwd: target });
  return r.status !== 0 && /would have printed|Formatter would/i.test(`${r.stdout}${r.stderr}`)
    ? [...new Set(files.map((f) => `!${f.replace(/^(scripts\/dev-cycle)\/.*/, "$1")}`))]
    : [];
}

export function formatWithBiome(target, rels) {
  const bin = join(target, "node_modules/.bin/biome");
  const hasConfig = existsSync(join(target, "biome.json")) || existsSync(join(target, "biome.jsonc"));
  if (!hasConfig || !existsSync(bin) || rels.length === 0) return "건너뜀";
  const check = () => run(bin, ["check", "--write", "--no-errors-on-unmatched", ...rels], { cwd: target });
  let r = check();
  // 생성기의 biome.json이 설치된 Biome보다 옛 규칙 이름을 쓰면 설정을 읽지 못한다(예: Better-T-Stack 3.47.0의
  // nursery.useSortedClasses, Biome 2.6.2에서 useTailwindSortedClasses). 생성기는 고치지 않고 Biome 공식 migrate로 설정만 맞춘다.
  let migrated = false;
  if (r.status !== 0 && /biome\.jsonc?:\d+:\d+ deserialize/.test(`${r.stdout}${r.stderr}`)) {
    migrated = run(bin, ["migrate", "--write"], { cwd: target }).status === 0;
    if (migrated) r = check();
  }
  if (r.status === 0) return migrated ? "적용 (biome migrate로 biome.json을 설치된 Biome 판에 맞춤)" : "적용";
  return `경고 — biome check 실패: ${`${r.stdout}${r.stderr}`.trim().split("\n")[0]}`;
}

export function main(argv) {
  const flags = new Set();
  const args = [];
  const pass = [];
  const own = {};
  for (let i = 0; i < argv.length; i++) {
    if (VALUE_FLAGS.has(argv[i])) pass.push(argv[i], argv[++i] ?? "");
    else if (OWN_VALUE_FLAGS.has(argv[i])) own[argv[i].slice(2)] = argv[++i] ?? "";
    else if (argv[i].startsWith("--")) flags.add(argv[i]);
    else args.push(argv[i]);
  }
  if (flags.has("--help")) {
    console.log(USAGE);
    return 0;
  }
  // 모르는 플래그를 버리면 오타(--dif, --skip-skill)가 실제 설치가 된다. 값 플래그의 = 형식은 아래에서 따로 알린다.
  const unknown = [...flags].filter((f) => !BOOL_FLAGS.has(f) && !/^--(brain|simplicity|ui-skill|matt|optional|project-type|legacy|default-branch)=/.test(f));
  if (unknown.length) {
    console.error(`모르는 옵션: ${unknown.join(" ")}\n${USAGE}`);
    return 1;
  }
  if (args.length !== 1) {
    console.error(USAGE);
    return 1;
  }
  // 유형과 적용 방식: --adopt는 운영 중인 Next.js(operating)에만, --legacy는 전환(migration)에만 쓴다.
  // 이미 adopt로 설치한 프로젝트는 --adopt 없이 다시 실행해도 adopt로 본다(Better-T-Stack 파일이 섞이지 않게).
  let adopted = false;
  let recordedType;
  let recordedUi;
  try {
    const cfg = JSON.parse(readFileSync(join(resolve(args[0]), ".dev-cycle.json"), "utf8"));
    adopted = cfg.adopt === true;
    recordedType = cfg.projectType;
    recordedUi = cfg.uiSkill;
  } catch {}
  const adopt = flags.has("--adopt") || adopted;
  const projectType = own["project-type"] ?? (adopt ? "operating" : undefined);
  const ownError = [...flags].some((f) => /^--(project-type|legacy|default-branch)=/.test(f))
    ? "사용법: --project-type <유형>, --legacy <경로>처럼 = 없이 띄어 쓴다"
    : projectType !== undefined && !PROJECT_TYPES.includes(projectType)
      ? `사용법: --project-type ${PROJECT_TYPES.join("|")}`
      : adopt && projectType !== "operating"
        ? "--adopt는 운영 중인 Next.js 프로젝트(--project-type operating)에만 쓴다"
        : "legacy" in own && projectType !== "migration"
          ? "--legacy는 전환(--project-type migration)에서만 쓴다"
          : null;
  if (ownError) {
    console.error(ownError);
    return 1;
  }
  // 고르는 값은 복사하기 전에 템플릿 매니페스트로 확인한다.
  // argv 전체를 넘겨 --brain=x 같은 잘못된 형식도 잡는다(pass에는 들어가지 않는다).
  const picked = readChoices(argv, JSON.parse(readFileSync(join(FILES_DIR, "skills.manifest.json"), "utf8")));
  if (picked.error) {
    console.error(picked.error);
    return 1;
  }
  const choices = ["brain", "simplicity", "uiSkill"].filter((k) => k in picked).map((k) => `${k} ${[].concat(picked[k]).join(",")}`);
  // 고른 UI 스킬(기록이 없으면 impeccable. skills-setup의 unset). 다음 할 일 안내만 바꾼다
  // 스킬마다 할 일은 매니페스트 uiSkills.<이름>.next에 둔다(새 UI 스킬을 더해도 이 파일은 그대로다)
  const manifest = JSON.parse(readFileSync(join(FILES_DIR, "skills.manifest.json"), "utf8"));
  const uiSkills = [].concat(picked.uiSkill ?? recordedUi ?? "impeccable").filter((n) => n !== "none");
  const uiNext = uiSkills.flatMap((n) => manifest.uiSkills?.[n]?.next ?? []);
  // realpath: 대상이 심볼릭 링크로 연결된 경로(예: macOS의 /tmp)면 node가 하위 프로세스로 실행하는
  // 스크립트의 import.meta.url과 argv 경로가 달라져 CLI 진입점 판별이 어긋난다. 실재 경로로 고정한다.
  const abs = resolve(args[0]);
  let target = abs;
  try {
    target = realpathSync(abs);
  } catch {}
  const pre = preflight(target, process.platform, process.versions.node, { adopt });
  // 기존 코드 경로는 프로젝트 기준 상대 경로로 기록한다(폴더를 함께 옮겨도 맞게). 안내용이고 스크립트가 쓰지 않는다.
  let legacy;
  if ("legacy" in own) {
    const from = resolve(own.legacy);
    if (!own.legacy || !existsSync(from) || !statSync(from).isDirectory()) pre.errors.push(`--legacy 경로가 폴더가 아니다: ${own.legacy}`);
    else if (realpathSync(from) === target) pre.errors.push("--legacy는 새 프로젝트가 아닌 기존 코드 폴더다");
    else legacy = relative(target, realpathSync(from));
  }
  const defaultBranch = own["default-branch"];
  if (defaultBranch !== undefined && run("git", ["rev-parse", "--verify", "--quiet", `refs/heads/${defaultBranch}`], { cwd: target }).status !== 0)
    pre.errors.push(`--default-branch 브랜치가 없다: ${defaultBranch} (커밋이 있는 로컬 브랜치여야 한다)`);
  for (const w of pre.warnings) console.log(`경고: ${w}`);
  if (pre.errors.length) {
    for (const e of pre.errors) console.error(`오류: ${e}`);
    return 1;
  }
  const project = [
    ...(projectType ? [`projectType ${projectType}`] : []),
    ...(adopt ? ["adopt"] : []),
    ...(legacy ? [`legacy.path ${legacy}`] : []),
    ...(defaultBranch ? [`defaultBranch ${defaultBranch}`] : []),
  ];
  const diff = flags.has("--diff");
  const operating = (projectType ?? recordedType) === "operating";
  // 다른 판 위에는 --upgrade로만 올린다. --diff만 주면 지금처럼 차이를 보여 준다
  const runner = join(target, "scripts/dev-cycle.mjs");
  const other = existsSync(runner) && !readFileSync(runner).equals(readFileSync(join(FILES_DIR, "scripts/dev-cycle.mjs")));
  let raised = null;
  if (flags.has("--upgrade")) {
    try {
      raised = upgrade(target, { dryRun: diff, adopt, operating });
    } catch (e) {
      raised = { error: `올리다 멈췄다: ${e.message}${diff ? "" : " → 하네스가 반쯤 바뀌었을 수 있다. git checkout -- . 로 되돌리고 원인을 고친 뒤 다시 한다(새로 생긴 파일은 남아도 된다)"}` };
    }
    if (raised.error) {
      console.error(`오류: ${raised.error}`);
      return 1;
    }
    console.log(raised.lines.join("\n"));
  } else if (other && !diff) {
    console.error(`오류: ${OTHER_VERSION}`);
    return 1;
  }
  // 올릴 때는 앱 폴더에 파일을 더하지 않는다. 바꾸기로 한 파일은 위에서 알렸으니 미리 보기에서 차이를 되풀이하지 않는다
  const files = copyFiles(target, { diff, adopt, operating: operating || raised !== null });
  if (diff && raised) files.kept = files.kept.filter((k) => !raised.replaced.includes(k.rel));
  // early: 옮겨 둔 프로토타입(prototype/)은 참고 자료라 Biome 검사에서 뺀다.
  const biomeExtra = projectType === "early" ? ["!prototype"] : [];
  const kept = files.kept.map((k) => k.rel).join(", ") || "없음";
  if (diff) {
    // 미리 보기: 파일을 쓰지 않고 차이와 더할 항목만 보여 준다.
    const biome = ensureBiomeConfig(target, { dryRun: true, extra: adopt ? [] : biomeExtra, adopt });
    const turbo = adopt ? null : ensureTurboAgentGuidance(target, { dryRun: true });
    const proxy = adopt ? null : ensureTurboProxyEnv(target, { dryRun: true });
    const devOutput = ensureTurboDevOutput(target, { dryRun: true });
    const playwright = ensurePlaywright(target, { dryRun: true });
    const eslint = adopt ? ensureEslintIgnores(target, { dryRun: true }) : null;
    const hook = ensureClaudeHook(target, { dryRun: true });
    const gitHook = ensureGitHook(target, { dryRun: true });
    console.log([
      `파일: 복사 예정 ${files.copied.join(", ") || "없음"}, 덧붙임 예정 ${files.appended.join(", ") || "없음"}, 동일 ${files.same.length}, 유지(템플릿과 다름) ${kept}`,
      ...files.kept.map((k) => k.diff),
      ...files.filled.map((f) => `${f}: 설치기가 채움, 유지`),
      ...files.owned.map((f) => `${f}: 프로젝트가 채우는 파일, 유지(옮기지 않는다)`),
      `package.json scripts 추가 예정: ${addScripts(target, { dryRun: true, adopt }).join(", ") || "없음"}`,
      ...(playwright ? [`의존성 추가 예정: ${playwright}`] : []),
      `.gitignore 추가 예정: ${ensureGitignore(target, { dryRun: true, adopt }).join(", ") || "없음"}`,
      `biome.json 추가 예정: ${Array.isArray(biome) ? biome.join(", ") || "없음" : "없음"}`,
      ...(adopt ? adoptBiomeWarning(target, biome) : jsoncWarning(target, biome)),
      `turbo.json 추가 예정: ${[turbo === "added" && '"agentGuidance": false', proxy === "added" && "globalPassThroughEnv(프록시 변수)", devOutput === "added" && "build 출력에서 .next/dev 빼기"].filter(Boolean).join(", ") || "없음"}`,
      ...(Array.isArray(eslint) ? [`ESLint 무시 추가 예정: ${eslint.join(", ") || "없음"}`] : []),
      ...(eslint === "manual" ? [`경고: ${ESLINT_MANUAL}`] : []),
      `.claude/settings.json 추가 예정: ${hook ? "훅(scripts/load-keys.mjs, scripts/dev-cycle.mjs hook)" : "없음"}`,
      ...(hook === null ? [`경고: ${HOOK_MANUAL}`] : []),
      ...gitHookLines(gitHook, true),
      ...(turbo === "manual" ? [`경고: ${TURBO_MANUAL}`] : []),
      ...(proxy === "manual" ? [`경고: ${TURBO_PROXY_MANUAL}`] : []),
      ...(choices.length ? [`.dev-cycle.json 기록 예정: ${choices.join(", ")} (고르지 않은 설치본 정리는 반영할 때 skills-setup이 한다)`] : []),
      ...(project.length ? [`.dev-cycle.json 기록 예정: ${project.join(", ")}`] : []),
      raised ? "미리 보기라 파일을 쓰지 않았다. 올리려면 같은 명령을 --diff 없이 실행한다" : "미리 보기라 파일을 쓰지 않았다. 템플릿의 새 판으로 올리려면 --upgrade(미리 보기는 --upgrade --diff)",
    ].join("\n"));
    return 0;
  }
  const links = linkSkills(target);
  const dc = files.copied.includes(".dev-cycle.json") ? configureDevCycle(target, { adopt }) : null;
  // 유형·기존 코드 경로는 다시 실행해도 기록한다. adopt의 경로(areas)는 새로 복사한 .dev-cycle.json에만 넣는다.
  if (project.length) recordProject(target, { projectType, adopt, legacy, defaultBranch });
  // --skip-skills여도 선택값은 기록한다. 나중에 pnpm skills:setup이 그 값을 설치한다.
  if (choices.length) recordChoices(target, picked);
  const scripts = addScripts(target, { adopt });
  const gitignore = ensureGitignore(target, { adopt });
  const biomeConfig = ensureBiomeConfig(target, { extra: adopt ? [] : biomeExtra, adopt });
  if (!adopt && Array.isArray(biomeConfig)) {
    const more = harnessIgnores(target);
    if (more.length) biomeConfig.push(...ensureBiomeConfig(target, { extra: more }));
  }
  const turbo = adopt ? null : ensureTurboAgentGuidance(target);
  const proxy = adopt ? null : ensureTurboProxyEnv(target);
  const devOutput = ensureTurboDevOutput(target);
  const eslint = adopt ? ensureEslintIgnores(target) : null;
  const hook = ensureClaudeHook(target);
  const gitHook = ensureGitHook(target);
  // --skip-skills는 네트워크로 받는 것을 모두 건너뛴다
  const playwright = ensurePlaywright(target, { dryRun: flags.has("--skip-skills") });
  const toFormat = [
    ...files.copied.filter((f) => /\.(mjs|js|json)$/.test(f) && !HARNESS_FILE.test(f)),
    ...(raised || scripts.length || playwright === "added" ? ["package.json"] : []),
    // 올리면서 값을 옮겨 적은 설정. JSON.stringify는 짧은 배열도 펼쳐 적는다
    ...(raised ? [".dev-cycle.json", "skills.manifest.json"] : []),
    ...(Array.isArray(biomeConfig) && biomeConfig.length && !adopt ? ["biome.json"] : []),
    // 더한 globalPassThroughEnv는 한 줄이라 80자를 넘는다. 포맷하지 않으면 갱신 반영 뒤 lint가 실패한다
    ...(turbo === "added" || proxy === "added" || devOutput === "added" ? ["turbo.json"] : []),
  ];
  const biome = adopt ? "건너뜀 (adopt: 프로젝트의 포맷 도구를 따른다)" : formatWithBiome(target, toFormat);
  const agents = run(process.execPath, [join(target, "scripts/sync-agents.mjs")], { cwd: target });
  // 스킬·플러그인·OMX 설치와 전역 도구 안내는 프로젝트에 복사한 스크립트가 한다. 팀원도 pnpm skills:setup으로 같은 것을 한다.
  const skipSkills = flags.has("--skip-skills") ? "--skip-skills" : null;
  const skills = skipSkills
    ? null
    : run(process.execPath, [join(target, "scripts/skills-setup.mjs"), ...(flags.has("--with-global") ? ["--with-global"] : []), ...pass], {
        cwd: target,
        stdio: "inherit",
      });

  const out = [
    `파일: 복사 ${files.copied.length}, 덧붙임 ${files.appended.join(", ") || "없음"}, 동일 ${files.same.length}, 유지(템플릿과 다름) ${kept}`,
    ...files.filled.map((f) => `${f}: 설치기가 채움, 유지`),
    ...files.owned.map((f) => `${f}: 프로젝트가 채우는 파일, 유지(옮기지 않는다)`),
    `스킬 링크: 생성 ${links.created.join(", ") || "없음"}${links.conflicts.length ? `, 충돌 ${links.conflicts.join(", ")} (직접 확인)` : ""}`,
    ...(dc ? [`.dev-cycle.json: 기본 브랜치 ${dc.defaultBranch}, commands ${Object.keys(dc.commands).join(", ") || "없음"}`] : []),
    ...(choices.length ? [`.dev-cycle.json 기록: ${choices.join(", ")}`] : []),
    ...(project.length ? [`.dev-cycle.json 기록: ${project.join(", ")}`] : []),
    `package.json scripts 추가: ${scripts.join(", ") || "없음"}`,
    ...(playwright === "added" ? ["의존성: @playwright/test 추가(사용 시나리오와 화면 찍기)"] : playwright ? [`경고: @playwright/test가 없다 → ${playwright}`] : []),
    ...(gitignore.length ? [`.gitignore: ${gitignore.join(", ")} 추가`] : []),
    ...(Array.isArray(biomeConfig) && biomeConfig.length ? [`biome.json 추가: ${biomeConfig.join(", ")}`] : []),
    ...(adopt ? adoptBiomeWarning(target, biomeConfig) : jsoncWarning(target, biomeConfig)),
    ...(turbo === "added" ? ['turbo.json: "agentGuidance": false 추가 (turbo가 AGENTS.md에 규칙 블록을 쓰지 않게)'] : []),
    ...(turbo === "manual" ? [`경고: ${TURBO_MANUAL}`] : []),
    ...(proxy === "added" ? [`turbo.json: globalPassThroughEnv에 ${TURBO_PROXY_ENV.join(", ")} 추가 (프록시 뒤에서 빌드가 글꼴을 받게)`] : []),
    ...(proxy === "manual" ? [`경고: ${TURBO_PROXY_MANUAL}`] : []),
    ...(devOutput === "added" ? ['turbo.json: build 출력에서 .next/dev를 뺌 (빌드 캐시가 개발 서버 파일을 덮지 않게)'] : []),
    ...(Array.isArray(eslint) && eslint.length ? [`ESLint 무시 추가: ${eslint.join(", ")} (벤더 스킬과 하네스 스크립트는 프로젝트 lint에서 뺀다)`] : []),
    ...(eslint === "manual" ? [`경고: ${ESLINT_MANUAL}`] : []),
    ...(hook ? [".claude/settings.json: 훅 추가(scripts/load-keys.mjs: 이미지 생성 키를 세션에 불러온다. scripts/dev-cycle.mjs hook: 지금 상태를 알리고, 사용자의 말과 눈의 판정을 남기고, 이름으로 프로세스를 끄는 명령과 확인하지 않은 채 끝내는 것을 막는다). 세션을 새로 열어야 돈다"] : []),
    ...(hook === null ? [`경고: ${HOOK_MANUAL}`] : []),
    ...gitHookLines(gitHook, false),
    `biome 포맷: ${biome}`,
    `에이전트 생성물(Codex·Antigravity): ${`${agents.stdout}${agents.stderr}`.trim().split("\n").join("; ")}`,
    skills === null
      ? `스킬·플러그인: 건너뜀 (${skipSkills}) → 나중에 pnpm skills:setup`
      : `스킬·플러그인: ${skills.status === 0 ? "위 skills-setup 결과 참고" : `실패 (exit ${skills.status}) → 위 출력을 보고 pnpm skills:setup으로 다시 실행`}`,
    "다음 할 일:",
    ...(raised
      ? [
          "  1. git diff로 바뀐 것을 보고, 위에 \"프로젝트가 고쳤던 파일\"로 나온 것은 필요한 내용만 다시 넣는다",
          "  2. pnpm dev-cycle check --all이 통과하는지 본다. 원래 있던 지적이면 고치지 않고 적어 둔다",
          "  3. 커밋한다. 제목 예: chore: 프로킷 하네스를 새 판으로 올림",
          "  4. 새 에이전트 세션을 연다",
        ]
      : operating
        ? [
            "  1. 설치 결과를 지금 브랜치에 커밋한다(기존 코드는 바꾸지 않았다). push와 병합은 사용자가 정한다",
            ...(adopt ? [] : ["     pnpm check는 앱 코드의 포맷을 바꾸므로 돌리지 않는다. 기존 코드의 지적은 정밀 분석 뒤 Task로 다룬다"]),
            "  2. 새 에이전트 세션을 열어 정밀 분석부터 한다 (docs/first-request.md)",
            ...(adopt ? ["  3. 정밀 분석 뒤 .dev-cycle.json의 areas와 commands를 프로젝트 구조에 맞춘다"] : []),
          ]
        : [
            "  1. 첫 마이그레이션(README 설치한 뒤 1번)까지 마치고, pnpm check로 Better-T-Stack이 만든 코드의 포맷을 한 번 정리해 pnpm exec biome check .가 exit 0인지 본 뒤 기본 브랜치에 커밋한다",
            "  2. 새 에이전트 세션을 열어 스킬과 에이전트를 불러온다. 처음 열 때 폴더를 신뢰해야 한다(Claude는 project 플러그인과 훅, Codex는 .codex/agents와 /hooks의 훅, Antigravity는 .agents/, Grok Build는 grok --trust)",
            ...uiNext.map((line) => `  3. ${line}`),
            "  4. 첫 요청을 말한다. 무엇을 만들지 아직 흐리면 \"기획부터 해줘\"라고 한다. PRD, 용어집, 설계, 진행 계획을 차례로 함께 쓴다",
          ].map((line, i) => line.replace(/^ {2}\d+\./, `  ${i + 1}.`))),
    ...(picked.simplicity === "caveman" ? ["  - caveman 응답 압축은 /caveman(Codex $caveman)으로 켜고 \"stop caveman\"으로 끈다. 대화 응답에만 쓴다"] : []),
    ...(picked.optional.includes("i-have-adhd") ? ["  - i-have-adhd는 /i-have-adhd(Codex $i-have-adhd)로 켜고 \"stop adhd mode\"로 끈다. 대화 응답에만 쓴다"] : []),
  ];
  console.log(out.join("\n"));
  if (skills && skills.status !== 0) return 2;
  return agents.status === 0 ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
