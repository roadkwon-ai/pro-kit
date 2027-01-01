// 이미 설치한 프로젝트의 하네스를 이 템플릿 판으로 올린다(install.sh <프로젝트> --upgrade. --diff를 붙이면 미리 보기).
// 하네스가 주인인 파일은 통째로 바꾸고 없어진 파일은 지운다. 깨끗한 git 상태에서만 하므로 프로젝트가 고쳤던 내용은 git에 남는다.
// 그런 파일은 목록으로 알려, 필요한 내용만 다시 넣게 한다. prokit-next-neon과 prokit-next-supabase에서 내용이 같다.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { DEFAULTS, legacyAreas } from "./files/scripts/dev-cycle/core.mjs";
import { mergeCodexHooks } from "./files/scripts/skills-setup.mjs";
import { ADOPT_AREAS, FILES_DIR, FILLED, MERGE_MD, OWNED, sourceOf, TEMPLATE_DIR, templateFiles, walk } from "./install.mjs";

// 지금 템플릿에 없는 하네스 파일. 프로젝트가 고쳤어도 지운다(고쳤던 파일로 알린다). 다른 옛 파일은 템플릿 이력과 경로, 내용이 모두 같을 때만 지운다
const RETIRED = new RegExp(
  `^(?:${[
    "docs/dev-workflow\\.md",
    "scripts/(?:delegation|resource-guard)\\.mjs",
    "\\.agents/skills/(?:prokit-verify|prokit-skills-assign|bts-(?:api|db|deploy|dev-cycle|skills-update|ui|verify|web))/.*",
    "\\.agents/skills/prokit-dev-cycle/references/(?:brains/(?:README|agent-skills|compound-engineering|gstack|mattpocock|none|oh-my|openspec|pstack|spec-kit|superpowers)|delegation|execution-efficiency|process-routing|project-plan|reuse-design)\\.md",
    "\\.agents/skills/prokit-api/references/ownership-test\\.md",
    "\\.claude/agents/(?:prokit-(?:ui-builder|api-builder|db-builder|implementer|runtime-checker)|specialist-reviewer|bts-(?:implementer|reviewer))\\.md",
  ].join("|")})$`,
);
const MANIFEST = "skills.manifest.json";
const IGNORE_FILE = ".vercelignore";
const BLOCK = /<!-- (?:prokit|bts)-template:start -->[\s\S]*?<!-- (?:prokit|bts)-template:end -->/;
// 1판의 훅 하위 명령
const OLD_HOOK = /dev-cycle\.mjs"? (?:edit-guard|shell-guard|skill-log|shell-log|compact-log|agent-start|agent-stop)$/;
// 1판 템플릿의 경로 규칙. 그대로면 새 판의 기본값을 쓴다
const V1_AUTH = "^(packages/auth/|apps/web/src/app/api/auth/|apps/web/src/lib/auth-client\\.ts$|apps/web/src/(proxy|middleware|services|context|env\\.server)\\.ts$|packages/api/src/(index|context)\\.ts$|packages/db/src/schema/auth\\.ts$|(.*/)?\\.env\\.schema$)";
// 1판 adopt의 짐작 규칙. 그대로면 새 판의 adopt 경로를 쓴다
const V1_ADOPT = {
  db: "(^|/)(prisma|drizzle|migrations)/|(^|/)schema\\.prisma$",
  server: "(^|/)(src/)?(app|pages)/api/|(^|/)(server|trpc)/",
  ui: "(^|/)(src/)?(app|pages|components|styles)/",
};
const DROPPED = ["rules", "authPaths", "todoPath", "workflowDoc", "ui", "resources"];

