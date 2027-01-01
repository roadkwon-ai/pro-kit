# 디자인 방향

첫 화면과 리디자인에서만 읽는다. 이미 정한 디자인으로 화면을 더할 때는 [page-plan.md](page-plan.md)와 [assets.md](assets.md)면 된다. 화면의 성격은 이렇게 부른다: 앱 화면(대시보드, 목록, 설정, 편집기)은 **Operate**, 랜딩과 가격 페이지는 **Persuade**, 문서와 도움말은 **Read**다.

## PRODUCT.md
제품 맥락의 정본이다. 절은 Platform, Stack, Users, Purpose, Positioning, Brand Commitments, Principles, Accessibility다. PRD에 있는 답은 초안으로 보여 주고, 없는 것만 묻는다. 답을 받기 전에는 만들지 않는다. 추정으로 채우면 다음 세션이 묻지 않고 지나간다.

## 디자인 고르기
첫 화면이나 리디자인에서만 쓴다. 이미 만든 제품 화면이 있으면 `DESIGN.md`가 없어도 그 화면을 따른다. 카탈로그는 셋이다.

| 카탈로그 | 범위 | 후보 목록 | 원문 | 미리 보기 |
|---|---|---|---|---|
| getdesign.kr | 한국 서비스 | `https://www.getdesign.kr/llms.txt` (분야, 한 줄 설명) | `https://www.getdesign.kr/services/<slug>/DESIGN.md` | `https://www.getdesign.kr/services/<slug>` |
| awesome-design-md (getdesign.md의 원본 저장소) | 해외 제품. AI, 개발자 도구, 핀테크, 커머스, 자동차, 1990년대 웹 | `https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/README.md`의 Collection 절 (분야별 제목, 한 줄 설명) | `https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/<slug>/DESIGN.md` | `https://getdesign.md/<slug>/design-md` |
| Refero Styles | 해외 제품 웹사이트 1,300개 이상. 랜딩, 가격, 브랜드 페이지처럼 시각 연출이 큰 화면에 특히 강하다 | 분류 페이지 `https://styles.refero.design/design-styles/<분류>`. 분류 목록은 `https://styles.refero.design/sitemaps/collections.xml` | 페이지의 "Download DESIGN.md" 버튼 (3번) | `https://styles.refero.design/style/<id>` |

1. **후보 추리기**: `PRODUCT.md`(없으면 요청 내용)에서 서비스 분야, 주 화면의 모드(Operate, Persuade, Read), 정보 밀도, 어조, UI 언어를 뽑는다.
   - 목록은 `curl -s`로 받는다. 화면 유형과 관계없이 세 카탈로그를 모두 본다. 화면 유형은 순위에만 쓴다: 한국어 서비스는 getdesign.kr, 해외 제품 톤이나 개발자 도구는 awesome-design-md, 랜딩·가격·브랜드 페이지(Persuade)나 강한 시각 연출은 Refero 후보를 앞에 둔다.
   - awesome-design-md: `<slug>`는 README의 항목 링크에서 뽑는다. 미리 보기 주소는 없는 slug에도 200을 주므로 있는지는 원문 주소(없으면 404)로 본다. frontmatter가 없는 파일은 뒤로 둔다.
   - Refero: 분류 페이지 전부(`collections.xml`의 `design-styles/` 주소)에서 `/style/<id>` 링크와 짧은 설명을 뽑고, 후보의 `/style/<id>` 페이지를 `curl`로 받아 설명, Brand 색, 서체를 확인한다. 사이트 검색은 robots.txt가 막은 `/api/`를 불러서 돌아가므로 쓰지 않는다.
   - 브랜드를 지목하면("넷플릭스처럼") 세 카탈로그 모두에서 그 브랜드를 찾는다: getdesign.kr `llms.txt`, awesome-design-md README, Refero 분류 페이지 전부.
     - Refero 분류에 없으면 웹 검색 `site:styles.refero.design <브랜드> design system`으로 찾고, 제목이 아니라 본문의 브랜드 이름으로 확인한다.
     - 찾은 원문이 1위다. 같은 브랜드의 스타일이 여럿이면 모두 후보로 두고 원문 첫머리의 기준 화면과 추출일을 함께 적는다.
     - 세 곳 모두 없으면 "카탈로그에 없음"이라고 적고 같은 분야 후보를 낸다.
   - 목록에 없는 브랜드는 지어내지 않는다.
2. **묻기**: 1~3위를 한 질문으로 제시한다.
   - 후보마다 카탈로그 이름, 이유 한 줄(화면 유형, 밀도, 색 전략, 서체), 미리 볼 주소(위 표)를 붙인다.
   - 대표 색과 서체는 후보 원문에서 확인한 값으로 적는다. frontmatter에 `colors.primary`가 없으면 본문 Colors 절이 브랜드 색이라고 한 값을 적고(Refero는 Color Palette의 Brand), 그것도 없으면 "원문에 대표 색 없음"이라고 적는다. 사용자는 이 값을 보고 대표 색을 정한다.
   - "카탈로그 없이 주 UI 스킬로 정하기"(hallmark는 테마 배정. UI 스킬이 없으면 "카탈로그 없이 직접 정하기")를 선택지에 넣는다.
   - 같은 질문에서 대표 색을 원본대로 쓸지 제품 색으로 바꿀지 묻는다. 같은 업종에서 원본 색을 그대로 쓰면 원래 브랜드와 헷갈린다.
   - 사용자가 추천대로 하라고 하면 1위를 쓴다.
