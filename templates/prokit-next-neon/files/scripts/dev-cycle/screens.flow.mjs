// 바뀐 화면을 로그인 전과 후, 밝게와 어둡게, 다섯 폭으로 찍고 잰다. check가 준 주소(TRY_URLS)를 본다
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openAs, test } from "../../e2e/rig.mjs";
import { pageMeasure, screenDir } from "./measure.mjs";

const { TRY_SHOTS, TRY_MEASURE, TRY_URLS = "" } = process.env;
const SIZES = [
	[1440, 900],
	[1024, 768],
	[768, 1024],
	[390, 844],
	[320, 640],
];
const dirOf = (base, path) => {
	const dir = join(base, screenDir(path));
	mkdirSync(dir, { recursive: true });
	return dir;
};
async function look(page, path, who, theme) {
	await page.addInitScript((t) => {
		try {
			localStorage.setItem("theme", t);
		} catch {}
	}, theme);
	await page.emulateMedia({ colorScheme: theme });
	const dir = dirOf(TRY_SHOTS, path);
	const seen = [];
	await page
		.goto(path, { waitUntil: "networkidle", timeout: 15_000 })
		.catch(() => page.goto(path));
	for (const [width, height] of SIZES) {
		await page.setViewportSize({ width, height });
		await page.waitForTimeout(250);
		const shot = join(dir, `${who}-${width}-${theme}.png`);
		await page.screenshot({ path: shot, fullPage: true });
		const measured = await page.evaluate(pageMeasure);
		seen.push({ who, width, shot, ...measured, theme, url: page.url() });
	}
	const { errors } = page;
	const dead = theme === "light" ? await deadLinks(page) : [];
	writeFileSync(
		join(dirOf(TRY_MEASURE, path), `${who}-${theme}.json`),
		JSON.stringify({ path, seen, errors: [...errors], dead }),
	);
}
// 화면의 링크가 모두 이어지는지 본다. 누르면 상태가 바뀌는 주소(로그아웃, API)는 부르지 않는다
async function deadLinks(page) {
	const links = await page.evaluate(() =>
		[...document.querySelectorAll("a")].map((a) => ({
			name: (a.getAttribute("aria-label") ?? a.textContent ?? "")
				.trim()
				.slice(0, 30),
			href: a.getAttribute("href"),
		})),
	);
	const dead = links
		.filter((l) => !l.href || l.href === "#")
		.map((l) => `"${l.name}" ${l.href ?? "주소 없음"}`);
	const inside = new Set(
		links
			.map((l) => l.href?.split("#")[0])
			.filter(
				(h) => /^\/(?!\/|api\/)/.test(h) && !/log-?out|sign-?out/i.test(h),
			),
	);
	await Promise.all(
		[...inside].slice(0, 40).map(async (href) => {
			const r = await page.request.get(href).catch(() => null);
			if (!r || r.status() >= 400)
				dead.push(`${href} ${r?.status() ?? "응답 없음"}`);
		}),
	);
	return dead;
}
for (const path of TRY_URLS.split(",").filter(Boolean)) {
	for (const theme of ["light", "dark"]) {
		test(`화면 ${path} guest ${theme}`, async ({ browser }) => {
			await look(await openAs(browser, false), path, "guest", theme);
		});
		test(`화면 ${path} user ${theme}`, async ({ browser }) => {
			// 로그인이 없는 프로젝트나 DB가 꺼진 때는 로그인 전 화면만 찍는다
			const page = await openAs(browser, true).catch(() => null);
			test.skip(!page, "시험 계정을 만들 수 없다");
			await look(page, path, "user", theme);
		});
	}
}