const git = (cwd, args, input) => spawnSync("git", args, { cwd, encoding: "utf8", input, maxBuffer: 1 << 28 });
const blobOf = (buf) => createHash("sha1").update(`blob ${buf.length}\0`).update(buf).digest("hex");
// 템플릿 저장소의 맨 위 폴더. zip으로 받았거나 얕게 복제해 이력이 없으면 빈 글이다
const repoTop = () => {
  const r = git(TEMPLATE_DIR, ["rev-parse", "--is-shallow-repository", "--show-toplevel"]).stdout.trim().split("\n");
  return r[0] === "false" ? r[1] : "";
};
// 그 이력에 있는 내용인지. 프로젝트가 고치지 않은 파일은 어느 판이든 여기에 있다. 이력이 없으면 알 수 없다(null)
function knownBlobs(shas) {
  if (!repoTop()) return null;
  const r = git(TEMPLATE_DIR, ["cat-file", "--batch-check=%(objectname) %(objecttype)"], `${shas.join("\n")}\n`);
  return new Set(r.stdout.split("\n").filter((l) => l.endsWith(" blob")).map((l) => l.split(" ")[0]));
}
function knownBlocks(name) {
  const paths = ["neon", "supabase"].flatMap((t) => ["files", "adopt"].map((d) => `templates/prokit-next-${t}/${d}/${name}`));
  const top = repoTop();
  if (!top) return null;
  const seen = new Set();
  for (const path of paths)
    for (const sha of git(top, ["log", "--format=%H", "--", path]).stdout.split("\n").filter(Boolean))
      seen.add(git(top, ["show", `${sha}:${path}`]).stdout.match(BLOCK)?.[0]);
  return seen;
}

// 이 저장소의 이력에서 템플릿이 설치하던 파일의 경로. 경로까지 같아야 템플릿의 파일로 본다(빈 파일이나 우연히 같은 내용을 지우지 않는다)
function pastPaths() {
  const top = repoTop();
  if (!top) return new Set();
  const out = git(top, ["log", "--format=", "--name-only", "--no-renames", "--", "templates"]).stdout;
  return new Set(out.split("\n").map((l) => l.match(/^templates\/[^/]+\/files\/(.+)$/)?.[1]).filter(Boolean));
}

