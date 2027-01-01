# 두뇌와 선택 스킬

> 한눈에: 프로젝트마다 “무엇을 만들지 어떻게 정할지”(두뇌)와 “얼마나 작게 만들지”(과설계 방지 스킬)를 고르거나 고르지 않을 수 있어요. **아무것도 고르지 않으면 지금 쓰는 에이전트가 프로킷에 든 방법으로 진행해요.** 처음 들일 때 `prokit-init` 스킬이 맞는 것에 추천 표시를 붙여 물어보고, 진행 중에는 `prokit-skills-manage`로 바꾸거나 더해요.

## 모르겠으면 이렇게 해요

두뇌와 스킬 이름을 몰라도 괜찮아요. 처음 프로젝트를 만들 때 에이전트가 PRD나 만들고 싶은 것의 설명을 보고 추천을 붙여 물어요. 추천은 `prokit-init` 스킬이 정한 기준으로 만들고, 뭘 골라도 나중에 말로 바꿀 수 있어요.

> [!TIP]
> 고르기 어려우면 `(추천)`이 붙은 것을 고르거나 “알아서 골라줘”라고 답하면 돼요.

| 항목 | 모르겠을 때 | 이유 |
|---|---|---|
| 두뇌 | 추천을 따라요. PRD가 없고 만들 것이 흐리면 질문으로 다듬어 주는 두뇌를, 분명하면 **없음(기본 AI)** 을 권해요 | 두뇌는 기획과 계획, 막혔을 때를 이끌어요. 없음은 지금 쓰는 에이전트가 프로킷에 든 질문법과 틀로 해요. 가장 가벼워요 |
| 과설계 방지 스킬 | `ponytail (추천)` | 요청하지 않은 기능이 늘어나지 않게 가장 작게 만들어 줘요. 항상 첫 선택지로 나와요 |
| 응답 방식 | `i-have-adhd (추천)`. 길고 자세한 설명이 좋다면 SKIP | 설치해도 `/i-have-adhd`로 켤 때만 짧은 답으로 바뀌어서 평소 답은 그대로예요 |
| UI 스킬 | `impeccable (추천)` | 앱 화면과 웹 페이지를 모두 맡고 화면을 여는 자동 검사가 있어요. MVP로 시작해 기능을 하나씩 늘리는 서비스이거나, 새로 만드는 공개 웹 페이지(랜딩, 소개, 가격, 행사, 포트폴리오)가 주 화면이고 로그인 뒤 앱 화면이 적으면 `hallmark` 하나를 추천해요 |
| 화면 디자인 보조 | 추천 조합 | 만들 것에 맞는 조합(기본, 랜딩, 레퍼런스, 쇼케이스, 앱 정돈) 하나가 `(추천)`으로 나와요. 신호가 약하면 UI 스킬이 hallmark일 때 기본 조합(`visual-critique`), 그 밖이면 SKIP이에요 |
| mattpocock 추가 스킬 | 아무것도 고르지 않아요 | 필수 3개(`domain-modeling`, `grilling`, `grill-with-docs`)는 늘 설치돼요. 추가 스킬은 신호가 있는 것만 `(추천)`이 붙어요 |

