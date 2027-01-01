# ui-design 보조 (선택 묶음 `ui-design`)

`.agents/skills/law-of-proximity/`가 있을 때만 읽는다. 원본은 [Owl-Listener/designer-skills](https://github.com/Owl-Listener/designer-skills)(MIT)의 `ui-design` 플러그인에 든 열아홉 스킬이다. 설치기는 skills CLI로 스킬만 받으므로 플러그인 명령(`/design-screen`, `/type-system`, `/color-palette`, `/responsive-audit`, `/platform-audit`)은 없다. 그 명령이 묶던 스킬은 아래 "명령 대신 읽는 스킬"대로 읽는다.

## 언제 쓰나
- 간격·그리드·타입·색 체계를 새로 정할 때, 그리고 `prokit-designer`가 정돈과 반응형을 볼 때 쓴다. 화면 수가 많은 앱(대시보드, 관리, 목록)에 특히 맞다.
- 게슈탈트 법칙은 기본 AI용 [게슈탈트 지침](gestalt.md)과 같은 축이다. 주 UI 스킬이 `none`이면 그 지침이 정본이고 이 스킬들은 법칙별 상세로 읽는다.

| 묶음 | 스킬 |
|---|---|
| 게슈탈트·지각 법칙 | `law-of-proximity`, `law-of-similarity`, `law-of-closure`, `law-of-continuity`, `law-of-figure-ground`, `law-of-common-region`, `von-restorff-effect`, `aesthetic-usability` |
| 시스템 | `visual-hierarchy`, `spacing-system`, `typography-scale`, `readable-measure`, `layout-grid`, `color-system`, `dark-mode-design`, `responsive-design`, `platform-conventions`, `data-visualization`, `illustration-style` |

## 명령 대신 읽는 스킬
| 하려는 일 | 읽는 스킬 |
|---|---|
| 화면 설계(옛 `/design-screen`) | `layout-grid`, `visual-hierarchy`, `typography-scale`, `color-system`, `spacing-system`, `responsive-design`, `dark-mode-design` |
| 타입 체계(옛 `/type-system`) | `typography-scale`, `visual-hierarchy`, `responsive-design`, `spacing-system`, `layout-grid` |
| 팔레트(옛 `/color-palette`) | `color-system`, `dark-mode-design`, `data-visualization` |
| 반응형 점검(옛 `/responsive-audit`) | `responsive-design`, `layout-grid`, `typography-scale`, `spacing-system`, `visual-hierarchy` |
| 플랫폼 관례 점검(옛 `/platform-audit`) | `platform-conventions`, `responsive-design` |

스킬 설명이 다른 플러그인의 스킬(`jakobs-law`, `theming-system`, `icon-system` 등)을 가리켜도 설치하지 않는다. 필요하면 사용자에게 알린다.

## 프로젝트 규칙이 앞선다
- 간격, 타입 크기, 색, 다크 모드 값은 `DESIGN.md`와 `globals.css` 토큰이 정본이다. 스킬로 정한 체계는 토큰으로 옮기고, 코드에는 토큰만 쓴다.

## 언제 무엇을 하나
| 때 | 할 일 |
|---|---|
| 브리프 | 새 화면이 체계(간격, 타입, 그리드, 색)를 새로 정해야 하면 "화면 설계"나 "타입 체계", "팔레트"의 스킬로 정해 브리프에 적는다. `DESIGN.md`에 이미 있으면 다시 정하지 않는다 |
| 디자이너가 볼 때 | 찍어 둔 사진에서 "반응형 점검"의 스킬과 게슈탈트 법칙으로 덩어리, 정렬, 강조 하나를 본다. 지적에 법칙 이름을 함께 적는다 |
