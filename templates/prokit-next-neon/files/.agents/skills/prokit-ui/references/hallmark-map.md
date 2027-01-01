# hallmark로 할 때

`.agents/skills/hallmark/SKILL.md`를 파일로 읽고 그 절차를 쓴다. Skill 도구로 부르면 개인 전역 hallmark가 먼저 뜰 수 있다. 아래의 `<skill>`은 그 폴더다. 스크립트는 프로젝트 루트에서 `node <skill>/scripts/<이름>.mjs`로 돌린다. 공개 웹 페이지에 가장 강하고, 로그인 뒤 화면은 앱 화면 범위(`references/flow.md` "App screens", `--scope app`)로 한다.

| 순서 | 쓰는 것 |
|---|---|
| 맥락 | 0단계 사전 점검 |
| 방향 | `DESIGN.md`가 있으면 그것이다. 없으면 카탈로그 후보와 함께 테마 배정 셋(`theme.mjs deal --genre <장르> --prompt "<요청>" --log .hallmark/log.json`)을 낸다. 고른 테마의 `references/themes/<slug>.md`만 읽는다 |
| 브리프 | 2단계 Shape와 5단계 Picks 블록을 브리프에 넣는다 |
| 재료 | 사진 목록은 `theme.mjs photos "<주제>" --theme <slug>`, 제품 화면은 `capture.mjs`. 출처를 푸터와 보고에 적고, 찾은 사진을 이 서비스의 제품이나 사람으로 내세우지 않는다 |
| 만들기 | 4단계 Load와 6단계 Build. 첫 화면 영역부터 만든다. `SKILL.md`의 "The Floor"를 지킨다 |
| 자동 검사 | `check`가 바뀐 파일에 `sloplint`를 돌린다. FAIL은 고치고, REFLEX는 고치거나 도장 주석에 까닭을 적는다 |
| 남의 눈 | `prokit-designer`가 `references/review-finish.md`로 본다. hallmark의 마감 리뷰를 따로 띄우지 않는다 |
| 정본 | `references/design-md.md`가 정하는 내용을 DESIGN.md 명세 형식으로 쓴다. 이미 있으면 바뀐 것만 더한다 |

## 이 프로젝트에서 다르게 하는 것
- 1단계 "Ask once"는 방향을 묻는 질문과 한 번에 묻는다.
- 토큰의 정본은 `DESIGN.md`와 `globals.css`다. `theme.mjs scaffold`가 만든 `tokens.css`와 `base.css`의 내용은 `globals.css`의 shadcn 변수와 `@layer base`로 옮기고 파일은 지운다. 도장 주석(테마, 까닭)은 `globals.css` 맨 위에 둔다.
- 서체는 테마의 인상에 가까운 것을 고르되 `next/font`로 받는다. 한글 서체는 [assets.md](assets.md) "서체"에서 고른다.
- `scripts/install-hook.mjs`는 실행하지 않는다. 공유 설정에 이 기기의 절대 경로를 쓴다.
- `.hallmark/log.json`, `.hallmark/salt`, `.hallmark/.gitignore`는 커밋한다.
- 기능을 더하는 일에서는 테마를 다시 배정하지 않는다. 있는 부품과 토큰으로 새 화면만 더한다. 첫 MVP의 `DESIGN.md`에는 색, 서체, 간격만 적고, 쓰는 사람을 만난 뒤에 부품 규칙까지 정한다.
- `globals.css`를 검사에 넣으면 shadcn이 만든 `.dark` 블록이 FAIL로 잡힌다. 이번에 바꾼 줄에서 나온 것만 고친다.
- 화면을 찍는 검사(`--render`)는 `puppeteer-core`가 있어야 한다. 없어도 된다. 사진은 `check`가 찍는다.