// 바꿀 것을 모두 읽고 확인한 뒤에만 쓴다. 쓰다 멈추면 새 러너와 옛 모듈이 섞여 하네스가 돌지 않는다
export function upgrade(target, { dryRun = false, adopt = false, operating = false } = {}) {
  const at = (rel) => join(target, rel);
  const text = (rel) => readFileSync(at(rel), "utf8");
  const isFile = (rel) => lstatSync(at(rel), { throwIfNoEntry: false })?.isFile() ?? false;
  if (!existsSync(at(".dev-cycle.json"))) return { error: "프로킷을 설치한 프로젝트가 아니다(.dev-cycle.json 없음) → --upgrade 없이 설치한다" };
  let todo;
  try {
    todo = JSON.parse(text(".dev-cycle.json")).todoPath ?? "tasks/todo.md";
  } catch (e) {
    return { error: `.dev-cycle.json을 읽을 수 없다: ${e.message}` };
  }
  if (existsSync(at(".prokit/work.json"))) return { error: "진행 중인 일이 있다 → pnpm dev-cycle status를 보고 먼저 닫는다" };
  if (existsSync(at(todo)) && text(todo).includes("<!-- dev-cycle:start "))
    return { error: "열린 dev-cycle 라운드가 있다 → 그 라운드를 먼저 닫는다(pnpm dev-cycle close)" };
  if (!dryRun && git(target, ["rev-parse", "--verify", "--quiet", "HEAD"]).status !== 0)
    return { error: "커밋이 하나도 없다 → 먼저 커밋한다. 바꾸기 전 모습이 git에 있어야 되돌릴 수 있다" };
  if (!dryRun && git(target, ["status", "--porcelain", "--untracked-files=no"]).stdout.trim())
    return { error: "커밋하지 않은 변경이 있다 → 커밋하거나 치운 뒤 한다. 바꾸기 전 모습이 git에 있어야 프로젝트가 고친 것을 다시 볼 수 있다" };

  // 앱 폴더의 제작 표시 컴포넌트는 처음 설치할 때만 넣는다. 지웠거나 고쳤으면 그대로 둔다
  const mine = templateFiles({ adopt, operating: true }).filter((rel) => !FILLED.has(rel) && !OWNED.has(rel) && !rel.startsWith("docs/adr/"));
  const manifest = raiseManifest(target);
  const whole = mine.filter((rel) => !MERGE_MD.has(rel) && rel !== IGNORE_FILE && rel !== MANIFEST && existsSync(at(rel)) && !readFileSync(at(rel)).equals(readFileSync(sourceOf(rel, adopt))));
  // 배포에서 뺄 목록은 합친다. 프로젝트가 더한 줄(로컬 토큰 파일 등)을 잃으면 그 파일이 배포에 올라간다
  const ignore = mine.includes(IGNORE_FILE) && existsSync(at(IGNORE_FILE)) ? mergeLines(readFileSync(sourceOf(IGNORE_FILE, adopt), "utf8"), text(IGNORE_FILE)) : null;
  const ignored = ignore !== null && ignore !== text(IGNORE_FILE) ? ignore.split("\n").filter((l) => l && !l.startsWith("#") && !text(IGNORE_FILE).split("\n").includes(l)) : null;
  const now = new Set(walk(FILES_DIR));
  const installed = [
    ...[".agents/skills", ".claude/agents"].flatMap((dir) =>
      existsSync(at(dir)) ? walk(at(dir)).filter((f) => /^(?:prokit-|bts-|specialist-reviewer)/.test(f)).map((f) => `${dir}/${f}`) : []),
    ...(existsSync(at("scripts")) ? walk(at("scripts")).map((f) => `scripts/${f}`) : []),
    "docs/dev-workflow.md",
  ].filter((rel) => !now.has(rel) && isFile(rel));
  const blobs = new Map([...whole, ...installed].map((rel) => [rel, blobOf(readFileSync(at(rel)))]));
  const known = knownBlobs([...blobs.values()]);
  const untouched = (rel) => known?.has(blobs.get(rel)) ?? false;
  const past = pastPaths();
  const gone = installed.filter((rel) => RETIRED.test(rel) || (past.has(rel) && untouched(rel)));
  const edited = [...whole, ...gone].filter((rel) => !untouched(rel));
  if (manifest?.edited) edited.push(MANIFEST);

  const blocks = [];
  const label = {};
  const seen = new Set();
  for (const rel of mine.filter((r) => MERGE_MD.has(r) && existsSync(at(r)))) {
    // CLAUDE.md가 AGENTS.md의 링크면 같은 파일이다. 두 번 쓰면 규칙이 통째로 사라진다
    const real = realpathSync(at(rel));
    if (seen.has(real)) continue;
    seen.add(real);
    const cur = text(rel);
    const next = readFileSync(sourceOf(rel, adopt), "utf8").match(BLOCK)[0];
    const old = cur.match(BLOCK)?.[0];
    if (!old && /<!-- (?:prokit|bts)-template:start -->/.test(cur)) return { error: `${rel}의 프로킷 블록에 끝 표시(<!-- prokit-template:end -->)가 없어 어디까지 바꿀지 알 수 없다 → 표시를 넣고 커밋한 뒤 한다` };
    if (!old || old === next) continue;
    blocks.push({ rel, text: cur.replace(BLOCK, () => next) });
    if (knownBlocks(rel)?.has(old)) continue;
    edited.push(rel);
    label[rel] = `${rel}(프로킷 블록)`;
  }
  const names = (rels) => (rels.length ? rels.map((rel) => label[rel] ?? rel).join(", ") : "없음");
  // git이 모르는 파일은 덮으면 되찾을 수 없다
  const tracked = new Set(git(target, ["ls-files", "-z"]).stdout.split("\0"));
  const lost = edited.filter((rel) => !tracked.has(rel));
  const LOST = `프로젝트가 고쳤는데 git이 추적하지 않아, 덮으면 되찾을 수 없는 파일이 있다: ${names(lost)} → 다른 곳에 복사해 두고 지운 뒤 하거나, 커밋한 뒤 한다`;
  if (lost.length && !dryRun) return { error: LOST };
  const raise = (write) => {
    const config = raiseConfig(target, { dryRun: !write, adopt });
    const scripts = raiseScripts(target, { dryRun: !write });
    const hooks = dropOldHooks(target, { dryRun: !write });
    return { config, scripts, hooks };
  };
  let plan;
  try {
    if (existsSync(at(".codex/hooks.json"))) JSON.parse(text(".codex/hooks.json"));
    plan = raise(false);
  } catch (e) {
    return { error: `.dev-cycle.json, package.json, .codex/hooks.json 가운데 읽을 수 없는 것이 있다: ${e.message} → 고친 뒤 한다. 바꾼 것은 없다` };
  }
  // 2026-10 전 판(스킬 이름이 bts-*)의 용어집 이름. 그 뒤 판의 CONTEXT.md는 프로젝트의 다른 문서다
  const glossary = existsSync(at("CONTEXT.md")) && !existsSync(at("GLOSSARY.md")) && gone.some((rel) => /\/bts-/.test(rel));
  const folders = [];
  if (!dryRun) {
    for (const { rel, text: next } of blocks) writeFileSync(at(rel), next);
    if (glossary) renameSync(at("CONTEXT.md"), at("GLOSSARY.md"));
    for (const rel of whole) writeFileSync(at(rel), readFileSync(sourceOf(rel, adopt)));
    if (ignored) writeFileSync(at(IGNORE_FILE), ignore);
    if (manifest?.changed) writeFileSync(at(MANIFEST), `${JSON.stringify(manifest.next, null, "\t")}\n`);
    for (const rel of gone) rmSync(at(rel), { force: true });
    for (const dir of [...new Set(gone.map((rel) => rel.match(/^\.agents\/skills\/([^/]+)/)?.[1]).filter(Boolean))]) {
      if (walk(at(`.agents/skills/${dir}`)).length) continue;
      rmSync(at(`.agents/skills/${dir}`), { recursive: true });
      const link = lstatSync(at(`.claude/skills/${dir}`), { throwIfNoEntry: false });
      if (link?.isSymbolicLink()) rmSync(at(`.claude/skills/${dir}`));
      else if (link) folders.push(`.claude/skills/${dir}`);
    }
    for (const dir of ["brains"]) {
      const p = at(`.agents/skills/prokit-dev-cycle/references/${dir}`);
      if (existsSync(p) && !readdirSync(p).length) rmSync(p, { recursive: true });
    }
    // 1판의 실행 상태(스킬 기록, 감독 기록). git이 무시하는 파일이다. 2판끼리 올릴 때는 전체 확인 기록과 개발 서버 번호를 지킨다
    if (gone.some((rel) => RETIRED.test(rel))) rmSync(at(".prokit"), { recursive: true, force: true });
    raise(true);
    if (existsSync(at(".codex/hooks.json"))) mergeCodexHooks(target);
  }
  // 없어진 명령을 부르는 파일(CI, husky 등). 고치지 않고 알린다
  const callers = git(target, ["grep", "-lE", "scripts/(resource-guard|delegation)\\.mjs|prokit:(resource|original):|(run |pnpm |yarn |npm run )(resource:(check|run|clean)|delegation:)", "--", ":!docs", ":!tasks", ":!package.json", ":!.agents", ":!.claude", ":!.codex", ":!scripts/dev-cycle.mjs", ":!scripts/delegation.mjs", ":!scripts/resource-guard.mjs", ":!skills.manifest.json", ":!AGENTS.md", ":!CLAUDE.md"])
    .stdout.split("\n").filter(Boolean);

  const list = (items) => (items.length ? items.join(", ") : "없음");
  const will = dryRun ? " 예정" : "";
  const replaced = [...blocks.map((b) => b.rel), ...whole, ...(manifest?.changed ? [MANIFEST] : [])];
  return {
    replaced: [...replaced, ...(ignored ? [IGNORE_FILE] : [])],
    lines: [
      `하네스 올리기${dryRun ? "(미리 보기)" : ""}: 바꿈${will} ${replaced.length}개, 지움${will} ${gone.length}개`,
      `  바꿈: ${list([...blocks.map((b) => `${b.rel}의 프로킷 블록`), ...replaced.slice(blocks.length)])}`,
      `  지움: ${list(gone)}`,
      ...(ignored ? [`  ${IGNORE_FILE}: 새 판의 목록에 프로젝트가 더한 줄을 이어 붙임${will}(새로 들어간 줄: ${list(ignored)})`] : []),
      ...(glossary ? [`  CONTEXT.md를 GLOSSARY.md로 옮김${will}. 다른 문서의 링크는 직접 고친다`] : []),
      ...(known ? [] : ["  템플릿 폴더에 git 이력이 없어(zip이나 얕은 복제) 프로젝트가 고친 파일을 가려내지 못했다. 아래에는 바뀐 파일이 모두 나온다"]),
      `  프로젝트가 고쳤던 파일(새 판으로 덮음${will}. 전 내용은 git diff HEAD -- <파일>): ${names(edited)}`,
      ...(lost.length ? [`  경고: ${LOST}`] : []),
      ...(manifest?.own.length ? [`  ${MANIFEST}에 프로젝트가 더한 스킬은 지킴: ${manifest.own.join(", ")}`] : []),
      `  .dev-cycle.json: ${list(plan.config)}`,
      `  package.json 명령: ${list(plan.scripts)}`,
      ...(plan.hooks.length ? [`  .claude/settings.json에서 뺀 옛 훅: ${plan.hooks.join(", ")}`] : []),
      ...(folders.length ? [`  링크가 아니라 폴더라 두었다. 쓰지 않으면 지운다: ${folders.join(", ")}`] : []),
      ...(callers.length ? [`  경고: 없어진 명령을 부르는 파일이 있다. 그 줄을 고친다: ${callers.join(", ")}`] : []),
      ...(existsSync(at(todo)) ? [`  ${todo}는 그대로 둔다. 새 판은 쓰지 않는다. 남은 할 일은 tasks/plan.md의 Task로 옮기거나 지운다`] : []),
    ],
  };
}

