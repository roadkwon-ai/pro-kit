---
name: prokit-ui
description: >-
  이 Better-T-Stack 프로젝트에서 새 화면을 기획하고 디자인하고 만들 때, 또는 모양과 사용 흐름을 크게 바꾸거나 평가할 때 쓴다.
  새 페이지, 랜딩, 리디자인, 디자인 스타일 고르기, 사이트맵과 페이지 구성, 레이아웃, 타이포, 색, 모션, 모달·사이드바 같은
  상호작용, UX 문구, 서비스 이름과 헤드라인, 디자인 토큰과 DESIGN.md, 디자인 리뷰, 접근성 점검, 화면만 만드는 프로젝트,
  HTML 내보내기를 다룬다. 화면 만들어줘, 디자인해줘, 예쁘게, 리디자인, 토스처럼, hallmark로, 레퍼런스대로, 애니메이션,
  화면 비평, 접근성 점검, HTML로 내보내줘 같은 요청에 쓴다. 간격 하나, 문구 하나, 상태 하나를 고치는 일은 AGENTS.md의
  순서만으로 하고 이 스킬을 열지 않는다. 데이터 패칭, 라우팅, 렌더링 경계 같은 동작 문제는 다루지 않는다.
---

# 화면의 모양과 사용 흐름

화면 코드의 규칙은 루트 `AGENTS.md`의 "화면"에 있다. 여기에는 새 화면을 만드는 순서와 디자인 자료만 적는다.

| 정본 | 담는 것 |
|---|---|
| `PRODUCT.md` | 누구를 위한 무엇인가, 브랜드 약속, 접근성 |
| `DESIGN.md` | 색, 서체, 간격, 부품의 모양 |
| `docs/briefs/site-map.md`, `docs/briefs/<화면>.md` | 페이지와 그 사이의 길, 화면마다의 내용과 상태 |
| `packages/ui/src/styles/globals.css`, `packages/ui/src/components` | 토큰과 부품(shadcn) |

## 어느 일인지 먼저 정한다
| 요청 | 하는 일 |
|---|---|
| 있는 화면에서 간격, 문구, 상태, 부품 하나를 고치거나 더한다 | 바로 고친다. 아래 순서를 쓰지 않는다 |
| 이미 정한 디자인으로 새 화면을 만든다 | 아래 2번부터. 묻지 않고 끝까지 만든다 |
| 첫 화면이다(`DESIGN.md`가 없고 Better-T-Stack 기본 화면뿐이다), 또는 모양을 새로 바꾼다 | 아래 1번부터. 방향을 한 번 묻고, 답을 받은 뒤 끝까지 만든다 |
| 완성 팩으로 시작한다 | `prokit-pack-use`. 팩의 디자인이 정본이라 방향을 다시 묻지 않는다 |
| 화면만 만드는 프로젝트다(루트 `AGENTS.md` 맨 위의 표시) | 같은 순서에 [references/screen-only.md](references/screen-only.md)를 더한다. HTML 내보내기와 배포도 여기 있다 |
| 평가만 해 달라고 한다 | 코드를 고치지 않는다. `pnpm dev-cycle check --url /화면`으로 찍고 잰 뒤 `prokit-designer`를 `.prokit/brief.md`로 불러 결과를 보고한다 |

`DESIGN.md`가 없어도 이미 만든 제품 화면이 있으면 그 화면이 정해진 디자인이다.

