# 스킬 구조 한눈에

> 한눈에: 프로킷의 규칙, 스킬, 에이전트가 어떻게 이어지는지 도식으로 한 번에 봐요. 늘 읽는 것은 `AGENTS.md` 한 쪽이고, **스킬은 그 일을 할 때만 열어요.**

## 전체 구조

```mermaid
---
config:
  flowchart:
    wrappingWidth: 190
---
flowchart TB
  accTitle: 규칙, 스킬, 에이전트가 이어지는 모습
  accDescr: 요청은 AGENTS.md의 순서를 아는 메인 에이전트가 받아요. 큰 일이면 dev-cycle 스킬과 두뇌를, 새 화면이면 ui 스킬과 UI 스킬을, 그 분야의 일이면 분야 스킬과 공식 스킬을 열어요. 만든 것은 check가 확인하고 필요하면 다른 에이전트가 봐요.
  REQ["요청"] --> MAIN["메인 에이전트<br/>AGENTS.md의 순서"]
  MAIN -.->|"큰 일 · 막혔을 때"| DC["prokit-dev-cycle<br/>+ 고른 두뇌"]
  MAIN -.->|"새 화면 · 리디자인"| UI["prokit-ui<br/>+ 고른 UI 스킬<br/>+ 디자인 보조"]
  MAIN -.->|"그 분야의 일"| DOM["분야 스킬<br/>+ 공식 스킬"]
  MAIN --> CHECK["pnpm dev-cycle check"]
  CHECK -.->|"크거나 위험하면"| EYES["reviewer · tester<br/>designer"]
  EYES --> MAIN
```

점선은 필요할 때만 가는 길이에요. 작은 일은 실선만 지나요.

| 도식에 나온 것 | 들어 있는 것 | 더 읽을 쪽 |
|---|---|---|
| `AGENTS.md` | 일하는 순서, 데이터와 화면의 규칙, 지킬 것 | [하네스 엔지니어링](../concepts/harness.md) |
| `prokit-dev-cycle`, 두뇌 | 기획, 계획, Task 루프, 막혔을 때, 마무리 | [기획과 진행 계획](../concepts/project-plan.md), [두뇌와 과설계 방지 흐름](brain-flow.md) |
| `prokit-ui`, UI 스킬, 디자인 보조 | 디자인 방향, 사이트맵, 브리프, 재료 | [UI/UX 흐름](../design/ui-flow.md), [프로킷 UI 스킬셋](../design/ui-skillset.md) |
| 분야 스킬, 공식 스킬 | <!-- edition:pro -->`prokit-web`, `prokit-api`, `prokit-db`, `prokit-deploy`, <!-- /edition -->`prokit-pack-use`와 도구 제작사의 스킬 | [prokit 스킬](prokit-skills.md), [공식 스킬과 연결](official-skills.md) |
| `check` | 타입, 린트, 빌드, 테스트, 화면, 사용 시나리오 | [기계 확인과 사용자 확인](../concepts/audit-and-confirm.md) |
| reviewer, tester, designer | 코드를 읽고, 앱을 써 보고, 화면을 보는 에이전트 | [글쓴이 하나와 남의 눈](../concepts/agent-roles.md) |

## 무엇을 골라도 같은 것과 달라지는 것

| 고르는 것 | 달라지는 곳 | 그대로인 곳 |
|---|---|---|
| 두뇌 | 기획과 계획에서 묻는 법, 막혔을 때의 방법 | 만들고 확인하는 순서, 결과물의 파일 |
| 과설계 방지 | 만드는 동안 지키는 기준 | 보안, 입력 검증, 접근성 |
| UI 스킬 | 디자인 방향과 만드는 법, 자동 검사의 종류 | `DESIGN.md`, 브리프, 화면에서 재는 것 |
| 디자인 보조 | 그 화면의 방향, 움직임, 볼 기준 | 주 UI 스킬의 흐름 |

## 구성을 고르고 바꾸는 흐름

```mermaid
---
config:
  flowchart:
    wrappingWidth: 200
---
flowchart TB
  accTitle: 구성을 고르고 바꾸는 흐름
  accDescr: 만들 것의 설명이나 PRD로 prokit-init이 구성을 추천하고, install.sh가 설치하고, .dev-cycle.json에 기록해요. 개발하면서 prokit-skills-manage로 바꾸면 다시 기록하고, prokit-skills-update로 새 판으로 올려요.
  PRD["만들 것의 설명<br/>(PRD가 있으면 함께)"] --> INIT["prokit-init<br/>구성 추천과 고르기"]
  INIT --> INS["install.sh<br/>고른 구성 설치"]
  INS --> CFG[".dev-cycle.json<br/>구성 기록"]
  CFG --> DEV(["개발하면서"])
  DEV -->|"바꿀 때"| CH["prokit-skills-manage"]
  DEV -->|"올릴 때"| UP["prokit-skills-update"]
  CH -.->|"다시 기록"| CFG
```

바꾸는 말은 “두뇌 바꿔줘”, “UI 스킬을 hallmark로 바꿔줘”, 올리는 말은 “스킬 업데이트해줘”예요. `pnpm skills:check`로 지금 상태를 볼 수 있어요.

## 관련 문서

- [스킬과 에이전트](README.md)
- [하네스 엔지니어링](../concepts/harness.md)
- [두뇌와 과설계 방지 흐름](brain-flow.md)
