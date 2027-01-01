# visual-critique 보조 (선택 묶음 `visual-critique`)

`.agents/skills/critique-visual-hierarchy/`가 있을 때만 읽는다. 원본은 [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills)(MIT)의 `visual-critique` 플러그인에 든 일곱 스킬이다. 설치기는 skills CLI로 스킬만 받으므로 플러그인 명령 `/critique-screen`은 없다. 그 명령이 하던 순서를 아래 "화면 비평"대로 한다.

## 언제 쓰나
- 설치되어 있으면 `prokit-designer`가 화면을 볼 때 함께 읽는다. 사용자가 "화면 비평해줘", "critique-screen"이라고 해도 이 순서로 한다.
- 주 UI 스킬이 impeccable이면 평가 기준이 비슷하므로 설치하지 않아도 된다.

## 화면 비평
입력은 찍어 둔 사진이다. 일곱 스킬의 `SKILL.md`를 이 순서로 읽고 각 차원을 본다. 차원마다 관찰, 문제, 고칠 것과 `pass`·`minor issue`·`major issue`를 적는다.

| 순서 | 스킬 | 보는 것 |
|---|---|---|
| 1 | `critique-visual-hierarchy` | 시선 진입점, 흐름, 무게, 강조 |
| 2 | `critique-brand-consistency` | 분위기, 말투, 토큰 준수 |
| 3 | `critique-composition` | 균형, 여백, 리듬, 게슈탈트 |
| 4 | `critique-typography` | 크기 체계, 가독성, 일관성, 토큰 준수 |
| 5 | `critique-color` | 대비(4.5:1, 3:1), 팔레트, 의미 색, 접근성 |
| 6 | `critique-affordance` | 눌러 보이는지, 상태, CTA, 찾기 쉬운지(44px 터치 영역) |
| 7 | `critique-information-density` | 인지 부하, 내용 우선순위, 훑는 흐름, 점진적 노출 |

지적은 사용성, 접근성, 브랜드를 깨뜨리면 high, 이번에 고칠 것이면 medium, 여유가 있을 때 고칠 것이면 low다. 항목마다 어느 차원인지 적는다.

## 프로젝트 규칙이 앞선다
- `critique-brand-consistency`는 루트의 `mood.md`, `voice.md`, `tokens.md`를 찾는다. 이 프로젝트에서는 만들지 않는다. 분위기와 말투는 `PRODUCT.md`, 토큰은 `DESIGN.md`와 `globals.css`를 그 자리로 알려 준다. 둘 다 없으면 이 차원은 건너뛰었다고 적는다(브랜드 규칙을 지어내지 않는다).
- 비평하는 동안 코드를 고치지 않는다.
