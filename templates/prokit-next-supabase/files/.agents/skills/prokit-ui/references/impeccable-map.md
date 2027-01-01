# impeccable로 할 때

`.agents/skills/impeccable/SKILL.md`를 파일로 읽고 그 절차를 쓴다. Skill 도구로 부르면 개인 전역 impeccable이 먼저 뜰 수 있다. 아래의 `reference/`는 그 폴더 안의 경로다.

| 순서 | 쓰는 것 |
|---|---|
| 맥락 | 프로젝트 루트에서 `.agents/skills/impeccable/scripts/impeccable context`(화면이 정해졌으면 `--target <경로>`). 실패하면 되풀이하지 않고 `PRODUCT.md`와 `DESIGN.md`를 직접 읽는다 |
| 방향 | 제품 질문은 `reference/init.md`. 카탈로그에서 고르면 받은 `DESIGN.md`가 시각 세계다. 직접 정하면 `reference/new-work.md`와 `reference/new-work-world.md` |
| 브리프 | `reference/shape.md` |
| 만들기 | `reference/new-work.md`, 화면의 성격에 맞는 `reference/mode-operate.md`(앱 화면)·`mode-persuade.md`(랜딩, 가격)·`mode-read.md`(문서), 쓰기 직전에 `reference/craft-floor.md` |
| 구성 고르기 | 사용자가 구성을 고르게 해 달라고 할 때만. `reference/new-work.md`의 세 구성을 보여 주는 화면을 열고, 고를 때까지 그 화면의 코드를 쓰지 않는다. 시안을 그리지 말라고 했거나 그릴 수 없으면 구성도로 보인다 |
| 이미지 | 시안을 먼저 그려 확인받고 만드는 길은 `reference/new-work-comp.md`와 `reference/visualize.md` |
| 자동 검사 | `check`가 떠 있는 화면에 `impeccable detect`를 돌린다. 실제 문제면 고친다. 사용자가 정한 것이거나 틀린 지적이면 `impeccable hooks ignore-value <규칙> <값> --shared --reason "<누가 왜>"`로 그 값만 끈다. 규칙 전체나 파일 전체를 끄는 일은 사용자에게 묻는다 |
| 남의 눈 | `prokit-designer`가 `reference/critique-rubric.md`로 본다. 자동 검사의 결과는 디자이너에게 알려 주지 않는다. 먼저 들으면 그쪽으로 기운다. `critique`와 `audit` 명령을 따로 돌리지 않는다. 같은 일을 두 번 하게 된다 |
| 다듬기 | 사용자가 더 다듬어 달라고 할 때만. 마감 `polish`, 밋밋하면 `bolder`, 과하면 `quieter`, 글자 `typeset`, 간격 `layout`, 색 `colorize`, 문구 `clarify`, 움직임 `animate`, 빈 상태와 첫 사용 `onboard`, 깨지는 입력 `harden` |
| 정본 | `reference/document.md`. 이미 있는 `DESIGN.md`는 merge로 바뀐 것만 더한다 |

- 사용자가 `critique`나 `audit`을 이름으로 요청하면 그 명령의 절차대로 메인 세션에서 한다. 두 평가자를 따로 띄우고 결과를 합칠 때까지 서로 보이지 않게 한다.
- 편집마다 검사하는 훅(`hooks on`)은 켜지 않아도 된다. 같은 검사를 `check`가 한다. 이미 켰으면 두어도 된다.
- `CONTEXT_STALE` 안내는 보고만 한다.