const mergeLines = (next, cur) => {
  const have = new Set(next.split("\n"));
  const own = cur.split("\n").filter((l) => l.trim() && !have.has(l));
  return own.length ? `${next.trimEnd()}\n\n${own.join("\n")}\n` : next;
};

// 프로젝트가 매니페스트에 더한 스킬과 묶음은 지킨다. 템플릿의 어느 판에도 없던 이름이다(템플릿이 뺀 스킬은 되살리지 않는다)
const GROUPS = ["optional", "brains", "simplicity", "uiSkills"];
const DROPPED_SKILLS = ["neon-postgres-branches", "neon-postgres-egress-optimizer"];
function raiseManifest(target) {
  const p = join(target, MANIFEST);
  if (!existsSync(p)) return null;
  const cur = JSON.parse(readFileSync(p, "utf8"));
  const now = JSON.parse(readFileSync(join(FILES_DIR, MANIFEST), "utf8"));
  const top = repoTop();
  const path = `${relative(top || TEMPLATE_DIR, TEMPLATE_DIR)}/files/${MANIFEST}`;
  const past = [now];
  for (const sha of top ? git(top, ["log", "--format=%H", "--", path]).stdout.split("\n").filter(Boolean) : [])
    try {
      past.push(JSON.parse(git(top, ["show", `${sha}:${path}`]).stdout));
    } catch {}
  const names = (m) => [...(m.skills ?? []), ...GROUPS.flatMap((g) => Object.values(m[g] ?? {}).flatMap((e) => e.skills ?? []))].flatMap((e) => e.skills ?? []);
  const ours = new Set([...DROPPED_SKILLS, ...past.flatMap((m) => [...names(m), ...(m.mattpocock?.pool ?? [])])]);
  const pick = (keep) => (cur.skills ?? []).map((e) => ({ ...e, skills: (e.skills ?? []).filter(keep) })).filter((e) => e.skills.length);
  const own = pick((n) => !ours.has(n));
  const next = { ...now, skills: [...now.skills, ...own] };
  const bare = { ...cur, skills: pick((n) => ours.has(n)) };
  const added = own.flatMap((e) => e.skills);
  for (const g of GROUPS)
    for (const [name, value] of Object.entries(cur[g] ?? {})) {
      if (past.some((m) => m[g]?.[name])) continue;
      next[g] = { ...next[g], [name]: value };
      bare[g] = Object.fromEntries(Object.entries(bare[g]).filter(([k]) => k !== name));
      added.push(name);
    }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  return { next, own: added, changed: !same(cur, next), edited: !past.some((m) => same(m, bare)) };
}

