// 로컬 DB: 테스트 DB를 만들고 마이그레이션을 맞추고, 스키마와 마이그레이션이 어긋났는지 보고, 시험 계정을 지운다. 원격 DB에는 쓰지 않는다
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readJson, STATE_DIR } from "./core.mjs";

const LOCAL_DB = /@(?:localhost|127\.0\.0\.1|\[::1\])[:/]/;
const migrationsDir = (root, config) =>
	join(root, config.migrations ?? "packages/db/src/migrations");

// 앱이 쓰는 로컬 DB 주소. 원격이면 null
export function localDatabase(root, dir = "apps/web") {
	try {
		const url = readFileSync(join(root, dir, ".env"), "utf8").match(
			/^(?:export )?DATABASE_URL=["']?([^"'\n]*)/m,
		)?.[1];
		return url && LOCAL_DB.test(url) ? url : null;
	} catch {
		return null;
	}
}
// pg는 packages/db에 있다. 다른 프로세스에서 불러 이 명령에 의존성을 더하지 않는다
const PG = `const{Pool}=require(require.resolve("pg",{paths:[process.env.D]}));(async()=>{const p=new Pool({connectionString:process.env.U,max:1});const out=[];for(const[q,v]of JSON.parse(process.env.Q))out.push((await p.query(q,v)).rows);await p.end();console.log(JSON.stringify(out))})().catch(e=>{console.error(e.message||e.code);process.exit(1)})`;
function query(root, url, list) {
	const r = spawnSync(process.execPath, ["-e", PG], {
		encoding: "utf8",
		timeout: 20_000,
		env: {
			...process.env,
			D: join(root, "packages/db"),
			U: url,
			Q: JSON.stringify(list),
		},
	});
	if (r.status !== 0)
		throw new Error(r.stderr?.trim().split("\n").at(-1) || "응답 없음");
	return JSON.parse(r.stdout);
}
// 시험 계정은 늘 지운다. 시험이 만든 다른 데이터는 시험이 직접 지운다
export function dropAccounts(root, url, run) {
	try {
		if (url)
			query(root, url, [
				['delete from "user" where email like $1', [`${run}-%`]],
			]);
	} catch {}
}

const bash = (root, command, env) =>
	spawnSync("bash", ["-c", command], {
		cwd: root,
		encoding: "utf8",
		timeout: 120_000,
		env: { ...process.env, CI: "1", FORCE_COLOR: "0", ...env },
	});
// 테스트가 쓸 DB(<개발 DB>_test). 없으면 만들고, 마이그레이션이 바뀌었으면 다시 맞춘다. 로컬 DB가 없으면 null
export function testDatabase(root, config) {
	if (process.env.TEST_DATABASE_URL)
		return { url: process.env.TEST_DATABASE_URL };
	const url = localDatabase(root, config.app?.dir);
	const dir = migrationsDir(root, config);
	const migrate = config.commands.dbMigrate;
	if (!url || !migrate || !existsSync(dir)) return null;
	const at = new URL(url);
	const name = `${at.pathname.slice(1)}_test`;
	at.pathname = `/${name}`;
	const hash = createHash("sha256");
	for (const f of readdirSync(dir, { recursive: true }).map(String).sort())
		if (f.endsWith(".sql")) hash.update(f).update(readFileSync(join(dir, f)));
	const mark = hash.digest("hex").slice(0, 16);
	const state = join(root, STATE_DIR, "test-db.json");
	// 우리가 만든 DB에는 표시를 남긴다. 표시가 없는 같은 이름의 DB는 사용자의 것이라 비우지 않는다
	const create = () =>
		query(root, url, [
			[`create database "${name}"`],
			[`comment on database "${name}" is 'prokit'`],
		]);
	const apply = () => bash(root, migrate, { DATABASE_URL: at.href });
	try {
		const [[found]] = query(root, url, [
			[
				"select shobj_description(oid, 'pg_database') as by from pg_database where datname = $1",
				[name],
			],
		]);
		if (!found) create();
		if (!found || readJson(state)?.mark !== mark) {
			let r = apply();
			// 만드는 동안 마이그레이션을 고쳐 썼으면 옛 기록과 어긋난다. 테스트 DB는 비우고 다시 만든다
			if (r.status !== 0 && (!found || found.by === "prokit")) {
				query(root, url, [[`drop database "${name}" with (force)`]]);
				create();
				r = apply();
			}
			if (r.status !== 0)
				return {
					url: at.href,
					problem: `테스트 DB에 마이그레이션을 적용하지 못했다(${migrate})\n${`${r.stdout}${r.stderr}`.trim().split("\n").slice(-15).join("\n")}`,
				};
			mkdirSync(join(root, STATE_DIR), { recursive: true });
			writeFileSync(state, JSON.stringify({ url: at.href, mark }));
		}
		return { url: at.href };
	} catch (e) {
		return {
			url: at.href,
			problem: `로컬 DB에 붙지 못했다(${e.message}) → DB를 띄운다(prokit-db의 references/migration-flow.md "로컬 DB")`,
		};
	}
}

// 스키마와 마이그레이션이 맞는지 만들어 보고 되돌린다. 이름 바꾸기처럼 물어보는 경우는 확인하지 못함으로 둔다
export function migrationDrift(root, config) {
	const command = config.commands.dbGenerate;
	const dir = migrationsDir(root, config);
	if (!command || !existsSync(dir)) return null;
	const list = () =>
		readdirSync(dir, { recursive: true })
			.map(String)
			.filter((f) => f.endsWith(".sql"));
	const keep = mkdtempSync(join(tmpdir(), "prokit-migrations-"));
	cpSync(dir, keep, { recursive: true });
	const before = new Set(list());
	const r = bash(root, `${command} --name prokit_check`, {});
	const made = list().some((f) => !before.has(f));
	rmSync(dir, { recursive: true, force: true });
	cpSync(keep, dir, { recursive: true });
	rmSync(keep, { recursive: true, force: true });
	// 돌리지 못했으면 통과가 아니라 보지 못한 것이다(null)
	const result = {
		name: "마이그레이션",
		ok: made ? false : r.status === 0 ? true : null,
		sec: 0,
		out: "",
	};
	if (made)
		result.out = `스키마를 고쳤는데 마이그레이션이 없다 → ${command} --name <이름>으로 만들고 SQL을 읽은 뒤 ${config.commands.dbMigrate ?? "db:migrate"}로 개발 DB에 적용한다`;
	else if (r.status !== 0)
		result.note = `마이그레이션이 스키마와 맞는지 보지 못했다(${command}가 끝나지 않았다). 직접 돌려 본다`;
	return result;
}
