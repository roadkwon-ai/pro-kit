---
name: prokit-init
description: >-
  pro-kit을 처음 들일 때 쓴다. 프로젝트 유형(새 프로젝트, 초기 프로젝트, 운영 중인 Next.js 프로젝트, 다른 언어·프레임워크에서
  Next.js로 전환)을 정하고, 두뇌(superpowers, agent-skills, pstack, gstack, oh-my, mattpocock, openspec, spec-kit,
  compound-engineering. 여럿 가능), 과설계 방지 스킬, UI 스킬, 추가 스킬과 선택 묶음을 추천해 고르게 한 뒤 프로젝트를 만든다.
  PRD는 있으면 추천의 근거로 쓰고, 없어도 시작한다. 만든 프로젝트에서 두뇌와 함께 기획부터 한다.
  "템플릿으로 프로젝트 만들어줘", "새 프로젝트 시작", "프로킷 초기 셋팅", "init", "pro-kit 받고 AGENTS.md대로", "이 PRD로 프로젝트 만들어줘",
  "아이디어만 있는데 기획부터 하고 싶어", "이 프로젝트에 프로킷 적용해줘", "기존 프로젝트에 도입", "프로토타입을 프로킷으로 개발",
  "PHP(Django, Rails 등) 서비스를 Next.js로 옮기고 싶어"처럼 프로킷을 처음 들이는 요청에 쓴다. 이미 프로킷을 들인 프로젝트(.dev-cycle.json이 있음)의
  기능 개발(prokit-dev-cycle), 스킬 구성 변경(prokit-skills-manage), 새 판으로 올리기(AGENTS.md 절차)에는 쓰지 않는다.
argument-hint: "[PRD 파일 경로나 내용, 만들고 싶은 것 한두 문장, 또는 기존 프로젝트 경로]"
---

# 프로킷 초기 설정

유형을 정하고, 아는 만큼으로 추천하고, 고르게 한 뒤 만든다. 만드는 절차의 정본은 루트 `AGENTS.md`의 "템플릿으로 새 프로젝트 만들기"<!-- edition:pro -->와 "기존 프로젝트에 도입하기"<!-- /edition -->다. 선택지의 이름은 템플릿의 `skills.manifest.json`, 설명과 추천 기준은 `templates/<템플릿>/files/.agents/skills/prokit-dev-cycle/references/brains.md`<!-- edition:pro -->(두 템플릿이 같다)<!-- /edition -->가 정본이다. 시작할 때 두 파일을 읽는다.

작업 폴더에서 시작했으면 pro-kit 받기(`AGENTS.md` "작업 폴더에서 시작했을 때")를 먼저 한다.

<!-- edition:pro -->
## 1. 프로젝트 유형

| 유형 | 언제 | 이어지는 절 |
|---|---|---|
| `new` 새 프로젝트 | 아직 코드가 없고 새로 만든다 | 2\~5절 |
| `early` 초기 프로젝트 | PRD, 화면 정의서, 디자인 시스템, 프로토타입까지만 있고 개발 환경은 아직 없다 | 6절 |
| `operating` 운영 중인 Next.js | 개발하고 운영 중인 Next.js 프로젝트에 프로킷을 들인다 | 6절 |
| `migration` 전환 | 다른 언어·프레임워크로 만든 서비스를 Next.js로 옮긴다. Next.js가 아닌 운영 프로젝트도 여기다 | 6절 |

요청과 경로에서 분명하면 그 유형으로 정하고 한 줄로 알린다(신호는 [references/existing-project.md](references/existing-project.md) 1절). 분명하지 않으면 네 유형을 설명과 함께 묻는다. 기존 프로젝트면 대상 폴더도 함께 받는다. 그 폴더 안에서 세션을 열었으면 pro-kit은 그 옆(`../pro-kit`)에 받는다.
<!-- /edition -->
<!-- edition:ui 새 프로젝트만 만든다. 이미 있는 프로젝트에 들이거나 옮기는 요청이면 이 스킬셋으로 할 수 없다고 알리고 멈춘다. -->

