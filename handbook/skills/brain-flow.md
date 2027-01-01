# 두뇌와 과설계 방지 흐름

> 한눈에: 두뇌는 큰 일의 앞부분(기획, 계획)과 막혔을 때를 이끌고, 과설계 방지 스킬은 만드는 내내 “얼마나 작게 만들지”를 지켜요. **무엇을 골라도 만들고 확인하는 순서는 그대로예요.** 고르는 법은 [두뇌와 선택 스킬](brains.md)에 있어요.

## 어디에 붙나

```mermaid
---
config:
  flowchart:
    wrappingWidth: 210
---
flowchart TB
  accTitle: 두뇌와 과설계 방지 스킬이 붙는 곳
  accDescr: 큰 일이면 두뇌가 기획과 계획을 이끌어 PRD와 Task 표를 남겨요. 그 뒤 만들고 확인하는 루프는 프로킷이 맡고, 과설계 방지 스킬은 만드는 동안 기준을 지켜요. 같은 실패가 이어지면 두뇌의 디버깅 방법을 써요.
  P["기획<br/>두뇌가 이끌어요<br/>→ docs/prd.md"] --> L["계획<br/>두뇌가 이끌어요<br/>→ tasks/plan.md"]
  L --> M["만들기<br/>프로킷의 순서<br/>+ 과설계 방지 스킬의 기준"]
  M --> C["check와 남의 눈<br/>프로킷"]
  C -->|"다음 Task"| M
  C -.->|"같은 실패가<br/>세 번 이어지면"| D["막혔을 때<br/>두뇌의 디버깅 방법"]
  D -.-> M
```

작은 일(화면 하나, 버그 하나)에는 두뇌를 부르지 않아요. 바로 만들고 확인해요.

## 왜 두뇌에게 전부 맡기지 않나

두뇌마다 자기만의 구현 루프와 리뷰, 마무리가 있어요. 그대로 쓰면 프로킷의 확인과 겹쳐서 같은 일을 두 번 하거나, 서로 다른 순서를 따르느라 길어져요. 두뇌가 가장 잘하는 일은 무엇을 만들지 묻고 정하고 나누는 일이에요. 그래서 거기까지 맡기고, 만들고 확인하는 일은 프로킷이 해요.

두뇌의 스킬이 이런 일을 하려 하면 하지 않아요.

- 자기 구현 루프나 병렬 작업 모드로 넘어가기
- 커밋, push, PR, 브랜치 만들기<!-- edition:pro -->, 배포<!-- /edition -->
- `AGENTS.md`나 전역 설정 고치기
- `tasks/plan.md`에 자기 꼴로 쓰기

## 두뇌마다 쓰는 스킬

| 두뇌 | 기획(요구 → PRD) | 계획(설계 → Task) | 막혔을 때 |
|---|---|---|---|
| 없음(기본 AI) | 프로킷의 질문법(`grilling`)과 PRD 틀 | 프로킷의 계획 틀 | 작게 다시 일으키고 원인 후보를 하나씩 확인 |
| `agent-skills` | `idea-refine`, `interview-me` → `spec-driven-development` | `planning-and-task-breakdown` | `debugging-and-error-recovery` |
| `gstack` | `office-hours`, `plan-ceo-review` | `plan-eng-review`, `plan-design-review` | `investigate` |
| `superpowers` | `brainstorming` | `writing-plans` | `systematic-debugging` |
| `mattpocock` | `grilling`, `/grill-with-docs` | 고른 추가 스킬(`codebase-design`, `prototype`, `research`) | `diagnosing-bugs` |
| `compound-engineering` | `ce-ideate`, `ce-brainstorm` | `ce-plan`, `ce-doc-review` | `ce-debug` |
| `pstack` | `in-your-own-words`, `grilling` | `poteto-mode`의 플레이북, `architect` | `poteto-mode`의 Bug fix와 Perf |
| `openspec` | `openspec-explore` → `openspec-propose` | 같은 변경의 `design.md`와 `tasks.md` | 없음처럼 |
| `spec-kit` | `speckit-constitution` → `speckit-specify` → `speckit-clarify` | `speckit-plan` → `speckit-tasks` → `speckit-analyze` | 없음처럼 |
| `oh-my` | `deep-interview` | `omc-plan`, `ralplan` | `trace` |

- 두뇌가 자기 폴더에 문서를 쓰면(`openspec/`, `specs/`) 확정한 내용을 `docs/prd.md`에서 이어요. 결과물은 어떤 두뇌든 `docs/prd.md`와 `tasks/plan.md`예요.
- 여럿을 고르면 단계마다 스킬이 있는 첫 두뇌를 써요. 첫 값이 주 두뇌예요.
- 지금 쓰는 도구가 그 두뇌를 지원하지 않으면 없음처럼 해요.

## 과설계 방지 스킬이 하는 일

새 코드를 쓰기 전에 위에서부터 물어요. 무엇을 골라도, 고르지 않아도 지키는 순서예요.

1. 지금 필요한가요? 아니면 만들지 않아요.
2. 이미 코드에 있나요? 있으면 그대로 써요.
3. 표준 라이브러리나 플랫폼 기능에 있나요?
4. 설치된 의존성에 있나요?
5. 모두 아니면 가장 짧게 동작하는 코드를 써요.

보안, 입력 검증, 접근성, 내가 요청한 것은 이 순서로 빼지 않아요.

| 스킬 | 더해 주는 것 |
|---|---|
| `ponytail` (추천) | 늘 켜지는 모드로 기준을 지켜요. `/ponytail-review`로 한 번 더 볼 수 있어요 |
| `caveman` | 일마다 간결한 틀을 써요. `/caveman`으로 답도 짧게 해요 |
| `karpathy` | 네 원칙(생각, 단순함, 정밀 수정, 검증 목표)을 담은 지침 하나예요 |
| 없음 | `AGENTS.md`의 규칙과 `prokit-reviewer`의 눈으로 해요 |

일부러 한계를 둔 단순화는 코드에 `shortcut:` 주석으로 적어요. 어디까지 되고 언제 바꿔야 하는지가 남아요.

## 관련 문서

- [두뇌와 선택 스킬](brains.md)
- [기획과 진행 계획](../concepts/project-plan.md)
- [스킬 구조 한눈에](skill-map.md)
- [일 하나가 끝나기까지](../concepts/dev-cycle.md)
