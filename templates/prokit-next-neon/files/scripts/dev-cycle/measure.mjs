// 화면 주소를 폴더 이름으로. 한글 주소도 서로 겹치지 않게 한다
export const screenDir = (path) =>
	path.replaceAll(/[^\p{L}\p{N}]+/gu, "-").replaceAll(/^-|-$/g, "") || "home";
// 페이지 안에서 돈다(바깥 변수를 쓰지 않는다): 가로 넘침, 누르는 것의 크기와 이름, 글자 대비, 여는 데 나간 API 요청
export function pageMeasure() {
	const sel = (el) =>
		`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${
			typeof el.className === "string"
				? el.className
						.trim()
						.split(/\s+/)
						.filter(Boolean)
						.slice(0, 2)
						.map((c) => `.${c}`)
						.join("")
				: ""
		}`.slice(0, 80);
	// 계산된 색(lab·oklch 포함)을 캔버스로 sRGB로 바꾼다
	const ctx = Object.assign(document.createElement("canvas"), {
		width: 1,
		height: 1,
	}).getContext("2d", { willReadFrequently: true });
	const rgba = (c) => {
		ctx.clearRect(0, 0, 1, 1);
		ctx.fillStyle = "#000";
		ctx.fillStyle = c;
		ctx.fillRect(0, 0, 1, 1);
		const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
		return [r, g, b, a / 255];
	};
	const over = (top, below) =>
		[0, 1, 2].map((i) => top[i] * top[3] + below[i] * (1 - top[3]));
	const lum = (c) => {
		const [r, g, b] = c.map((v) => {
			const s = v / 255;
			return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
		});
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const shown = (el) => {
		const r = el.getBoundingClientRect();
		const cs = getComputedStyle(el);
		return (
			r.width > 0 &&
			r.height > 0 &&
			cs.visibility !== "hidden" &&
			cs.display !== "none"
		);
	};
	const opacity = (el) => {
		let o = 1;
		for (let n = el; n instanceof Element; n = n.parentElement)
			o *= Number(getComputedStyle(n).opacity);
		return o;
	};
	// 뒤 배경: 위로 올라가며 불투명해질 때까지 쌓는다. 그림·그라데이션·흐림이 끼면 잴 수 없다(unknown)
	const background = (el) => {
		const layers = [];
		for (let n = el; n instanceof Element; n = n.parentElement) {
			const cs = getComputedStyle(n);
			if (
				cs.backgroundImage !== "none" ||
				(cs.backdropFilter && cs.backdropFilter !== "none")
			)
				return null;
			const c = rgba(cs.backgroundColor);
			if (c[3] > 0) layers.push(c);
			if (c[3] >= 1) break;
		}
		return layers
			.reverse()
			.reduce((below, c) => over(c, below), [255, 255, 255]);
	};
	const contrast = { checked: 0, unknown: 0, hidden: 0, fail: [] };
	const texts = new Set();
	const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	while (walker.nextNode() && texts.size < 800) {
		const el = walker.currentNode.parentElement;
		if (
			el &&
			walker.currentNode.textContent.trim() &&
			!el.closest("script,style,noscript,svg")
		)
			texts.add(el);
	}
	for (const el of texts) {
		if (!shown(el)) continue;
		const cs = getComputedStyle(el);
		const bg = background(el);
		if (!bg) {
			contrast.unknown++;
			continue;
		}
		const c = rgba(cs.color);
		const alpha = c[3] * opacity(el);
		// 투명한 글자(겹친 장식 층)나 나타나기 전(opacity 0)인 글자는 지금 읽히지 않는다. 대비 1로 세지 않고 따로 센다
		if (alpha < 0.05) {
			contrast.hidden++;
			continue;
		}
		const fg = over([c[0], c[1], c[2], alpha], bg);
		const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
		const ratio = Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
		const size = Number.parseFloat(cs.fontSize);
		const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
		contrast.checked++;
		if (ratio < (large ? 3 : 4.5))
			contrast.fail.push({
				el: sel(el),
				text: el.textContent.trim().replace(/\s+/g, " ").slice(0, 30),
				ratio,
				need: large ? 3 : 4.5,
				decorative: Boolean(el.closest('[aria-hidden="true"]')),
			});
	}
	// 40건 한도를 장식(aria-hidden) 글자가 채우지 않게 실제 글자 실패를 앞에 둔다
	contrast.fail = contrast.fail
		.sort((a, b) => a.decorative - b.decorative)
		.slice(0, 40);
	// 화면 낭독기가 읽을 이름. 글자, aria-label, 이어진 label, 그림의 alt, title, placeholder 가운데 하나는 있어야 한다
	const nameOf = (el) =>
		[
			el.getAttribute("aria-label"),
			...(el.getAttribute("aria-labelledby") ?? "")
				.split(/\s+/)
				.map((id) => id && document.getElementById(id)?.textContent),
			...[...(el.labels ?? [])].map((l) => l.textContent),
			/^(?:INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? "" : el.textContent,
			el.querySelector("img[alt]")?.getAttribute("alt"),
			el.querySelector("svg title")?.textContent,
			/^(?:submit|reset|button)$/.test(el.type) ? el.value : "",
			el.title,
			el.placeholder,
		].some((s) => s?.trim());
	const touchTargets = { checked: 0, under24: [], under44: 0, unnamed: [] };
	for (const el of document.querySelectorAll(
		'a[href],button,input:not([type="hidden"]),select,textarea,summary,[role="button"],[role="link"],[role="tab"],[role="checkbox"],[role="switch"],[role="menuitem"],[tabindex]:not([tabindex="-1"])',
	)) {
		if (!shown(el)) continue;
		// 체크박스를 감싼 label은 어디를 눌러도 체크된다. 그 줄 전체가 누르는 크기다
		const r = (
			[...(el.labels ?? [])].find((l) => l.contains(el)) ?? el
		).getBoundingClientRect();
		touchTargets.checked++;
		if (!el.hasAttribute("tabindex") && !nameOf(el))
			touchTargets.unnamed.push(sel(el));
		// 문장 속 링크는 WCAG 2.5.8 예외다
		const inline =
			el.tagName === "A" &&
			getComputedStyle(el).display === "inline" &&
			(el.parentElement?.textContent.length ?? 0) > el.textContent.length + 20;
		if (inline) continue;
		if (r.width < 44 || r.height < 44) touchTargets.under44++;
		if (r.width < 24 || r.height < 24)
			touchTargets.under24.push({
				el: sel(el),
				w: Math.round(r.width),
				h: Math.round(r.height),
			});
	}
	touchTargets.under24 = touchTargets.under24.slice(0, 40);
	// 화면을 여는 데 나간 API 요청과 같은 주소 반복(항목마다 다시 부르기, 여러 부품이 따로 부르기). Next의 RSC·번들 요청은 뺀다
	const calls = new Map();
	for (const e of performance.getEntriesByType("resource")) {
		if (!/^(?:fetch|xmlhttprequest)$/.test(e.initiatorType)) continue;
		const u = new URL(e.name);
		if (u.pathname.startsWith("/_next/") || u.searchParams.has("_rsc"))
			continue;
		const key = `${u.origin === location.origin ? "" : u.host}${u.pathname}`;
		calls.set(key, (calls.get(key) ?? 0) + 1);
	}
	const requests = {
		api: [...calls.values()].reduce((sum, n) => sum + n, 0),
		repeated: [...calls]
			.filter(([, n]) => n > 1)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 10)
			.map(([url, n]) => ({ url, n })),
	};
	const scrollWidth = document.documentElement.scrollWidth;
	// 넘친 것 가운데 가장 안쪽. 바깥 상자만 알리면 무엇이 밀어냈는지 다시 찾아야 한다
	const spills = (el) => el.getBoundingClientRect().right > innerWidth + 1;
	const culprits = [];
	for (const el of document.querySelectorAll("body *")) {
		if (culprits.length >= 10) break;
		if (!shown(el) || !spills(el) || [...el.children].some(spills)) continue;
		const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 20);
		culprits.push(
			`${sel(el)}${text ? ` "${text}"` : ""} right=${Math.round(el.getBoundingClientRect().right)}`,
		);
	}
	return {
		theme: document.documentElement.classList.contains("dark")
			? "dark"
			: "light",
		overflow: {
			innerWidth,
			scrollWidth,
			over: scrollWidth > innerWidth + 1,
			culprits,
		},
		touchTargets,
		contrast,
		requests,
	};
}
