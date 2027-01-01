# web-design-engineer 보조 (선택 묶음 `web-design-engineer`)

`.agents/skills/web-design-engineer/`가 있을 때만 읽는다. 원본은 [ConardLi/garden-skills](https://github.com/ConardLi/garden-skills)의 `web-design-engineer`(MIT)다. "좋은 디자인은 무에서 시작하지 않는다"는 원칙으로 실제 레퍼런스에 기대어 방향을 잡고, 스타일 레시피(`references/style-recipes/`), 실패 패턴, 5개 차원 채점을 담았다.

## 언제 쓰나
- 두 가지로 쓴다.
  - 방향: 사용자가 스타일 레시피의 이름을 지목했거나("Linear처럼", "Stripe Press처럼") 요청이 모호해 방향이 필요한 화면. 한 화면에 방향 묶음은 하나만 쓴다.
  - 지목한 이름이 디자인 카탈로그(design-flow "디자인 고르기")에도 있으면 카탈로그의 `DESIGN.md`가 방향이다. 레시피는 카탈로그에 없는 값(모션, 밀도)만 참고한다.
  - 채점: 설치되어 있으면 `prokit-designer`가 5개 차원 채점을 더한다.
- 이 스킬은 페이지, 대시보드, 프로토타입, 비평까지 스스로 불린다. 위 두 경우가 아니면 쓰지 않는다.

## 프로젝트 규칙이 앞선다
- 스킬의 결과물은 CDN을 쓰는 단일 HTML 파일이다(인라인 Babel, Tailwind·Lucide CDN 금지, `Landing Page.html` 같은 파일). 이 프로젝트에서는 HTML 파일을 만들지 않는다. 코드는 Next.js App Router, `packages/ui`의 shadcn, 토큰으로 쓴다.
- 스킬이 요구하는 디자인 시스템 선언(팔레트, 서체, 간격, 반경, 그림자, 모션)은 브리프에 쓴다. 확정한 값은 토큰과 `DESIGN.md`로 둔다. `brand-spec.md`를 따로 만들지 않는다.
- 색은 토큰으로만 쓴다. 스킬의 `oklch()` 확장 색은 토큰 정의에서만 쓴다.
- 금지 서체 목록과 "색 넷 이하, 서체 둘 이하"는 참고 기준이다. 한글 서체는 assets "서체"를 따른다.
- 아이콘은 `components.json`의 `iconLibrary`를 쓴다. `[icon]` 자리 표시는 남기지 않는다.
- 스킬의 `yt-dlp`·`ffmpeg` 에셋 수집은 사용자가 요청할 때만 쓴다.

## 언제 무엇을 하나
| 때 | 할 일 |
|---|---|
| 방향 | 레시피를 지목했으면 `references/style-recipes/INDEX.md`에서 그 레시피를 찾아 팔레트, 서체, 간격, 반경, 그림자, 모션 값을 스타일 질문의 선택지로 낸다. 없으면 지어내지 않고 "레시피에 없음"이라고 알린다. 모호하면 Design Direction Advisor처럼 서로 다른 계열의 방향 셋을 낸다. 고른 레시피와 까닭을 브리프에 적는다 |
| 브리프 | Design Read와 다섯 다이얼(시각 변주, 모션, 밀도 등 1\~10)을 적는다 |
| 만들기 | 고른 레시피의 값을 토큰으로 옮기고 `.agents/skills/web-design-engineer/SKILL.md`와 그 레시피 파일을 읽고 만든다 |
| 디자이너가 볼 때 | `SKILL.md`의 "Step 7: Critique"와 `references/critique-guide.md`(꼴, 가중치, 기준)를 읽고 5개 차원(철학 일치, 시각 위계, 완성도, 기능성, 독창성. 각 0\~10)을 채점해 `score`에 적는다 |