## 새 화면
### 1. 방향 정하기
모르는 것을 모아 한 번에 묻는다. 답을 받기 전에는 `PRODUCT.md`와 코드를 쓰지 않는다. 사용자가 맡기면("알아서", "추천대로") 첫 추천으로 정하고 무엇을 골랐는지 보고한다.
- **제품**: PRD와 첫 요청에서 답을 찾아 초안으로 보여 주고 빈 것만 묻는다(누가, 무엇을, 무엇이 다른가, 말투). 지어내지 않는다.
- **스타일**: 디자인 카탈로그에서 이 서비스에 맞는 1\~3위를 미리 보기 주소와 함께 내고, 주 UI 스킬로 직접 정하기를 나란히 둔다. 사용자가 브랜드를 말했으면 그 브랜드부터 찾는다([references/design-flow.md](references/design-flow.md) "디자인 고르기").
- **이름과 첫 화면 문장**: 아직 없으면 후보를 낸다([references/page-plan.md](references/page-plan.md) "이름과 문구").
- **기존 프로젝트**(`projectType`이 `early`, `operating`, `migration`): 스타일보다 먼저 지금 디자인을 이어 갈지 새로 바꿀지 묻고, 답을 `docs/prokit/intake.md`의 "디자인 방향"에 적는다. 이어 가면 카탈로그를 쓰지 않고 지금 화면에서 `DESIGN.md`를 만든다(design-flow "기존 디자인으로 DESIGN.md 만들기"). 이어 갈 디자인이 없으면 묻지 않는다. <!-- edition:pro -->

모양을 새로 바꾸는 일이면 묻기 전에 지금 화면부터 찍어 약한 곳을 적는다(design-flow "리디자인"). 답을 받으면 `PRODUCT.md`와 `DESIGN.md`를 쓰고 토큰을 `globals.css`로 옮긴다.

### 2. 지도와 브리프
`site-map.md`에 페이지마다 목적과 나가는 길을, `<화면>.md`에 그 화면의 내용, 순서, 상태, 상호작용, 문구를 한 쪽으로 적는다. 화면에서 나가는 링크와 버튼은 모두 실제로 이어진다. 만들지 않을 페이지로 가는 링크, "준비 중", `#`만 걸린 링크를 두지 않는다(page-plan "사이트맵과 상호작용"). 결과를 바꾸는 것만 묻고, 나머지는 정해서 보고에 적는다.

### 3. 재료
브리프에 적은 서체를 받고, 사진과 일러스트가 필요하면 그린다([references/assets.md](references/assets.md)). 이미지가 필요한 자리를 CSS 도형이나 이모지로 흉내 내지 않는다.

### 4. 만들기
주 UI 스킬의 지도와 [references/build-floor.md](references/build-floor.md)를 읽고 네가 직접 쓴다. 가장 중요한 부분을 먼저 만들고 나머지를 잇는다. 상태(불러오는 중, 비었음, 오류, 로그인 필요)는 처음부터 함께 만든다.

### 5. 보고 고치기
`pnpm dev-cycle check --url /화면`이 다섯 폭, 밝게와 어둡게, 로그인 전과 후로 찍고, 넘침·대비·누르는 크기·이름 없는 버튼·끊긴 링크·콘솔 오류와 주 UI 스킬의 자동 검사를 본다. 통과하면 눈을 부르기 전에 1440px과 390px 사진을 직접 열어 한 번 고친다. 그다음은 `check`가 말하는 대로 한다.

### 6. 정본 맞추기
토큰이나 부품이 새로 생겼으면 `DESIGN.md`에 더한다. 카탈로그에서 받은 파일은 덮어쓰지 않고 바뀐 것만 더하고, 고친 뒤 명세 검사를 돌린다(design-flow "DESIGN.md 검사").

## 주 UI 스킬
`.dev-cycle.json`의 `uiSkill`이다. 여럿이면 첫 값이 주 UI 스킬이고, 나머지는 사용자가 그 화면에 지목했을 때만 쓴다. 없으면 `impeccable`로 본다. 바꾸는 일은 `prokit-skills-manage`다. 바꿔도 `PRODUCT.md`, `DESIGN.md`, 브리프는 그대로 이어 쓴다.

| 이름 | 지도 |
|---|---|
| `impeccable` | [references/impeccable-map.md](references/impeccable-map.md) |
| `hallmark` | [references/hallmark-map.md](references/hallmark-map.md) |
| `none` | [references/none-map.md](references/none-map.md)와 [게슈탈트 지침](references/gestalt.md) |

