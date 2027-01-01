// 비밀값 검사: 커밋할 내용과 바뀐 줄에 .env의 값이나 흔한 비밀 꼴이 들었는지 본다
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { git } from "./core.mjs";

const ENV_DIRS = ["", "apps/web", "packages/db"];
const ENV_FILE = /^\.env(?:rc|\.(?!schema$|example$)[\w.-]+)?$/;
// 이름이 비밀처럼 보이는 변수만 본다. 로컬 기본값(localhost 주소 등)은 비밀이 아니고 문서에도 흔히 나온다
const SECRET_NAME =
	/(?:SECRET|TOKEN|PASSWORD|KEY|DATABASE_URL\w*|POSTGRES_URL\w*|DIRECT_URL)$/;
// shortcut: 흔한 꼴 몇 개만 본다. 더 넓게 잡으려면 gitleaks 같은 전용 도구를 쓴다
const PATTERNS = [
	["개인 키", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
	["sk- 형식 API 키", /\bsk-[A-Za-z0-9_-]{20,}/],
	["GitHub 토큰", /\bgh[pousr]_[A-Za-z0-9]{30,}|\bgithub_pat_\w{30,}/],
	["Vercel 토큰", /\bvc[a-z]_[A-Za-z0-9]{20,}/],
	["AWS 액세스 키", /\bAKIA[0-9A-Z]{16}\b/],
	["비밀번호가 든 DB 주소", /postgres(?:ql)?:\/\/[^:@\s/]+:[^@\s$]{12,}@/],
];

function envSecrets(root) {
	const out = [];
	for (const dir of ENV_DIRS) {
		const d = join(root, dir);
		if (!existsSync(d)) continue;
		for (const f of readdirSync(d, { withFileTypes: true })) {
			if (!(f.isFile() || f.isSymbolicLink()) || !ENV_FILE.test(f.name))
				continue;
			// 줄 안에서만 맞춘다(\s는 줄바꿈을 넘어 빈 값 다음 줄을 값으로 삼킨다)
			const re =
				/^[ \t]*(?:export[ \t]+)?([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*(.*?)[ \t]*\r?$/gm;
			for (const [, name, raw] of readFileSync(
				join(d, f.name),
				"utf8",
			).matchAll(re)) {
				// 따옴표 값은 따옴표 안만, 따옴표 없는 값은 " #" 뒤 주석을 뺀다
				const value =
					raw.match(/^(['"`])(.*?)\1/)?.[2] ?? raw.replace(/[ \t]+#.*$/, "");
				if (
					SECRET_NAME.test(name) &&
					value.length >= 8 &&
					// shortcut: 소문자로만 된 값(changeme 등)은 자리표시자로 본다. 소문자 암구호도 함께 넘기는 한계가 있다
					!/^[a-z._-]+$/.test(value) &&
					// 다른 변수를 가리키는 값($MY_TOKEN)은 비밀이 아니다
					!value.startsWith("$") &&
					!/localhost|127\.0\.0\.1/.test(value)
				)
					out.push({
						name: `${dir ? `${dir}/` : ""}${f.name}의 ${name}`,
						value,
					});
			}
		}
	}
	return out;
}
function scan(root, range) {
	const env = envSecrets(root);
	const hits = new Set();
	let file = null;
	let inHunk = false;
	// 사용자 git 설정과 관계없이 같은 형식으로 읽는다. --text: 바이너리로 취급되는 파일도 내용을 본다
	const diff = git(root, [
		"-c",
		"core.quotePath=false",
		"diff",
		...range,
		// 하위 폴더에 설치했어도 커밋에는 그 밖의 파일도 들어간다
		"--no-relative",
		"--no-color",
		"--no-ext-diff",
		"--no-textconv",
		"--text",
		"--src-prefix=a/",
		"--dst-prefix=b/",
		"-U0",
	]);
	for (const line of diff.split("\n")) {
		// "+++ " 머리줄은 파일마다 첫 @@ 앞에만 온다. 그 뒤의 "+++ "는 "++ "로 시작하는 더한 줄이다
		if (line.startsWith("diff --git ")) inHunk = false;
		else if (line.startsWith("@@")) inHunk = true;
		else if (!inHunk && line.startsWith("+++ "))
			file = line
				.slice(4)
				.replace(/\t$/, "")
				.replace(/^"(.*)"$/, "$1")
				.replace(/^b\//, "");
		else if (inHunk && line.startsWith("+")) {
			for (const e of env)
				if (line.includes(e.value)) hits.add(`${file}: ${e.name} 값`);
			// 문법 강조 번들의 식별자가 키 꼴과 겹친다. 실제 env 값은 위에서 원문으로 본다
			const text = line.replaceAll(
				/(?<![A-Za-z0-9_-])erilog-sk-prompt-state-selector(?![A-Za-z0-9_-])/g,
				"",
			);
			for (const [label, re] of PATTERNS)
				if (re.test(text)) hits.add(`${file}: ${label}`);
		}
	}
	return [...hits];
}
// 커밋되는 기록에 사용자가 말에 붙여 넣은 비밀값이 남지 않게 가린다
export function hideSecrets(root, text) {
	let out = text;
	for (const { value } of envSecrets(root))
		out = out.replaceAll(value, "[비밀값]");
	for (const [, re] of PATTERNS)
		out = out.replaceAll(new RegExp(re.source, "g"), "[비밀값]");
	return out;
}
export const stagedSecrets = (root) => scan(root, ["--cached"]);
export const secretsBetween = (root, from, to) => scan(root, [from, to]);