3. **받기**: `.agents/skills/use-design-md/SKILL.md`를 읽고 그 절차로 원문(위 표)을 받는다. 토큰 값이 바뀌면 안 되므로 WebFetch 대신 `curl`을 쓴다.
   - Refero는 원문 주소가 없다. 버튼을 누르면 브라우저가 파일을 만든다. `agent-browser --session refero-<id> open https://styles.refero.design/style/<id>` 다음 `agent-browser --session refero-<id> download '[aria-label="Download DESIGN.md"]' /tmp/refero-<id>.md`로 받고 그 세션을 닫는다. 받지 못하면 `curl`로 받은 페이지 HTML의 DESIGN.md 탭 `<pre><code>` 내용을 쓴다. HTML 엔티티와 `\n`(줄바꿈 이스케이프)을 풀면 버튼으로 받은 파일과 같다. 그것도 없으면 사용자에게 그 페이지의 버튼으로 받아 프로젝트 루트에 두라고 요청하고 멈춘다.
4. **저장**: 프로젝트 루트에 `DESIGN.md`로 둔다.
   - `name`은 제품 이름으로 바꾸고 카탈로그 메타(`slug`, `logo`, `created_at`, `last_updated`)는 지운다. frontmatter 바로 아래에 출처 주소와 받은 날짜를 한 줄 적는다.
   - 로고와 원래 브랜드·디자인 시스템 이름은 화면에 쓰지 않는다(`use-design-md`의 `references/apply-guide.md` 6절).
   - Refero 원문에는 Google 명세 frontmatter가 없다(lint: `No YAML content found`). 본문은 두고 맨 위에 frontmatter를 만든다. 값은 본문 표에서 그대로 옮기고 표에 없는 값은 만들지 않는다. `colors`는 Tokens — Colors 표(Brand 색이 `primary`, 나머지는 표 이름을 kebab-case로), `typography`는 Type Scale 표, `rounded`는 Border Radius 표(`50%` 같은 `%` 값은 명세 단위가 아니라 옮기지 않는다), `spacing`은 Spacing Scale 표, `components`는 Components 절에서 값이 적힌 것이다. 제목 줄(`# <브랜드> — Style Reference`)은 제품 이름으로 바꾼다. `Similar Brands` 절(다른 브랜드 이름)과 `Quick Start` 절(shadcn 변수 대신 `--color-<이름>`, `--text-<역할>` 토큰을 새로 만드는 예시)은 지운다.
   - 전용 서체는 파일이 적은 대체 서체나 공개 서체로 바꾼다. Refero는 서체마다 `Substitute`를 적어 둔다.
   - 아이콘은 원래 브랜드의 세트 대신 `packages/ui/components.json`의 `iconLibrary`를 쓴다.
   - 저장한 뒤 아래 "DESIGN.md 검사"의 lint를 실행한다.
5. **적용**: 화면을 만들기 전에 토큰을 `packages/ui/src/styles/globals.css`의 shadcn 변수로 옮긴다(apply-guide 1~3절). 글자 크기 토큰은 새 이름(`--text-body-md`)을 만들지 않고 Tailwind 기본 이름(`--text-sm` 등)의 값을 바꾼다. `cn()`은 모르는 `text-<이름>`을 글자색으로 보고, 같은 요소의 색 클래스와 겹치면 지운다(`cn("text-body-md text-muted-foreground")` → `text-muted-foreground`). 그 뒤로는 이 파일이 시각 세계다. 덮어쓰지 않고 프로젝트가 바꾼 토큰만 더한다.