## 더하는 묶음
설치한 것만 쓴다(`pnpm skills:check`). 쓰기 전에 그 안내를 읽는다. 방향을 정하는 묶음은 한 화면에 하나만 쓴다. 부딪히면 `AGENTS.md`, `DESIGN.md`, 이 스킬, 주 UI 스킬, 묶음 순서로 따른다. 스스로 불려도 아래의 "언제"에 맞지 않으면 쓰지 않는다.

| 묶음 | 언제 | 안내 |
|---|---|---|
| `landing` | 행동 하나를 이끄는 랜딩, 가입, 가격 화면의 방향 | [addon-landing.md](references/addon-landing.md) |
| `tastemaker` | 사용자가 레퍼런스 이미지나 화면을 줬을 때의 방향 | [addon-tastemaker.md](references/addon-tastemaker.md) |
| `taste` | "taste로"라고 한 화면의 방향 | [taste.md](references/taste.md) |
| `web-design-engineer` | "Linear처럼" 스타일 레시피를 지목했을 때의 방향, 디자이너의 채점 | [addon-web-design-engineer.md](references/addon-web-design-engineer.md) |
| `awwwards` | 스크롤과 모션이 중심인 쇼케이스 | [addon-awwwards.md](references/addon-awwwards.md) |
| `animation` | 움직임을 넣거나 고칠 때 | [addon-animation.md](references/addon-animation.md) |
| `visual-critique`, `ui-design` | 디자이너가 볼 때(설치되어 있으면 지시에 저절로 들어간다) | [addon-visual-critique.md](references/addon-visual-critique.md), [addon-ui-design.md](references/addon-ui-design.md) |
| `motion` | 화면 전환과 공유 요소 애니메이션(React `<ViewTransition>`) | `.agents/skills/vercel-react-view-transitions/SKILL.md` |
| `ui-sdk` | `packages/ui`에 없는 상호작용(트리, 토큰 입력, 재정렬 드래그, 날짜·색 입력) | [ui-sdk.md](references/ui-sdk.md) |

없는 묶음이 꼭 필요하면 `pnpm skills:setup --optional <묶음>`을 제안한다.

## 도구
- **부품 더하기**: `.agents/skills/shadcn/SKILL.md`를 읽고 `pnpm --filter @<프로젝트>/ui exec shadcn <명령>`으로 `packages/ui`에 넣는다. 루트에서 `npx shadcn`을 실행하지 않는다.
- **이미지 그리기**: 있는 길을 이 순서로 쓴다. ① 지금 도구의 이미지 기능(Codex와 Grok Build `image_gen`, Antigravity `generate_image`) ② impeccable을 골랐고 `OPENAI_API_KEY`가 있으면 `impeccable generate-image`(비용은 사용자의 OpenAI 계정에 나온다) ③ Codex CLI가 ChatGPT로 로그인되어 있으면 `gpt-image` 스킬(`bootstrap`은 사용자가 요청할 때만) ④ 없으면 이미지 없이도 서는 구성으로 만들고 사용자에게 받을 것을 적는다. 만든 이미지를 실제 사람, 행사, 성과의 증거로 내세우지 않는다.
- **키**: 세션을 열 때 훅이 프로젝트와 작업 폴더의 `.env`에서 `OPENAI_API_KEY`만 셸에 넣는다. 셸에 없으면 `node scripts/load-keys.mjs -- <명령>`으로 그 명령에만 넣는다. 값을 출력하거나 다른 파일에 쓰지 않는다.
- **접근성만 점검**: `web-design-guidelines`(`.agents/skills/web-design-guidelines/SKILL.md`)로 코드를 보고 `파일:줄`로 보고한다.
- **제작 표시(선택)**: 사용자가 원하면 하단에 `apps/web/src/components/prokit-credit.tsx`의 `<ProkitCredit />`를 둔다. 빼거나 모양을 바꿔도 된다.
- **팩의 설정을 바꿀 때**: [references/preset-settings.md](references/preset-settings.md)
