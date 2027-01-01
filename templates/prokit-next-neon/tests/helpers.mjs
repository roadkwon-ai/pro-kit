import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadWork } from "../files/scripts/dev-cycle/core.mjs";

export const TEMPLATE = join(dirname(fileURLToPath(import.meta.url)), "..");
export const TEMPLATE_FILES = join(TEMPLATE, "files");

// 하네스만 든 작은 저장소. 명령은 늘 통과하는 린트 하나뿐이라 검사마다 필요한 것을 넣는다
export function makeRepo({ branch = "main", commit = true, name = "dc-", config = {} } = {}) {
  const root = mkdtempSync(join(tmpdir(), name));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
  const write = (rel, content = "x\n") => {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), content);
  };
  git("init", "-q", "-b", branch);
  git("config", "user.email", "test@example.com");
  git("config", "user.name", "test");
  git("config", "core.quotePath", "true");
  const base = JSON.parse(readFileSync(join(TEMPLATE_FILES, ".dev-cycle.json"), "utf8"));
  write(".dev-cycle.json", JSON.stringify({ ...base, commands: { lint: "true" }, checks: [], ...config }, null, "\t"));
  for (const f of ["scripts/dev-cycle.mjs", "scripts/dev-cycle", ".agents/skills/prokit-dev-cycle/references/surfaces.md"]) cpSync(join(TEMPLATE_FILES, f), join(root, f), { recursive: true });
  write(".gitignore", ".prokit/\n.env\n");
  write("README.md");
  if (commit) {
    git("add", "-A");
    git("commit", "-qm", "init");
  }
  const cli = (...args) => spawnSync(process.execPath, ["scripts/dev-cycle.mjs", ...args], { cwd: root, encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: "" } });
  // 훅 하나를 부른다. 답이 있으면 JSON이나 글로 돌려준다
  const hook = (input) => {
    const r = spawnSync(process.execPath, [join(root, "scripts/dev-cycle.mjs"), "hook"], { cwd: tmpdir(), input: typeof input === "string" ? input : JSON.stringify(input), encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
    let out = r.stdout.trim() || null;
    try {
      out = JSON.parse(out);
    } catch {}
    return { code: r.status, out, err: r.stderr.trim() };
  };
  const say = (prompt) => hook({ hook_event_name: "UserPromptSubmit", prompt });
  const work = () => loadWork(root);
  return { root, git, write, cli, hook, say, work, read: (rel) => readFileSync(join(root, rel), "utf8") };
}
export const verdict = (v, findings = []) => JSON.stringify({ verdict: v, findings });