<!-- edition:pro -->
## 기존 디자인으로 DESIGN.md 만들기
기존 프로젝트(`projectType`이 `early`·`operating`·`migration`)에서 사용자가 디자인 방향을 "기존 디자인 유지"로 정했고 `DESIGN.md`가 없을 때 쓴다. 새 스타일을 고르지 않고 지금 있는 디자인을 [DESIGN.md 명세](https://github.com/google-labs-code/design.md) 형식으로 옮긴다.
1. **근거 모으기**: 운영 화면 코드(전역 CSS 변수, Tailwind 설정이나 `@theme`, 테마 파일, 컴포넌트 라이브러리), 디자인 시스템 문서(예: `docs/design-system.md`), 프로토타입(`prototype/`), 정밀 분석의 "디자인 자산" 절을 읽는다. migration은 `.dev-cycle.json`의 `legacy.path`(기존 서비스의 CSS, 테마, 템플릿)에서 모은다. 이 폴더의 화면은 Better-T-Stack 기본 화면이라 근거가 아니다. 토큰마다 어느 파일에서 왔는지 적어 둔다.
2. **만들기**: 이 프로젝트에 실제 운영 화면 코드가 있으면(operating) 지금 화면에서 만들고(impeccable이면 `reference/document.md`), 아래 형식과 다르면 맞춘다. 이 프로젝트의 화면이 Better-T-Stack 기본 화면뿐이면(early, migration) 1번 근거 파일의 값으로 직접 쓴다.
   - frontmatter 토큰: `name`, `colors`, `typography`, `rounded`, `spacing`, `components`(있는 것만)
   - 본문 절 순서: `## Overview`, `## Colors`, `## Typography`, `## Layout`, `## Elevation & Depth`, `## Shapes`, `## Components`, `## Do's and Don'ts`(근거가 없는 절은 빼고 `omitted`에 적는다)
   - 근거에 없는 값은 지어내지 않는다. 화면에서 실제로 쓰는 값만 옮기고, 쓰지 않는 문서 값은 "Do's and Don'ts"에 메모한다.
3. **검사**: 아래 "DESIGN.md 검사"의 lint를 실행한다.
4. **확인**: 색, 서체, 간격·반경, 주요 컴포넌트 요약과 토큰별 출처를 보여 주고 사용자 확인을 받는다.
5. **적용**: early와 migration은 토큰을 `packages/ui/src/styles/globals.css`의 shadcn 변수로 옮긴다("디자인 고르기" 5번과 같다). operating(adopt)은 기존 토큰 파일이 정본이라 코드를 바꾸지 않고, `DESIGN.md`는 그 기록이다.
<!-- /edition -->

## 리디자인
시각 세계를 바꾸는 요청이다. 제품 사실, 문구, 기능은 지키고 옛 모양은 반례로 본다.
1. **지금 화면**: `pnpm dev-cycle check --url /화면`으로 찍고, 사진을 `.prokit/before/`로 옮겨 둔다. 사진을 보고 약한 곳을 적는다.
2. **새 세계 고르기**: 위 "디자인 고르기"로 1\~3위를 낸다. 옛 모양과 같은 계열만 내지 않는다.
3. **브리프**: "버릴 것"(약한 곳, 옛 모양의 특징)과 "지킬 것"(제품 사실, 문구, 기능, 접근성)을 적는다.
4. **만들기**: 카탈로그에서 새로 받은 `DESIGN.md`는 옛 파일을 대신한다. 보고에는 전후 사진을 나란히 둔다.

## DESIGN.md 검사
`DESIGN.md`는 Google [DESIGN.md 명세](https://github.com/google-labs-code/design.md)를 따른다(impeccable `document`, getdesign.kr, awesome-design-md. Refero 원문은 저장할 때 frontmatter를 붙여 맞추고, hallmark의 `design.md` 형식은 쓰지 않는다). `DESIGN.md`를 쓰거나 고친 뒤 프로젝트 루트에서 명세의 CLI로 확인한다. 설치하지 않고 실행하며, 실행이 실패해도 막지 않는다.

- **lint**: `pnpm dlx @google/design.md lint DESIGN.md`. 결과별 처리는 다음과 같다.
  - `missing-primary`: 대표 색(사용자가 제품 색을 골랐으면 그 색)을 `colors.primary`로 더한다. shadcn `--primary`로 옮길 값이다.
  - `token-like-ignored`, `unknown-key`: 명세 밖에 놓여 무시되는 토큰이다. 명세 자리(`components` 등)로 옮긴다.
  - `contrast-ratio`: 그 색 쌍을 globals.css로 옮길 때 WCAG AA에 맞춘다.
  - `rounded`의 `%` 값 오류: getdesign.kr 원문은 카탈로그가 알려진 한계로 적어 둔 값이라 바꾸지 않는다. Refero에서 옮긴 frontmatter라면 그 값을 뺀다.
  - `section-order`: 절을 명세 순서(Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts)로 옮긴다. 내용은 바꾸지 않는다.
  - `No YAML content found`: frontmatter가 없다. 저장 단계의 Refero 방식으로 만든다.
  - `orphaned-tokens`, 명세에 없는 하위 토큰 경고, info: 카탈로그가 일부러 넓게 둔 것이라 고치지 않는다.
- **diff** (카탈로그에서 들여온 파일에 바뀐 것을 더할 때): 실행 전에 `cp DESIGN.md /tmp/DESIGN.before.md`로 이전 판을 두고, 끝난 뒤 `pnpm dlx @google/design.md diff /tmp/DESIGN.before.md DESIGN.md`를 실행한다. 토큰 묶음마다 `removed`가 비어 있어야 merge다. 비어 있지 않으면 지워진 토큰을 되살리고 보고한다. `regression`은 lint 건수만 비교하므로 이 확인을 대신하지 않는다.