## 2. 무엇을 만들지 듣기
인자(Claude Code는 이 문서 끝의 `ARGUMENTS:` 줄), 요청, 대화에서 앞서 받은 글, 요청에 적힌 파일과 프리셋 팩(`packs/<이름>`의 `README.md`, `PRODUCT.md`, `features.md`, `screens.md`)을 읽는다. 읽지 못한 파일이 있으면 그 경로를 알린다.

- **PRD나 서비스 설명이 있다**: 추천의 근거로 쓴다. 짧아도 된다.
- **무엇을 만들지 전혀 없다**: 한 번만 묻는다. "무엇을 만들고 싶은지 한두 문장으로 알려 주세요. PRD가 있으면 파일이나 내용을 주세요. 없어도 괜찮아요. 프로젝트를 만든 뒤 두뇌와 함께 기획부터 써요." 답이 없거나 "알아서 해줘"면 아는 것만으로 진행한다.

PRD가 없다고 멈추지 않는다. 빈 곳을 여기서 다 묻지도 않는다. 기획은 만든 프로젝트의 첫 세션에서 고른 두뇌로 한다. 거기에 기획을 이끄는 스킬과 기록할 자리가 있다. PRD가 없으면 첫 답에서 이것을 한 줄로 알린다(기획과 PRD는 만든 프로젝트의 첫 세션에서 함께 쓴다). 여기서는 환경을 정하는 것만 묻는다: 템플릿(DB가 드러나지 않을 때)<!-- edition:ui (이 판은 `prokit-next-neon` 하나라 묻지 않는다) -->, 이름, 위치, 스킬 구성.

## 3. 추천하고 고르게 하기
`brains.md`의 "추천하는 법"대로 한다. 추천마다 근거가 된 문장이나 신호를 한 줄로 붙인다.

- PRD가 없고 만들 것이 흐리면 기획을 이끄는 두뇌를 권한다. 보통은 `agent-skills`, 만들 가치부터 따지고 싶어 하면 `gstack`이다. 요구가 분명하거나 화면만 만들면 `none`이다.
- 지금 세션의 도구가 지원하지 않는 두뇌는 추천하지 않는다.
- 요청에서 이미 정한 항목은 다시 묻지 않는다. 맡긴 항목은 추천대로 하고 무엇이 왜 들어가는지 알린다.

나머지는 항목마다 **고를 수 있는 전체 목록**을 이름과 한 줄 설명으로 보여 주고 고르게 한다. 추천은 앞에 두고 ` (추천)`을 붙인다. 추천만 보여 주거나 "더 보기"를 시키지 않는다. 도구의 선택지 수가 모자라면(Claude Code의 AskUserQuestion은 질문 4개, 선택지 4개) 대화에 번호 목록을 보여 주고 번호나 이름으로 받는다. 순서는 이렇다.

1. 템플릿, 이름, 위치 가운데 모르는 것
2. 두뇌(`none`과 지원하지 않는 것도 목록에 두고 그 사실을 적는다), 과설계 방지, UI 스킬
3. 2가 정해지면 mattpocock 추가 스킬(`mattpocock.pool`), 응답 방식, 화면 디자인 보조, 그 밖의 `optional` 묶음.<!-- edition:ui 이 판에 없는 운영 점검 묶음은 뺀다. --> 여러 개를 고를 수 있고 `없음`도 된다

두뇌와 UI 스킬은 여럿을 고를 수 있고 첫 값이 주 스킬이다. 진행 순서를 강제하는 두뇌(`superpowers`, `gstack`, `oh-my`)는 하나만 남기게 한다. 답하지 않은 항목은 정하지 않는다.

질문에 답할 수 없는 실행(비대화)이면 묻지 않고 두뇌·과설계 방지 `none`, UI 스킬 `impeccable`, 나머지는 없음으로 만든다. 추천과 나중에 더하는 명령을 보고에 적는다.

