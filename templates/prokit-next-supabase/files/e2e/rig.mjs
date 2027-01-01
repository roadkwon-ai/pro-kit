// 사용 시나리오의 도구. 시험마다 새 계정과 새 브라우저라 서로 섞이지 않고 한꺼번에 돈다. 돌리기: pnpm dev-cycle try [이름]
//   import { test, expect, net, holdKey, twice, name } from "./rig.mjs";
//   test("정원이 차면 신청할 수 없다", async ({ me, other, guest, sql }) => { ... });
// me, other: 서로 다른 로그인한 사용자의 페이지(page.user에 id, email). guest: 로그인하지 않은 페이지.
//   폭은 390px이다(page.setViewportSize로 바꾼다). page.errors에 콘솔 오류가 쌓인다
// sql("select …"): 로컬 DB에 바로 묻는다. 결과는 행 배열. 만든 데이터는 name("모임")으로 이름을 지어 시험 끝에 지운다
// net(page): const free = await hold("events/list") 답을 붙잡아 두고 free()로 보낸다, slow(글, ms) 늦게 보낸다, fail(글, 500) 실패시킨다, calls(글) 보낸 수, off() 모두 푼다
// 기다리지 않는다. 조회 간격과 기한은 화면을 열기 전에 await me.clock.install()을 부르고 await me.clock.fastForward(6000)으로 당긴다. DB의 시각은 sql로 당긴다
// twice(locator, 120): 같은 자리를 120ms 간격으로 두 번 누른다. holdKey(page, "Enter", 1500): 키를 누르고 있는다
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { test as base, expect } from "@playwright/test";

export { expect };

const {
	TRY_DATABASE_URL: url,
	TRY_ORIGIN: origin,
	TRY_RUN: run = "try",
} = process.env;
const root = resolve(import.meta.dirname, "..");
let n = 0;
export const name = (label = "시험") => `${run}-${label}-${process.pid}-${++n}`;

let pool;
const sql = async (text, values) => {
	if (!url) throw new Error("DB 주소가 없다(apps/web/.env의 DATABASE_URL)");
	if (!/@(?:localhost|127\.0\.0\.1|\[::1\])[:/]/.test(url))
		throw new Error("로컬 DB가 아니라 쓰지 않는다");
	pool ??= new (createRequire(resolve(root, "packages/db/package.json"))(
		"pg",
	).Pool)({ connectionString: url, max: 2 });
	return (await pool.query(text, values)).rows;
};

// 로그인 방법이 다른 프로젝트는 이 함수만 고친다
async function signUp(context) {
	const user = {
		name: name("사람"),
		email: `${run}-${process.pid}-${++n}@test.local`,
		password: "try-only-local-1",
	};
	const r = await context.request.post("/api/auth/sign-up/email", {
		data: user,
		headers: { origin },
	});
	if (!r.ok())
		throw new Error(
			`시험 계정을 만들지 못했다: ${r.status()} ${(await r.text()).slice(0, 200)}`,
		);
	return { ...user, id: (await r.json()).user?.id };
}
export async function openAs(browser, signedIn, options) {
	const context = await browser.newContext(options);
	const page = await context.newPage();
	page.errors = [];
	page.on(
		"console",
		(m) => m.type() === "error" && page.errors.push(m.text().slice(0, 300)),
	);
	page.on("pageerror", (e) => page.errors.push(String(e).slice(0, 300)));
	if (signedIn) page.user = await signUp(context);
	return page;
}
const as =
	(signedIn) =>
	async ({ browser }, use) => {
		const page = await openAs(browser, signedIn);
		await use(page);
		await page.context().close();
	};
export const test = base.extend({
	me: as(true),
	other: as(true),
	guest: as(false),
	// biome-ignore lint/correctness/noEmptyPattern: Playwright는 빈 꼴을 요구한다
	sql: async ({}, use) => {
		await use(sql);
	},
});
test.afterAll(async () => {
	await pool?.end();
	pool = undefined;
});

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
export function net(page) {
	const sent = [];
	page.on("request", (r) => sent.push(r.url()));
	const on = (part, act) => page.route((u) => u.href.includes(part), act);
	return {
		hold: async (part, ms) => {
			let free;
			const freed = new Promise((done) => {
				free = done;
			});
			await on(part, async (route) => {
				const response = await route.fetch().catch(() => null);
				await (ms ? wait(ms) : freed);
				await (response ? route.fulfill({ response }) : route.abort()).catch(
					() => {},
				);
			});
			return free;
		},
		slow: (part, ms) =>
			on(part, async (route) => {
				await wait(ms);
				await route.continue().catch(() => {});
			}),
		fail: (part, status = 500) =>
			on(part, (route) =>
				route.fulfill({
					status,
					json: {
						json: {
							defined: false,
							code:
								{ 401: "UNAUTHORIZED", 429: "TOO_MANY_REQUESTS" }[status] ??
								"INTERNAL_SERVER_ERROR",
							status,
							message: "시험",
						},
					},
				}),
			),
		calls: (part) => sent.filter((u) => u.includes(part)).length,
		off: () => page.unrouteAll({ behavior: "ignoreErrors" }),
	};
}
// mouse.click의 clickCount: 2는 누름을 두 번 보내 모두 세 번이 된다. 누름마다 직접 보낸다
export async function twice(locator, gap = 120) {
	const box = await locator.boundingBox();
	const { mouse } = locator.page();
	await mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	for (const clickCount of [1, 2]) {
		await mouse.down({ clickCount });
		await mouse.up({ clickCount });
		if (clickCount === 1) await wait(gap);
	}
}
export async function holdKey(page, key, ms = 1500) {
	await page.keyboard.down(key);
	await wait(400);
	for (let t = 0; t < ms; t += 40) {
		await page.keyboard.down(key);
		await wait(40);
	}
	await page.keyboard.up(key);
}