// 경로 규칙을 영역(areas)으로 바꾸고 쓰지 않는 키를 지운다. 규칙이 새 기본값으로도 같은 파일을 가리키면 적지 않는다
function raiseConfig(target, { dryRun, adopt }) {
  const p = join(target, ".dev-cycle.json");
  const raw = readFileSync(p, "utf8");
  const cfg = JSON.parse(raw);
  const said = [];
  if (!cfg.areas && Array.isArray(cfg.rules) && adopt) {
    const old = Object.entries(legacyAreas(cfg)).filter(([name, src]) => src !== (V1_ADOPT[name] ?? ADOPT_AREAS[name]));
    cfg.areas = { ...ADOPT_AREAS, ...Object.fromEntries(old) };
    said.push(`rules·authPaths를 areas로 옮김${old.length ? `(프로젝트가 정한 것: ${old.map(([name]) => name).join(", ")})` : ""}`);
  } else if (!cfg.areas && Array.isArray(cfg.rules)) {
    const files = git(target, ["ls-files", "-z"]).stdout.split("\0");
    const keep = Object.fromEntries(
      Object.entries(legacyAreas(cfg)).filter(([name, src]) => {
        if (name === "auth" && src === V1_AUTH) return false;
        const [old, next] = [new RegExp(src), new RegExp(DEFAULTS.areas[name])];
        return files.some((f) => old.test(f) && !next.test(f));
      }),
    );
    if (Object.keys(keep).length) {
      cfg.areas = keep;
      said.push(`rules·authPaths를 areas(${Object.keys(keep).join(", ")})로 옮김`);
    }
  }
  const dropped = DROPPED.filter((k) => k in cfg);
  for (const k of dropped) delete cfg[k];
  if (dropped.length) said.push(`지운 키 ${dropped.join(", ")}`);
  const checks = JSON.parse(readFileSync(join(FILES_DIR, ".dev-cycle.json"), "utf8")).checks ?? [];
  if (!adopt && !cfg.checks && checks.length) {
    cfg.checks = checks;
    said.push(`checks 추가(${checks.map((c) => c.name).join(", ")})`);
  }
  if (said.length && !dryRun) writeFileSync(p, `${JSON.stringify(cfg, null, raw.match(/^([ \t]+)"/m)?.[1] ?? "\t")}\n`);
  return said;
}
// 1판이 dev·build 앞에 씌운 자원 감시를 벗기고, 없어진 스크립트를 부르는 부분을 뺀다. 프로젝트가 앞뒤에 붙인 것은 지킨다
const WRAPPED = /\b(?:pnpm|npm|yarn|bun)(?: run)? prokit:(?:resource|original):([\w:-]+)/g;
const GUARDED = /node scripts\/resource-guard\.mjs run\b[^&|;]*? -- /g;
const DEAD = /scripts\/(?:resource-guard|delegation)\.mjs/;
function raiseScripts(target, { dryRun }) {
  const p = join(target, "package.json");
  const raw = readFileSync(p, "utf8");
  const pkg = JSON.parse(raw);
  const s = pkg.scripts ?? {};
  const wrapped = Object.fromEntries(Object.entries(s).filter(([k]) => k.startsWith("prokit:original:")).map(([k, v]) => [k.slice("prokit:original:".length), v]));
  const back = [];
  const gone = [];
  for (const [name, old] of Object.entries(s)) {
    if (/^prokit:(?:original|resource):/.test(name)) {
      delete s[name];
      continue;
    }
    let next = old.replace(GUARDED, "").replace(WRAPPED, (all, n) => (n === name ? (wrapped[n] ?? all) : n in wrapped ? `pnpm run ${n}` : all));
    if (DEAD.test(next)) next = /[|;]/.test(next.replace(/&&/g, "")) ? next : next.split(/\s*&&\s*/).filter((part) => !DEAD.test(part)).join(" && ");
    if (next === old) continue;
    if (next) s[name] = next;
    else delete s[name];
    (next ? back : gone).push(name);
  }
  const said = [...(back.length ? [`자원 감시와 위임 검증을 뺀 원래 명령으로 되돌림 ${back.join(", ")}`] : []), ...(gone.length ? [`뺌 ${gone.join(", ")}`] : [])];
  const left = Object.keys(s).filter((name) => DEAD.test(s[name]));
  if (left.length) said.push(`경고: 없어진 스크립트를 부르는 명령이 남았다. 직접 고친다 ${left.join(", ")}`);
  if (JSON.stringify(pkg) !== JSON.stringify(JSON.parse(raw)) && !dryRun) writeFileSync(p, `${JSON.stringify(pkg, null, raw.match(/^([ \t]+)"/m)?.[1] ?? "  ")}\n`);
  return said;
}
function dropOldHooks(target, { dryRun }) {
  const p = join(target, ".claude/settings.json");
  let cfg;
  try {
    cfg = JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return [];
  }
  const out = [];
  for (const [event, groups] of Object.entries(cfg.hooks ?? {})) {
    if (!Array.isArray(groups)) continue;
    const left = groups
      .map((g) => ({ ...g, hooks: g.hooks?.filter((h) => !OLD_HOOK.test(h.command ?? "") || !out.push(h.command.match(/\S+$/)[0])) }))
      .filter((g) => g.hooks?.length !== 0);
    if (left.length) cfg.hooks[event] = left;
    else delete cfg.hooks[event];
  }
  if (out.length && !dryRun) writeFileSync(p, `${JSON.stringify(cfg, null, 2)}\n`);
  return [...new Set(out)];
}