뜻을 모르는 말은 [처음 보는 용어](../../tutorials/reference/glossary.md#도구)의 “두뇌”, “하네스”, “스킬”을 보세요. [선택 스킬 묶음](optional-bundles.md)은 프로젝트가 정해진 뒤에 더해도 늦지 않아요.

## 처음 들일 때 이렇게 물어요

에이전트가 두뇌, 과설계 방지 스킬, UI 스킬을 묻는 첫 단계부터 각각 전체 선택지와 한 줄 설명을 보여 주고 맞는 항목에 `(추천)`을 붙여요. 추천은 내가 선택하거나 맡기기 전에는 설치하지 않아요.

선택 상자에 전체 목록과 필요한 선택 방식을 담을 수 있으면 그 상자로 물어요. 도구의 한도에 담기지 않으면 항목별 번호나 설치 이름을 적어 답할 수 있는 목록형 질문으로 물어요. 지원하지 않는 두뇌도 호환 범위와 함께 보여 주고, 이 도구에서는 기본 AI로 진행한다고 알려 줘요.

1. **두뇌·과설계 방지·UI 스킬**: 각 목록에서 직접 골라요. 두뇌와 UI 스킬은 여러 개를 고를 수 있고, 주로 쓸 것을 앞에 적어요. 순서가 분명하지 않을 때만 주 항목을 다시 물어요.
2. **추가 스킬과 선택 묶음**: [mattpocock 추가 스킬](#mattpocock-추가-스킬-14개) 전체와 [선택 스킬 묶음](optional-bundles.md) 전체를 각각 보여 줘요. 선택 묶음에는 응답 방식, 화면 디자인 보조, `ui-sdk` 같은 일반 묶음이 함께 있어요. `ops`는 Pro 스킬셋에서만 나와요. <!-- edition:pro -->
<!-- edition:ui 2. **추가 스킬과 선택 묶음**: [mattpocock 추가 스킬](#mattpocock-추가-스킬-14개)과 [선택 스킬 묶음](optional-bundles.md) 전체를 각각 보여 줘요. 선택 묶음에는 응답 방식, 화면 디자인 보조, `ui-sdk` 같은 일반 묶음이 함께 있어요. -->
3. **마무리**: 고른 값이 `install.sh`의 `--brain`, `--simplicity`, `--ui-skill`, `--matt`, `--optional`로 들어가고, 끝나면 보고에 `pnpm skills:check`의 해당 줄이 나와요.

## 고르는 여섯 가지

| 구분 | 고르는 수 | 기본 | 고르는 명령 |
|---|---|---|---|
| 두뇌 | 0개 이상(하나 권장) | 없음(기본 AI) | `pnpm skills:setup --brain <이름>[,<이름>]` |
| 과설계 방지 스킬 | 0\~1 | 없음(기본 AI) | `pnpm skills:setup --simplicity <이름>` |
| UI 스킬 | 0개 이상(하나 권장) | impeccable | `pnpm skills:setup --ui-skill <이름>[,<이름>]`, 빼기 `--ui-skill none` |
| mattpocock 추가 스킬 | 0개 이상 | 설치 안 함 | `pnpm skills:setup --matt <스킬>`, 지우기 `--drop <스킬>` |
| 응답 방식(i-have-adhd) | 0\~1 | 설치 안 함 | `pnpm skills:setup --optional i-have-adhd` |
| 선택 스킬 묶음(화면 디자인 보조 등) | 0개 이상 | 설치 안 함 | `pnpm skills:setup --optional <묶음>[,<묶음>]`, 빼기 `--drop <묶음>` |

여섯 가지는 프로젝트의 스킬 구성 가운데 고르는 부분이에요. 아래 도식은 늘 설치되는 것, 처음에 고르는 것, 필요할 때 더하는 것이 어디서 쓰이는지 한 장에 그렸어요.

```mermaid
---
config:
  flowchart:
    wrappingWidth: 200
---
flowchart TB
  accTitle: 스킬 구성 전체 지도
  accDescr: 늘 설치하는 것, 처음 들일 때 고르는 것, 필요할 때 더하는 것이 모두 일하는 에이전트로 이어져요. 바꿀 때는 prokit-skills-manage, 올릴 때는 prokit-skills-update로 가요.
  subgraph K["프로젝트의 스킬 구성"]
    A["늘 설치<br/>prokit 스킬 · 에이전트<br/>공식 도메인 스킬<br/>skill-creator<br/>브라우저 도구<br/>mattpocock 필수 스킬"]
    P["처음 들일 때 고름<br/>두뇌<br/>과설계 방지 스킬<br/>mattpocock 추가 스킬<br/>UI 스킬<br/>화면 디자인 보조<br/>응답 방식"]
    O["필요할 때 더함<br/>선택 스킬 묶음<br/>motion · mobile 등"]
    A ~~~ P ~~~ O
  end
  K --> DC["일하는 에이전트<br/>필요할 때만 열어요"]
  DC -.->|"바꿀 때"| CH["prokit-skills-manage"]
  CH ~~~ UP
  DC -.->|"올릴 때"| UP["prokit-skills-update"]
```

- **처음 들일 때 고름**: `prokit-init`이 물어요. 응답 방식은 켤 때만 대화 답에 적용돼요.
- **늘 설치**: [prokit 스킬](prokit-skills.md), [공식 스킬과 연결](official-skills.md). mattpocock 필수 스킬은 `domain-modeling`, `grilling`, `grill-with-docs`예요.
- **진행 방법**: 두뇌와 과설계 방지 스킬이 하는 일은 [두뇌와 과설계 방지 흐름](brain-flow.md), 추가 스킬은 아래 [mattpocock 추가 스킬](#mattpocock-추가-스킬-14개)에 있어요.
- **화면**: UI 스킬과 화면 디자인 보조가 단계마다 하는 일은 [UI/UX 흐름](../design/ui-flow.md)에 있어요.
- **필요할 때 더함**: [선택 스킬 묶음](optional-bundles.md). 바꾸기와 올리기는 아래 [바꾸기](#바꾸기)와 [설치와 업데이트 구조](install-and-update.md)에 있어요.

## 처음 들일 때 고르는 순서

아래는 새 프로젝트의 순서예요.<!-- edition:pro --> 기존 프로젝트(초기, 운영 중, 전환)를 들일 때는 에이전트가 그 프로젝트를 읽기만 하면서 초기 분석을 하고, 그 결과를 추천 근거로 써요([기존 프로젝트에 도입하기](../start/adopt.md)).<!-- /edition -->

1. **만들 것 말하기**: PRD가 있으면 파일이나 글로 줘요. 없으면 무엇을 만들고 싶은지 한두 문장만 말해요([PRD 정하기](../start/prd.md)). pro-kit 폴더에서 에이전트를 열었다면 스킬을 부르면서 줄 수도 있어요(Claude Code는 `/prokit-init <내용>`, Codex는 `$prokit-init …`).
2. **추천 보기**: 에이전트가 두뇌 열 개(없음 포함) 가운데 하나를 추천하고 까닭을 보여 줘요.
3. **고르기**: 두뇌, 과설계 방지 스킬, UI 스킬은 각 항목의 첫 질문에서 전체 목록을 보고 골라요. 추천과 호환 범위도 함께 보여 줘요.
4. **추가 스킬 고르기**: mattpocock 추가 스킬 <!-- v:mattpocock.pool.count -->14<!-- /v -->개와 선택 스킬 묶음의 전체 목록에서 원하는 것을 골라요.

이미 정한 항목(예: “두뇌는 superpowers”)은 다시 묻지 않고, “알아서 골라줘”처럼 맡긴 항목은 추천대로 설치해요.

## 하나를 권하는 이유와 여럿 쓰는 법

과설계 방지 스킬은 둘이면 “얼마나 작게 만들지”가 엇갈려 하나만 써요. 두뇌도 하나가 가장 단순해서 하나를 권해요. 다만 스펙을 남기는 두뇌와 디버깅에 강한 두뇌처럼 맡는 곳이 다르면 함께 쓸 수 있어요.

- **주 두뇌**: 고른 목록의 첫 두뇌예요. `.dev-cycle.json`의 `brain`에 하나면 이름이, 여럿이면 목록이 적혀요.
- **단계 나누기**: 기획, 계획, 막혔을 때마다 그 단계의 스킬이 있는 첫 두뇌를 써요. 예를 들어 `--brain openspec,superpowers`면 기획과 계획은 openspec, 막혔을 때는 superpowers가 맡아요.

> [!WARNING]
> superpowers, gstack, oh-my는 세션 시작 훅이나 전역 지시로 진행 순서를 강제해요. 이 셋 가운데 둘 이상을 고르면 지시가 서로 덮어써서 설치기가 경고하고, `prokit-init`은 하나만 남기게 다시 물어요.

> [!IMPORTANT]
> 만들고 확인하는 순서, 다른 에이전트의 리뷰, <!-- edition:pro -->내 확인, `prokit-deploy` 배포는<!-- /edition --><!-- edition:ui 내 확인은 --> 무엇을 골라도 그대로예요.

## 두뇌가 일하는 곳

두뇌는 세 곳에서 일해요.

| 곳 | 하는 일 | 남는 것 |
|---|---|---|
| 기획 | 누구의 어떤 문제인지, 처음에 무엇을 만들지 물어요 | `docs/prd.md` |
| 계획 | 설계하고 확인할 수 있는 크기로 나눠요 | `docs/plans/`, `tasks/plan.md` |
| 막혔을 때 | 같은 실패가 이어지면 원인부터 찾아요 | 원인을 잡는 시험과 고친 코드 |

시작하는 말은 `기획부터 해줘`, `계획 세워줘`, `원인부터 찾아줘`예요. 구현, 리뷰, 커밋, 배포를 두뇌의 방식으로 하지는 않아요. 까닭과 두뇌마다 부르는 스킬은 [두뇌와 과설계 방지 흐름](brain-flow.md)에 있어요.

## 준비물과 전역 설치

대부분의 두뇌는 프로젝트 안에만 설치돼서 따로 준비할 것이 없어요. 아래 표의 네 가지는 컴퓨터 전체(전역)에 무언가를 설치하거나 먼저 필요한 도구가 있어요.

> [!WARNING]
> 전역 설치는 그 두뇌를 고르고 `--brain`을 명시했거나 `--with-global`을 줄 때만 해요. 설치하기 전에 에이전트가 먼저 알려요.

| 두뇌 | 먼저 있어야 하는 것 | 이 컴퓨터 전체에 설치되는 것 |
|---|---|---|
| `gstack` | Bun | gstack 본체(Claude Code는 `~/.claude/skills/gstack`, Codex는 `~/.codex/skills/gstack`). 설치하면서 `~/.claude/settings.json`에 Stop 훅(자동 실행 설정)을 등록하고 `~/.gstack`에 상태를 만들어요. 다른 프로젝트에서도 Stop 훅은 돌아요(gstack 스킬은 설치기가 그 프로젝트에서 꺼요. Codex 전역 스킬은 끌 수 없어요) |
| `oh-my` | Codex를 쓰면 OMX CLI(`omx`). OMX `team` 모드는 tmux가 있어야 돌아요(없어도 멈추지 않고 보고에만 적어요) | OMX CLI(`npm install -g oh-my-codex`). Codex가 있는 기기에만 설치해요. Claude Code의 OMC는 프로젝트 플러그인이에요 |
| `openspec` | npm | OpenSpec CLI(`npm install -g @fission-ai/openspec@latest`). 사용 통계를 기본으로 보내서 끄려면 `OPENSPEC_TELEMETRY=0`을 셸 설정에 둬요 |
| `spec-kit` | uv(설치할 때만) | 없음. 프로젝트 안에 도구 파일만 만들고 훅은 쓰지 않아요 |
| `superpowers`, `agent-skills`, `pstack`, `mattpocock`, `compound-engineering` | 없음 | 없음. `pstack`은 Claude Code만 지원해요 |

다른 두뇌로 바꿔도 전역에 설치한 것은 지우지 않아요(다른 프로젝트가 쓸 수 있어서요). 도구가 없는데 그 두뇌를 고르면 설치기가 멈추거나 경고하고 설치 방법을 알려 줘요.

## mattpocock 추가 스킬 14개

필수 3개(`domain-modeling`, `grilling`, `grill-with-docs`)는 용어와 설계 질문을 맡아서 무엇을 골라도 설치돼요. 아래 14개는 서로 독립된 기법이라 필요한 것만 더해요. “호출”이 사용자인 스킬은 에이전트가 스스로 부르지 않고, 그 단계에서 명령(예: `/handoff`)을 제안해요. “겹치는 두뇌”는 그 두뇌가 같은 일을 자기 스킬로 맡는다는 뜻이라 추천에서만 빼고 설치는 막지 않아요(두뇌가 `mattpocock`이면 겹침을 따지지 않아요).

| 스킬 | 호출 | 하는 일 | 이럴 때 맞아요 | 겹치는 두뇌 |
|---|---|---|---|---|
| `tdd` | 모델 | 테스트를 먼저 쓰고 구현해요 | 계산, 상태 전이, 권한, 금액처럼 규칙 로직이 많아요 | superpowers, agent-skills, pstack, oh-my(OMC) |
| `diagnosing-bugs` | 모델 | 어려운 버그와 성능 퇴행을 재현부터 진단해요 | 외부 연동이 많거나 가져온 코드가 있어 원인을 찾기 어려운 버그가 예상되고, 성능 목표가 있어요 | superpowers, agent-skills, gstack, pstack, oh-my(OMC) |
| `codebase-design` | 모델 | 모듈 경계와 인터페이스를 깊게 설계해요 | 패키지와 모듈이 여럿이고 공용 API 설계가 범위에 있어요 | agent-skills, pstack |
| `prototype` | 모델 | 버리는 시안으로 상태 모델과 화면을 먼저 확인해요 | 화면과 흐름이 새롭거나 “느낌을 보고 정하자”는 수준이에요 | oh-my(OMC), pstack |
| `improve-codebase-architecture` | 사용자 | 구조 개선 후보를 보고서로 뽑아요 | 가져온 기존 코드가 있거나 큰 리팩터가 범위에 있어요(새 프로젝트는 보통 해당 없음) | oh-my(OMC) |
| `code-review` | 모델 | 스펙에 비춰 한 번 더 봐요. `prokit-reviewer`를 대신하지 않아요 | 인수 조건이 길고 엄격해 스펙 기준 검토를 따로 받고 싶어요 | superpowers, agent-skills, gstack, pstack, oh-my |
| `pr` | 모델 | PR(변경 제안) 본문을 써요. 프로킷은 요청할 때만 커밋과 push를 해요 | 팀이 PR로 병합해요 | 없음 |
| `writing-for-agents` | 모델 | 프로젝트 전용 스킬과 `AGENTS.md`를 고치는 일을 도와요 | 전용 스킬이나 에이전트 규칙을 만들 계획이 있어요 | superpowers, agent-skills, oh-my(OMC) |
| `research` | 모델 | 외부 API, SDK, 규정 조사 결과를 저장소 문서로 남겨요 | 결제, 지도, AI API 같은 외부 연동이나 낯선 도메인 규칙, 법규가 있어요 | 없음 |
| `wizard` | 모델 | 사람이 해야 하는 외부 설정 단계를 안내해요.<!-- edition:pro --> 배포는 `prokit-deploy`가 맡아요<!-- /edition --> | OAuth 앱 등록, 결제 키, DNS, 외부 대시보드 설정이 여러 개예요 | 없음 |
| `to-questionnaire` | 사용자 | 결정권자가 따로 있는 질문을 질문지로 만들어요 | 고객, 기획자, 법무처럼 사용자 밖의 결정권자가 있어요 | 없음 |
| `handoff` | 사용자 | 세션이나 두뇌를 넘길 때 인계 문서를 만들어요 | 여러 세션에 걸친 큰 범위이거나 여러 사람이 이어받아요 | 없음 |
| `teach` | 사용자 | 배우면서 만드는 흐름으로 설명해요 | 학습 목적, 입문자, 튜토리얼이에요 | pstack |
| `wait-what` | 사용자 | 설명이 와닿지 않을 때 다시 설명해 달라고 해요 | `teach`와 같은 신호예요 | pstack |

- 고른 두뇌가 같은 일을 자기 스킬로 맡으면(위 표의 “겹치는 두뇌”) 두뇌의 스킬을 먼저 써요. 두뇌가 `mattpocock`이면 고른 스킬이 곧 단계별 기법이에요([두뇌와 과설계 방지 흐름](brain-flow.md)).
- 처음 들일 때는 네 묶음(구현·설계, 디버깅·검토, 조사·외부 설정, 인계·학습)으로 나눠 물어요.

`code-review`, `prototype`, `research`는 Claude Code 같은 도구의 내장 명령과 이름이 겹쳐요. 표에 없는 mattpocock 스킬은 이슈 트래커나 자체 루프를 전제해 설치하지 않아요.

## 직접 고르고 싶을 때: 두뇌 비교

아래는 추천을 따르지 않고 스스로 고를 때 보는 비교표예요. 처음이라면 위의 “모르겠으면 이렇게 해요”만 읽어도 돼요.

```mermaid
---
config:
  flowchart:
    wrappingWidth: 200
    rankSpacing: 20
---
flowchart TB
  accTitle: 두뇌 비교
  accDescr: 무엇을 강하게 걸고 싶은지에 따라 없음(기본 AI), superpowers, agent-skills, pstack, mattpocock, openspec, spec-kit, gstack, oh-my, compound-engineering 가운데 골라요.
  G(["무엇을 강하게<br/>걸고 싶나요"]) --> B
  subgraph B[" "]
    N["없음(기본 AI)<br/>모르겠으면 추천을 따라요"]
    SP["superpowers<br/>설계 합의와 계획의 규율"]
    AS["agent-skills<br/>아이디어부터 스펙까지"]
    PS["pstack<br/>실행 증거와 적은 코드"]
    MP["mattpocock<br/>필요한 기법만 골라 쓰기"]
    OS["openspec<br/>변경마다 제안·설계 합의"]
    SK["spec-kit<br/>헌법부터 꼼꼼한 스펙"]
    GS["gstack<br/>만들 가치를 따지는 제품 판단"]
    OM["oh-my<br/>깊은 인터뷰와 합의 계획"]
    CE["compound-engineering<br/>배운 것을 쌓아 다음 작업에"]
    N ~~~ SP ~~~ AS ~~~ PS ~~~ MP ~~~ OS ~~~ SK ~~~ GS ~~~ OM ~~~ CE
  end
```

고른 두뇌가 부르는 스킬은 [두뇌와 과설계 방지 흐름](brain-flow.md#두뇌마다-쓰는-스킬)에 있어요.

| 이름 | 이럴 때 골라요 | 쓰는 도구 |
|---|---|---|
| 없음(기본 AI) | 지금 에이전트가 프로킷에 든 질문법과 틀로 진행해요. 가장 가벼워요 | 모든 도구 |
| `superpowers` | 설계 합의와 계획을 강하게 거는 규율형이에요. 정확성이 중요한 기능이 많을 때 좋아요 | Claude Code, Codex, Antigravity, Grok Build |
| `agent-skills` (addyosmani) | 아이디어 다듬기와 인터뷰부터 스펙, 작업 나누기까지 단계마다 스킬이 있어요. PRD 없이 시작할 때 좋아요 | Claude Code, Codex, Antigravity, Grok Build |
| `gstack` | 무엇을 만들지, 만들 가치가 있는지부터 따져 묻는 제품 판단이 강해요. 전역 설치(Bun)가 필요해요 | Claude Code, Codex |
| `oh-my` | 깊은 인터뷰와 합의 계획을 줘요. 여러 세션에 걸친 큰 범위에 좋아요(Claude Code는 OMC, Codex는 OMX) | Claude Code, Codex(전역 OMX CLI 필요) |
| `pstack` | React 코어팀 poteto의 엄격한 엔지니어링 방식이에요. `poteto-mode`가 일에 맞는 플레이북(기능, 버그, 성능, 리팩터, 시안)을 골라 코드는 적게 쓰고 실행 증거로 검증해요 | Claude Code만 |
| `mattpocock` | 늘 설치하는 mattpocock 3개에 필요한 추가 스킬을 골라 기법으로 써요. 개발자가 진행을 쥐고 필요한 기법만 더해요 | Claude Code, Codex, Antigravity, Grok Build |
| `openspec` | 변경마다 제안·설계·작업 목록을 먼저 합의하고 적용한 뒤 스펙으로 보관해요. 가볍고 이미 있는 프로젝트에 붙이기 좋아요. 전역 CLI(npm)가 필요해요 | Claude Code, Codex, Antigravity, Grok Build |
| `spec-kit` | 헌법(원칙) → 스펙 → 명확화 → 계획 → 작업 목록을 꼼꼼히 밟는 GitHub의 스펙 주도형이에요. 설치할 때 uv가 필요해요 | Claude Code, Codex, Antigravity, Grok Build |
| `compound-engineering` | 계획과 리뷰에 힘을 싣고, 끝낸 일에서 배운 것을 `docs/solutions/`에 쌓아 다음 작업을 쉽게 만들어요 | Claude Code, Codex, Antigravity, Grok Build |

두뇌를 지원하지 않는 도구로 같은 프로젝트를 열면 그 도구는 없음처럼 진행해요. 용어와 설계 결정을 묻고 적는 일은 두뇌와 상관없이 `grilling`·`domain-modeling`이 맡아요.

## 과설계 방지 스킬

| 이름 | 이럴 때 골라요 |
|---|---|
| `ponytail` (추천) | 늘 켜지는 미니멀 모드로 가장 작게 만들어요. 가장 활발히 갱신 중이에요 |
| `caveman` | 새 기능·버그·리팩터마다 간결 패턴을 쓰고 한 줄 리뷰를 받아요. `/caveman`으로 답변도 짧게 줄여요. 압축 규칙은 영어 기준이에요 |
| `karpathy` (andrej-karpathy-skills) | 카파시의 네 원칙(코딩 전 생각, 단순함, 정밀 수정, 검증 목표)을 담은 지침 하나예요. 가장 유명하지만 최근 갱신은 적어요 |
| 없음(기본 AI) | 따로 설치하지 않고 `AGENTS.md`의 규칙으로 진행해요 |

무엇을 골라도 지키는 순서와 스킬마다 더해 주는 것은 [두뇌와 과설계 방지 흐름](brain-flow.md#과설계-방지-스킬이-하는-일)에 있어요.

## mattpocock 스킬과 응답 방식

- **늘 설치**: `domain-modeling`, `grilling`, `grill-with-docs`. 용어와 설계 질문에 써요.
- **고르면 설치**: <!-- v:mattpocock.pool.count -->14<!-- /v -->개예요. 구현·설계, 디버깅·검토, 조사·외부 설정, 인계·학습 분야를 한 목록으로 보여 줘요(스킬별 설명은 위 [mattpocock 추가 스킬 14개](#mattpocock-추가-스킬-14개)). 목록에는 모두 나오고 신호가 있는 스킬에 `(추천)`이 붙어요. 고른 두뇌가 같은 일을 하는 스킬은 추천하지 않아요(두뇌가 `mattpocock`이면 겹침을 따지지 않아요).
- **i-have-adhd**([ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd)): 에이전트가 답을 긴 글 속에 묻어 두지 않게 하는 스킬이에요. 다음 행동부터 말하고, 여러 단계는 번호로 나누고, 구체적인 다음 할 일 하나로 끝내요. 목록은 5개까지 쓰고 서론, 요약, 마무리 인사는 빼요. `/i-have-adhd`(Codex는 `$i-have-adhd`)로 켤 때만 쓰고 “stop adhd mode”로 꺼요. 대화 답에만 적용하고 파일과 커밋 메시지는 프로킷 형식을 따라요. 켜기 전에는 평소 답 그대로라 새 프로젝트에서는 설치를 추천해요.

## UI 스킬

새 화면을 만들 때 디자인 방향과 만드는 법, 자동 검사를 맡는 스킬이에요. 고른 것만 설치하고, 고르지 않은 설치본은 지워요. 고른 값은 `.dev-cycle.json`의 `uiSkill`에 남고, 기록이 없으면 `impeccable`이에요.

| 이름 | 어떤 스킬인가 | 언제 추천하나 |
|---|---|---|
| `impeccable` (추천) | 기획 인터뷰(`PRODUCT.md`)부터 브리프, 비평의 기준, `DESIGN.md` 기록까지 화면 작업 전체를 맡아요. 화면을 여는 자동 검사를 `check`가 대신 돌려요. 앱 화면과 웹 페이지 모두에 써요 | 기본이에요 |
| `hallmark` | 새 화면을 AI가 만든 티 없이 만들어요. 테마를 한 번 배정하고(`theme.mjs deal`), 넘을 수 없는 바닥 규칙과 `sloplint` 검사로 지켜요. 그 뒤로는 정한 디자인을 지키며 새 화면을 더해요. 앱 화면은 `--scope app`으로 다뤄요. 스킬은 영어로 쓰여 있어요 | 핵심 기능만 담은 MVP로 시작해 기능을 하나씩 늘리는 서비스일 때. 주 화면이 새로 만드는 공개 웹 페이지(랜딩, 소개, 가격, 행사, 포트폴리오)이고 로그인 뒤 앱 화면이 적을 때 |
| SKIP(`none`) | 외부 UI 스킬 없이 기본 AI가 만들어요. Anthropic의 `frontend-design`(시각 방향과 만드는 법)과 게슈탈트 지침(화면이 의도한 덩어리로 묶여 보이는지 진단하고 고치기)을 따라요 | 외부 UI 스킬을 줄이고 싶을 때 |

- **하나로 시작해요**: 처음부터 여럿을 쓰면 규칙이 부딪히고 검토가 늘어 초기 개발이 느려져요. hallmark로 MVP를 시작했다면 UI 개선 요구가 많아질 때 impeccable을 더해요(`--ui-skill hallmark,impeccable`).
- **여럿 고르면**: 첫 값이 주 UI 스킬이에요. 둘 다 고르면 주 화면 성격에 맞는 쪽을 앞에 둬요. 다른 UI 스킬은 사용자가 그 화면에 지목했을 때만 써요.
- **hallmark 준비물**: 화면을 찍는 검사(`sloplint --render`)에 Chrome과 `puppeteer-core`(전역, 또는 프로젝트 밖 폴더에 받고 `HALLMARK_PUPPETEER`로 가리키기)가 필요해요. 설치기는 알리기만 하고 설치하지 않아요. 없으면 정적 검사만 돌아요.
- **기능을 더할 때(hallmark)**: `DESIGN.md`가 있으면 테마를 다시 배정하지 않아요. 기존 화면의 디자인, 라우팅, 기능은 그대로 두고 새 기능에 필요한 컴포넌트만 더한 뒤 새 화면만 검사해요. 첫 MVP의 `DESIGN.md`에는 색, 서체, 간격만 적고, 사용자 검증 뒤에 확정해요.
- **편집 훅**: UI 스킬이 주는 편집 훅은 켜지 않아도 돼요. 같은 검사를 `check`가 돌려요. 예전에 켠 훅은 그 UI 스킬을 뺄 때 `pnpm skills:setup`이 함께 빼요.
- **남는 파일**: hallmark는 `.hallmark/`에 작업 파일을 남겨요. `.hallmark/shots/`와 `.hallmark/preflight.json`은 커밋하지 않아요. `.hallmark/log.json`(다음 배정이 같은 조합을 피하게 하는 기록), `.hallmark/salt`(테마 배정이 늘 같은 패를 내게 하는 값), hallmark가 만든 `.hallmark/.gitignore`는 커밋해요.
- **`DESIGN.md`**: 루트에 `DESIGN.md`가 있으면 hallmark가 그 파일을 따라요. `DESIGN.md`를 갱신할 때는 hallmark 자체 형식이 아니라 Google `DESIGN.md` 스펙 형식으로 써요.

## 화면 디자인 보조

주 UI 스킬의 단계에 더하는 선택 묶음이에요. 랜딩 전략, 레퍼런스 고정, 스타일 레시피, 쇼케이스 모션, 애니메이션, 화면 비평을 보태요. 기획과 확인은 그대로이고, 한글 서체와 `DESIGN.md`, 토큰 규칙은 프로킷 쪽이 우선이에요.

| 종류 | 묶음 | 함께 쓰나 |
|---|---|---|
| 방향 | `landing`, `tastemaker`, `taste`(taste-skill), 레시피로 쓰는 `web-design-engineer` | 한 화면에 하나만 써요 |
| 원칙 | `awwwards`, 채점으로 쓰는 `web-design-engineer` | 함께 써요 |
| 모션 | `animation` | 함께 써요 |
| 검수 | `visual-critique`, `ui-design` | 함께 써요 |

- **언제 추천하나**: 만들 것에 맞는 조합을 추천으로 표시해요. 각 묶음을 직접 고를 수 있고, 조합과 묶음 설명은 [선택 스킬 묶음](optional-bundles.md#화면-디자인-보조-조합)에 있어요.
- **어떻게 쓰나**: 방향 보조는 화면 성격이 맞거나 사용자가 지목했을 때(“landing으로”, “taste로”, “Linear처럼”), 모션 보조는 움직임을 넣거나 고칠 때 써요. 검수 보조(`visual-critique`, `ui-design`)는 설치되어 있으면 화면을 보는 에이전트가 함께 읽어요.
- **준비물**: `tastemaker`는 `python3`이 필요하고 홈 폴더 `~/.tastemaker/`에도 기록을 남겨요. `taste`의 검사(`inspect.mjs`)에는 Chrome, Edge, Chromium 중 하나가 있어야 해요. `taste` 기록은 프로젝트 안 `.taste-skill/`에 남기고 커밋하지 않아요.

## 바꾸기

진행 중에 언제든 “두뇌를 openspec으로 바꿔줘”, “superpowers도 같이 쓰고 싶어”, “taste 빼줘”, “랜딩 조합으로 해줘”, “전부 빼고 기본으로만 해줘”처럼 말하면 `prokit-skills-manage` 스킬이 받아요. 바꾸면 설치기가 기록하고, 고르지 않은 설치본을 정리해요.

```mermaid
---
config:
  flowchart:
    wrappingWidth: 200
---
flowchart TB
  accTitle: 두뇌와 과설계 방지 스킬 바꾸기
  accDescr: 처음 만들 때는 install.sh가, 진행 중에는 prokit-skills-manage가 pnpm skills:setup으로 바꿔요. 둘 다 .dev-cycle.json에 기록하고, 고르지 않은 설치본을 지운 뒤 새 세션이나 /reload-plugins부터 새 구성으로 해요.
  I["처음 만들 때<br/>추천받아 고르기"] --> INS["install.sh<br/>--brain · --simplicity"]
  INS ~~~ CH
  CH["진행 중에<br/>“두뇌를 openspec으로<br/>바꿔줘”"] --> SM["prokit-skills-manage"]
  SM --> SET["pnpm skills:setup<br/>--brain · --simplicity"]
  INS --> REC[".dev-cycle.json<br/>brain · simplicity 기록"]
  SET --> REC
  REC --> CL["고르지 않은 설치본 지우기<br/>전역 플러그인은<br/>이 프로젝트에서만 끄기"]
  CL --> RL["/reload-plugins<br/>또는 새 세션부터<br/>새 구성"]
```

> [!NOTE]
> Claude Code는 바꾼 뒤 `/reload-plugins`를 입력하면 지금 세션에 바뀐 플러그인, 스킬, 훅을 불러와요(새 세션을 열어도 돼요). 다시 불러오기 전에는 세션에 남은 이전 스킬 목록이나 훅 안내(예: ponytail 모드)가 아니라 `.dev-cycle.json`을 따라요. Codex는 새 세션을 열어요.

> [!TIP]
> 폴더를 옮겼거나 다른 기기에서 받은 프로젝트는 Claude Code에 project 플러그인 설치 기록이 없어 플러그인이 켜지지 않을 수 있어요. `pnpm skills:check`가 `Claude 플러그인 미등록`으로 알려 주면 `pnpm skills:setup`을 한 번 실행해요.

```bash
pnpm skills:setup --brain openspec                     # 두뇌를 바꾼다. 고르지 않은 두뇌의 설치본은 지운다
pnpm skills:setup --brain openspec,superpowers         # 두뇌를 더한다. 남길 목록 전부를 주고 첫 값이 주 두뇌다
pnpm skills:setup --brain none --simplicity ponytail   # 두뇌를 뺀다
pnpm skills:setup --ui-skill hallmark                  # UI 스킬을 바꾼다. 고르지 않은 UI 스킬의 설치본은 지운다
pnpm skills:setup --ui-skill none                      # UI 스킬 없이 간다
pnpm skills:setup --matt tdd,research                  # 추가 스킬을 더한다(기록하지 않는다)
pnpm skills:setup --optional landing,animation        # 화면 디자인 보조 묶음을 더한다
pnpm skills:setup --drop tdd,taste                     # 추가 스킬이나 선택 묶음을 지운다
pnpm skills:setup --brain none --simplicity none --drop all   # 순수 AI: 두뇌·과설계 방지·추가 스킬·선택 묶음을 모두 뺀다
pnpm skills:check                                      # 고르지 않은 두뇌·과설계 방지 스킬이 남아 있으면 exit 1
```

두뇌를 바꿔도 그 두뇌가 만든 문서(`openspec/`, `specs/`, `.specify/memory/`, `docs/solutions/`)는 지우지 않아요. 새 두뇌가 그 문서를 읽고 이어 가요. UI 스킬을 바꾸거나 빼도 `PRODUCT.md`, `DESIGN.md`, 화면 브리프(`docs/briefs/`)는 그대로 이어져요. 새 UI 스킬은 시각 방향을 다시 고르지 않아요. 지금 두뇌가 없음(`none`)이면 더할 때도 새 두뇌 이름만 줘요. 이번 세션에서만 잠시 끄는 일(`stop ponytail` 등)은 구성 변경이 아니라서 이 스킬을 쓰지 않아요.

카탈로그에 없는 두뇌나 UI 스킬도 더할 수 있어요. 카탈로그(`skills.manifest.json`)에 항목 하나를 더하면 되고 코드는 고치지 않아요. “이 스킬을 UI 스킬로 쓰고 싶어”처럼 말하면 `prokit-skills-manage`가 해요.

## 자세히

- **정리 기준**: `--brain`, `--simplicity`, `--ui-skill`을 주면 그 항목에서 고르지 않은 설치본을 이름이 아니라 출처로 찾아 지워요. 스킬은 `skills-lock.json`의 출처, 플러그인은 ID, OMX는 `.omx/setup-scope.json`, OpenSpec·Spec Kit은 그 도구가 만든 파일로 판정해요. 추가 스킬과 선택 묶음은 `--drop`으로 줄 때만 지워요. 필수 3개와 공식 스킬은 지우지 않아요.
- **전역 설치본**: 이 컴퓨터 전역에 켜져 있지만 이 프로젝트에서 고르지 않은 플러그인(예: superpowers, ponytail)과 gstack 개인 스킬은 `.claude/settings.local.json`(커밋하지 않는 개인 설정)으로 이 프로젝트에서만 꺼요. UI 스킬(impeccable, hallmark)과 같은 일을 하는 `frontend-design` 플러그인과, 고르지 않은 UI 스킬의 개인 스킬(impeccable, hallmark, frontend-design)도 같아요. 전역 `~/.claude/CLAUDE.md`의 OMC 블록과 Codex 전역 스킬(`~/.agents/skills`, `~/.codex/skills`)은 끌 수 없어 경고만 해요.
- **전역 설치가 필요한 두뇌**: gstack, OMX CLI, OpenSpec CLI는 정식 설치가 전역뿐이라 그 두뇌를 고를 때만 설치해요. 다른 두뇌로 바꿔도 전역 설치본은 지우지 않아요. OpenSpec CLI는 기본으로 사용 통계(명령 이름과 판)를 보내요. 끄려면 셸 설정에 `OPENSPEC_TELEMETRY=0`을 둬요.
- **정본**: 선택지 설명, 추천 기준, 두뇌마다 부르는 스킬은 설치된 프로젝트의 `.agents/skills/prokit-dev-cycle/references/brains.md`에 있어요.

## 관련 문서

- [스킬 구조 한눈에](skill-map.md)
- [두뇌와 과설계 방지 흐름](brain-flow.md)
- [공식 스킬과 연결](official-skills.md)
- [선택 스킬 묶음](optional-bundles.md)
- [설치와 업데이트 구조](install-and-update.md)
- [기존 프로젝트에 갱신 반영](../templates/update-existing.md)