## 4. 만들기
1. 이 기기 전역에 켜진 두뇌·과설계 방지 스킬을 확인해 보고 목록을 만든다(`~/.claude/settings.json`의 `enabledPlugins`, `~/.claude/skills/gstack`, `~/.claude/CLAUDE.md`의 `<!-- OMC:START -->`). 고치지 않는다. 고르지 않은 플러그인은 설치기가 새 프로젝트에서만 끈다.
2. 고른 두뇌의 준비물을 본다: gstack은 Bun, Spec Kit은 uv, oh-my를 Codex에서 쓰면 OMX CLI. gstack, OMX CLI, OpenSpec CLI는 그 두뇌를 고르면 설치기가 전역에 설치하므로 미리 알린다.
3. `AGENTS.md` 1\~10을 한다. 설치 명령에 고른 값을 모두 적는다: `bash <pro-kit>/templates/<템플릿>/install.sh <경로> --brain <값> --simplicity <값> --ui-skill <값> [--matt <스킬>,…] [--optional <묶음>,…]`. `none`도 적는다.
4. 첫 커밋 전에 `docs/first-request.md`를 쓴다. 사용자의 요청을 그대로 옮기고, 맨 위에 첫 세션이 할 일을 적는다.
   - PRD가 있으면 `docs/prd.md`에 옮기고(파일이면 내용과 원래 경로, 팩이면 팩 이름과 경로): "docs/prd.md를 읽고 `prokit-dev-cycle`로 빈 곳만 물어 기획을 마친 뒤, 설계와 진행 계획을 세워 첫 Task부터 만들어줘."
   - 없으면: "`prokit-dev-cycle`로 기획부터 해줘. 고른 두뇌(<이름>)로 나에게 물어 docs/prd.md를 쓰고, 확인받은 뒤 설계와 진행 계획을 세워 첫 Task부터 만들어줘."
   - 화면 하나나 작은 앱처럼 나눌 것이 없으면 계획 없이 바로 만들라고 적는다.
5. `pnpm skills:check`가 exit 0이고 `두뇌:`, `과설계 방지:`, `UI 스킬:`, `선택 스킬:` 줄이 고른 값인지 본다.

## 5. 보고
`AGENTS.md` 10번에 더한다.
- 고른 구성과 실제 설치 상태, 추천과 다르게 고른 것, 나중에 바꾸는 법("두뇌 바꿔줘", "랜딩 조합 더해줘"라고 말하면 `prokit-skills-manage`가 한다)
- 끈 전역 플러그인과 남은 전역 경고(설치기 출력의 `전역:` 줄). gstack은 전역 설치라 다른 프로젝트에서도 보인다
- 사용자가 켜야 도는 것: `/caveman`, `/i-have-adhd`(Codex는 `$`). 끄는 말은 "stop caveman", "stop adhd mode", "stop ponytail"
- 따로 준비할 것: `tastemaker`는 `python3`, `taste`와 hallmark의 화면 검사는 Chrome
- 다음에 할 일 한 줄: 새 프로젝트에서 세션을 열어 `docs/first-request.md`대로 이어 간다. PRD가 없었으면 기획부터 시작한다고 알린다

<!-- edition:pro -->
## 6. 기존 프로젝트(early, operating, migration)
절차의 정본은 루트 `AGENTS.md`의 "기존 프로젝트에 도입하기"다. 질문 문구, 분석 점검, 기록 틀은 [references/existing-project.md](references/existing-project.md)에 있다.

1. **자료 받기**: 대상 경로(pro-kit 폴더가 아니어야 한다)와, 있으면 PRD·기획 자료를 받는다.
2. **초기 분석**: 대상 폴더를 읽기만 하며 분석해 요약을 보여 준다. 동의를 받기 전에는 아무것도 쓰지 않는다.
3. **맞춤 제안**: 유형별 항목(references 4절)을 먼저 정하고 3절대로 스킬 구성을 고르게 한다. 디자인 방향은 여기서 묻지 않는다.
4. **동의**: references 5절의 문구로 한 번 묻는다. 하지 않겠다고 하거나 답할 수 없는 실행이면 바꾼 것 없이 분석 요약과 제안만 보고하고 끝낸다.
5. **안전 점검과 적용**: references 6절을 보고 `AGENTS.md` 5번을 유형대로 한다.
6. **기록과 보고**: references 7절의 틀로 `docs/prokit/intake.md`와 `docs/first-request.md`를 적용 커밋에 넣는다. 보고에 유형, 적용 방식과 브랜치, 설치기가 `유지(템플릿과 다름)`로 남긴 파일, 다음 세션 한 줄을 더한다. 새 세션이 `prokit-analyzer`로 정밀 분석을 하고 진행 계획을 세운다. 이 세션에서 이어 가지 않는다.
<!-- /edition -->
