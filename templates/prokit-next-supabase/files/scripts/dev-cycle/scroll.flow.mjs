// 긴 쪽을 휴대폰처럼(390px, 손가락, CPU 여섯 배 느리게) 스크롤해 끊긴 프레임을 센다. 다른 시험이 끝난 뒤 혼자 돈다.
// shortcut: 크롬 흉내라 iPhone Safari의 계산은 보지 못한다
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openAs, test } from "../../e2e/rig.mjs";
import { screenDir } from "./measure.mjs";

const { TRY_MEASURE, TRY_URLS = "" } = process.env;
const SCREENS = 4;
for (const path of TRY_URLS.split(",").filter(Boolean))
	test(`화면 ${path} 스크롤`, async ({ browser }) => {
		const page = await openAs(browser, false, {
			viewport: { width: 390, height: 844 },
			isMobile: true,
			hasTouch: true,
		});
		await page.goto(path, { waitUntil: "load" });
		await page.waitForTimeout(1000);
		const tall = await page.evaluate(
			() => document.documentElement.scrollHeight,
		);
		if (tall < 844 * SCREENS) return;
		const cdp = await page.context().newCDPSession(page);
		await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
		await page.evaluate(() => {
			const s = { on: true, at: [] };
			window.__scroll = s;
			const tick = (t) => {
				s.at.push(t);
				if (s.on) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		});
		await cdp.send("Input.synthesizeScrollGesture", {
			x: 195,
			y: 600,
			yDistance: -Math.min(tall, 12_000),
			speed: 2500,
			gestureSourceType: "touch",
			preventFling: true,
		});
		await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
		const scroll = await page.evaluate(() => {
			const { at } = window.__scroll;
			window.__scroll.on = false;
			const gaps = at.slice(1).map((t, i) => t - at[i]);
			return {
				slow: gaps.filter((g) => g > 50).length,
				max: Math.round(Math.max(0, ...gaps)),
				bound: document
					.getAnimations()
					.filter((a) => !(a.timeline instanceof DocumentTimeline)).length,
			};
		});
		const dir = join(TRY_MEASURE, screenDir(path));
		mkdirSync(dir, { recursive: true });
		writeFileSync(join(dir, "scroll.json"), JSON.stringify({ path, scroll }));
	});
