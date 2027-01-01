# UI SDK 지도

선택 묶음 `ui-sdk`(`pnpm skills:setup --optional ui-sdk`)를 설치한 프로젝트에서 화면의 상호작용을 [UI SDK](https://ui-sdk.dev/docs)로 만들 때 읽는다. UI SDK는 키보드 탐색, 포커스, 선택, 닫기, 팝업, 드래그와 그 ARIA를 행동으로 주는 헤드리스 라이브러리이고 베타다. 만드는 법의 정본은 설치된 스킬 `.agents/skills/ui-sdk/SKILL.md`와 그 `references/`다. 여기에는 이 프로젝트에서 언제 어떻게 쓰는지만 적는다.

## 언제 쓰나

| 화면에 필요한 것 | 쓰는 것 |
|---|---|
| `packages/ui`에 이미 있는 종류(버튼, 입력, 체크박스, 드롭다운 메뉴, 대화상자, 툴팁 등) | shadcn 부품 그대로. UI SDK로 바꾸지 않는다(헤드리스 라이브러리가 둘이 되면 포커스·포털·레이어 규칙이 갈린다) |
| shadcn 레지스트리에 있는 부품(Select, Tabs, Accordion, Popover, Calendar 등)을 처음 더할 때 | shadcn으로 더한다. 같은 화면의 다른 부품과 맞춘다 |
| shadcn·Base UI에 없는 행동: 트리, 토큰 입력, 멘션·슬래시 메뉴(Trigger Menu), 목록 재정렬과 칸 사이 이동 드래그(`createReorder`, `createTransfer`), 좌석 같은 그리드 포커스(`createGridFocus`), 색 고르기, 이미지 자르기, 날짜·시간 입력, 워터폴 | UI SDK 컴포넌트, 없으면 `@ui-sdk/core` 행동으로 만든 부품(스킬의 경로 2) |
| 에이전트가 앱 화면을 읽고 조작하게 하는 기능(WebMCP, `createAgent`) | 사용자가 요청했거나 PRD에 있을 때만. 조작할 컨트롤이 모두 UI SDK 부품이어야 하므로 범위를 브리프에 적고 `docs/adr/`에 남긴다 |
| 프리미티브 기반 전체를 UI SDK로 바꾸기 | 이 지도로 하지 않는다. 사용자가 정하면 ADR을 쓰고 따로 한다 |

애매하면 shadcn을 먼저 본다. 손으로 `role="tree"`, `"listbox"`, `"menu"`, `"grid"`를 짜야 하는 상황이 UI SDK를 쓸 때다.

## 쓰기로 했으면

- 처음 쓰면 `packages/ui`에만 더한다: `pnpm --filter @<프로젝트>/ui add @ui-sdk/core @ui-sdk/react`. 베타라 `docs/adr/`에 도입 까닭과 되돌리는 법(빼면 어느 부품으로 바꾸나)을 적는다. 올릴 때는 그 판의 문서를 다시 읽는다.
- 설치할 때 pnpm이 패키지에 든 스킬 사본의 승인을 물으면 승인하지 않는다. `.agents/skills/ui-sdk` 한 벌만 쓴다.
- 읽는 순서: `.agents/skills/ui-sdk/SKILL.md` → 고른 길의 참조(제공 부품 조합은 `references/build-interface.md`, 새 부품은 `references/create-component.md`, 모양은 `references/styles.md`) → `packages/ui/node_modules/@ui-sdk/react/docs/llms.txt` → 필요한 부품의 `docs/components/<이름>.md`. `docs/core.md`는 크니 제목으로 찾아 읽고, `dist/*.js`는 읽지 않는다.
- 부품 파일은 `packages/ui/src/components/<이름>.tsx`에 둔다. 함수를 prop으로 넘기는 부품은 그 파일 맨 위에 `"use client"`를 둔다. 쓰는 화면에서만 가져온다(트리·토큰 입력·멘션 메뉴를 한 화면에 쓰면 그 화면 JS가 gzip 약 68KB 늘었다).
- 기본 모양 `@ui-sdk/core/web.css`는 쓰지 않는다. 프로젝트 토큰과 Tailwind로 `data-slot`과 상태 속성에 건다. `globals.css` 맨 위에 `@layer ui-sdk;`를 `@import "tailwindcss"`보다 먼저 둔다. 선택 상태는 `data-[selected]:`로 쓴다(shadcn의 `data-selected:`는 `[data-selected="true"]`라 맞지 않는다). 요소를 그리지 않는 루트(TokenInput)는 감싸는 `div`에 모양을 준다. 들여쓰기는 부품이 주는 변수(`--tree-level`)에 간격 토큰을 곱한다.
- 에이전트가 화면을 조작하게 했으면 되돌리기 어려운 동작에 `data-agent-confirm`, 비밀 입력에 `data-agent-secret`, 보이면 안 되는 곳에 `data-agent-hidden`을 둔다. 화면 속성은 권한이 아니다. 서버에서 권한을 다시 본다.

## 테스트
- 새 부품은 `@ui-sdk/core/testing`으로 키보드, 포커스, ARIA를 본다. `packages/ui`에 테스트 러너가 없으면 vitest와 jsdom을 더한다.
- 제공 부품을 조합한 것은 `e2e/` 시나리오에서 키보드로 써 본다(화살표, Home과 End, Escape, 글자로 찾기).
- 색 대비는 `check`가 본다.
