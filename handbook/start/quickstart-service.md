# 빠른 시작: 서비스 만들기

> 한눈에: 로그인과 DB까지 갖춘 서비스는 pro-kit 폴더에서 에이전트에게 무엇을 만들지와 프로젝트 이름을 말하면 만들어져요. PRD는 있으면 주고, 없어도 돼요. 에이전트가 스킬 구성을 추천해 고르게 하고, 앱 뼈대와 템플릿 설치부터 내 컴퓨터의 개발용 DB와 결과 저장(커밋)까지 마쳐요. 기획과 기능 개발은 그다음 새 폴더에서 시작해요.

## 0단계: 어디서 열까

어느 폴더에서 에이전트를 열지는 상황에 따라 달라요. **아직 pro-kit을 받지 않았는지, 이미 받았는지로 정해요.**

| 지금 상황 | 어디서 열까 | 프롬프트 |
|---|---|---|
| pro-kit을 아직 받지 않았어요 | 프로젝트를 모아 둘 작업 폴더(예: `~/projects`) | 에이전트가 pro-kit을 받는 일부터 하게 하는 프롬프트(아래 “pro-kit을 아직 받지 않았다면”) |
| pro-kit을 이미 받았어요 | pro-kit 폴더 | 받는 일 없이 바로 프로젝트를 만들어 달라는 프롬프트(아래 “요청하기”의 예) |

작업 폴더에서 시작하는 프롬프트는 아래 [pro-kit을 아직 받지 않았다면](#pro-kit을-아직-받지-않았다면)에 있어요. 에이전트를 처음 열 때 나오는 질문은 [처음 한 시간](first-hour.md)에 있어요.

## 요청하기

pro-kit 폴더에서 에이전트를 열고(받지 않았다면 위 0단계) 무엇을 만들지, DB 종류, 프로젝트 이름을 넣어 요청해요. 모르는 것은 빼도 돼요. 에이전트가 물어봐요.

> [!NOTE]
> 이미 진행하던 프로젝트(초기 프로젝트, 운영 중인 Next.js, 다른 언어에서 전환)에 들일 때는 이 쪽이 아니라 [기존 프로젝트에 도입하기](adopt.md)를 따라요.

<!-- b:open-in-kit -->
```bash
cd pro-kit          # pro-kit 폴더
claude              # Codex는 codex, Antigravity는 agy, Grok Build는 grok --trust
```
<!-- /b -->

여는 명령과 도구마다 읽는 파일은 [지원하는 에이전트](supported-agents.md)에 있어요.

```text
supabase 템플릿으로 my-app 프로젝트 만들어줘. PRD는 [~/Documents/my-app-prd.md]에 있어.
```

```text
neon 템플릿으로 study-planner 프로젝트 만들어줘. 학생이 과목별 공부 계획을 세우고, 매일 한 일을 체크하고, 주간 달성률을 보는 서비스야.
```

```text
neon 템플릿으로 flower-shop 프로젝트 만들어줘. 동네 꽃집 예약 서비스를 생각하고 있는데 아직 정하지 못한 게 많아. 만든 뒤에 기획부터 같이 하고 싶어.
```

- **만들 것**: PRD 파일 경로를 주거나, 누가 쓰고 무엇을 할 수 있는 서비스인지 한두 문장으로 적어요. Claude Code라면 `/prokit-init <PRD 파일 경로나 내용, 만들고 싶은 것>`으로 스킬을 바로 불러도 돼요. 없으면 에이전트가 한 번만 묻고, 그래도 없으면 아는 것만으로 만들어요. PRD는 첫 세션에서 함께 써요([PRD 정하기](prd.md)).
- **DB 종류**: `supabase` 또는 `neon`이에요. 고르기 어려우면 빼고 요청하세요. 에이전트가 차이를 설명하고 물어봐요([템플릿 고르기](../templates/choose.md)).
- **프로젝트 이름**: 영어 소문자와 하이픈(`-`)으로 지어요. 예: `my-app`, `study-planner`
- **만들어지는 곳**: pro-kit과 같은 폴더에 프로젝트 이름으로 새 폴더가 생겨요. 다른 곳을 원하면 요청에 경로를 적어요.
- **Windows**: WSL2의 Ubuntu에서 열어요([준비물](requirements.md#windows)).

### pro-kit을 아직 받지 않았다면

프로젝트를 모아 둘 작업 폴더(예: `~/projects`)에서 에이전트를 열고, 받는 일부터 맡겨요. `[ ]` 안을 내 것으로 바꿔요.

```text
https://github.com/roadkwon-ai/pro-kit 을 이 폴더에 받고, 그 안의 AGENTS.md대로 [supabase] 템플릿으로 [my-app] 프로젝트를 pro-kit 옆에 만들어줘. [동네 꽃집의 손님은 꽃다발을 고르고 받을 날짜를 예약하고, 사장님은 날짜별 예약을 본다. 로그인과 저장이 필요해.]
```

에이전트가 이 첫 요청을 새 프로젝트의 `docs/first-request.md`에 적어 두어요. 끝나면 새 폴더에서 이어 갈 명령 한 줄을 알려 줘요.

## 요청하면 이렇게 진행돼요

1. **확인**: 무엇을 만들지, DB 종류, 이름 가운데 빠진 것만 물어요. PRD가 없다고 멈추지 않아요.
2. **스킬 고르기**: 들은 것으로 두뇌와 스킬을 추천하고 물어요. `(추천)`이 붙은 것을 고르면 돼요([물어보는 것 표](#에이전트가-물어보는-것), [두뇌와 선택 스킬](../skills/brains.md)).
3. **준비 확인**: 같은 이름의 폴더가 이미 있거나 필요한 프로그램(고른 두뇌에 필요한 것 포함)이 없으면 멈추고 설치 방법을 알려 줘요.
4. **앱 뼈대 만들기**: Better-T-Stack으로 로그인까지 되는 Next.js 앱을 만들어요.
5. **템플릿 설치**: 프로젝트 규칙, 전용 스킬 <!-- v:prokit.skills.count -->9<!-- /v -->개, 에이전트 <!-- v:prokit.agents.count -->4<!-- /v -->개(리뷰, 시험, 디자인, 분석), 확인 명령(dev-cycle), 배포 스크립트를 넣어요. 공식 스킬과 플러그인은 그때의 최신판으로 설치해요.
6. **개발용 DB 준비**: 내 컴퓨터에 DB를 띄우고 로그인에 필요한 테이블을 만들어요.
7. **점검과 커밋**: 코드 형식을 정리하고 검사를 모두 통과하는지 확인한 뒤 결과와 첫 요청, 있으면 PRD까지 git에 커밋해요.
8. **보고**: 프로젝트 위치, DB 주소와 끄는 명령, 검사 결과, 이어서 할 일을 알려 줘요.

**원격 DB 연결, Vercel 배포, GitHub에 올리기(push), 전역 도구 설치는 요청할 때만 해요.** 다만 <!-- v:policy.agentBrowser.yo -->agent-browser CLI는 없거나 npm 최신판보다 낮으면 기본으로 최신판을 설치해요<!-- /v -->.

```mermaid
---
config:
  flowchart:
    wrappingWidth: 240
    rankSpacing: 25
---
flowchart TB
  accTitle: 서비스 시작 순서
  accDescr: 프로젝트 생성, 템플릿 설치, 로컬 DB 시작, 첫 마이그레이션, 포맷 정리와 커밋, 새 에이전트 세션, 기획이나 첫 요청, 만들기와 내 확인까지 차례로 이어져요. 템플릿 설치는 파일 복사와 스킬 설치로 나뉘어요.
  A["1. 프로젝트 생성<br/>pnpm create<br/>better-t-stack@latest"] --> B["2. 템플릿 설치<br/>bash templates/템플릿/install.sh<br/>프로젝트<br/>--brain · --simplicity<br/>--ui-skill"]
  B --> SUB
  subgraph SUB[" "]
    B1["파일 복사<br/>스킬 · 에이전트 · dev-cycle<br/>문서 골격"]
    B2["scripts/skills-setup.mjs<br/>내부 스킬 · 플러그인 설치<br/>OMX 설정<br/>omx가 있을 때"]
    B1 ~~~ B2
  end
  SUB --> C["3. 로컬 DB 시작"]
  C --> D["4. 첫 마이그레이션<br/>db:generate → db:migrate"]
  D --> E["5. 포맷 정리 · 커밋<br/>pnpm check → 기본 브랜치"]
  E --> F["6. 새 에이전트 세션<br/>신뢰 질문 동의"]
  F --> G["7. 기획부터 하거나<br/>첫 기능 요청"]
  G --> H["8. 만들고 확인<br/>내가 써 보고 확인<br/>커밋 · 배포는 말할 때만"]
```

**이렇게 되면 성공**

- 프로젝트 폴더가 pro-kit 옆에 만들어져요.
- `pnpm skills:check`, `pnpm agents:check`, `pnpm check-types`, `pnpm exec biome check .`가 모두 exit 0이에요.
- 설치 결과와 첫 마이그레이션, 첫 요청(`docs/first-request.md`)이 기본 브랜치에 커밋돼요.
- 에이전트가 프로젝트 위치, DB 주소와 끄는 명령, 이어서 할 일을 보고해요.

## 에이전트가 물어보는 것

에이전트는 들은 것으로 추천을 만든 뒤 아래를 물어요. 요청에 이미 적었거나 “알아서 골라줘”라고 맡긴 항목은 묻지 않고 추천대로 진행하고, 고른 값과 근거를 알려 줘요. **추천은 제안이고 고르는 것은 나예요.** 선택지마다 한 줄 설명이 붙고 추천에는 `(추천)`이 붙어 맨 앞에 있어요.

| 질문 | 선택지 | 추천과 기본 | 잘 모르겠으면 | 안 물을 때 |
|---|---|---|---|---|
| 프로젝트 유형 | 새 프로젝트, 초기 프로젝트, 운영 중인 Next.js, 전환 | 요청과 폴더의 신호로 고른 것 | 아직 코드가 없으면 새 프로젝트 | 요청에서 분명하면 한 줄로 알리고 넘어가요 |
| 무엇을 만들지 | PRD 파일 경로 또는 서비스 설명 글 | 없음 | 만들고 싶은 것 한두 문장. 아직 모르면 `알아서 해줘` | 요청에 있으면 묻지 않아요. 없어도 한 번만 물어요 |
| 템플릿(DB) | neon, supabase | 없음(화면만 만들 때는 neon으로 정해요) | `차이를 설명해줘`([템플릿 고르기](../templates/choose.md)) | 요청이나 PRD에서 DB가 드러나면 묻지 않아요 |
| 프로젝트 이름과 위치 | 소문자와 하이픈 이름, 위치 | 위치는 pro-kit 옆(`../<이름>`) | 서비스를 한 단어로 줄인 영어 이름 | 요청에 이름이 있으면 묻지 않아요 |
| 두뇌 | `없음(기본 AI)`, superpowers, agent-skills (addyosmani), pstack, gstack, oh-my, mattpocock, openspec, spec-kit, compound-engineering | 만들 것이 흐리면 기획을 이끄는 두뇌 하나, 분명하면 `없음(기본 AI)` | `(추천)`을 고르세요. 나중에 말로 바꿀 수 있어요 | 요청에서 정했거나 맡겼을 때 |
| 과설계 방지 스킬 | ponytail, caveman, andrej-karpathy-skills, `SKIP(기본 AI)` | ponytail | `(추천)` | 요청에서 정했거나 맡겼을 때 |
| UI 스킬(여러 선택) | impeccable, hallmark, `없음(기본 AI)` | impeccable. MVP로 시작해 기능을 하나씩 늘리는 서비스이거나, 주 화면이 새로 만드는 공개 웹 페이지이고 로그인 뒤 화면이 적으면 hallmark | `(추천)`. 여럿이면 주 UI 스킬을 앞에 적어요 | 요청에서 정했거나 맡겼을 때 |
| mattpocock 추가 스킬 | 전체 목록에서 여러 개 고를 수 있어요 | 두뇌와 만들 것에 맞는 것 | `(추천)`만 고르거나 아무것도 고르지 않아요. 필수 3개는 늘 설치돼요 | 요청에서 정했거나 맡겼을 때 |
| 선택 스킬 묶음 | 응답 방식, 화면 디자인 보조, `ops`, `motion`, `ui-sdk`, `mobile` 등 전체 목록 | 만들 것에 맞는 묶음 | 원하는 것만 골라요 | 요청에서 정했거나 맡겼을 때 |

각 항목의 전체 목록과 설명을 첫 질문부터 보여 줘요. 추천은 내가 고르거나 맡겨야 설치돼요. 두뇌나 UI 스킬을 여럿 고르면 주 항목을 앞에 적고, 순서가 분명하지 않을 때만 다시 물어요. 지원하지 않는 두뇌도 호환 범위와 기본 AI로 진행한다는 설명을 보여 주며 추천에서는 빼요. 진행 순서를 강제하는 두뇌(superpowers, gstack, oh-my)를 둘 이상 고르면 하나만 남기도록 다시 물어요. 각 선택지의 뜻은 [두뇌와 선택 스킬](../skills/brains.md)에 있어요.

이미 진행하던 프로젝트는 두 번에 나눠 물어요. 먼저 유형별 항목(적용 방식, 작업 브랜치, 필요하면 템플릿과 이름)을, 그다음 스킬 구성을 물어요. 마지막에 유형별 동의 질문을 한 번 더 하고(`시작 (추천)`, `지금은 하지 않음`), **동의하기 전에는 프로젝트를 바꾸지 않아요**([기존 프로젝트에 도입하기](adopt.md)).

## 자세히

### 에이전트가 따르는 절차

에이전트는 [AGENTS.md](../../AGENTS.md)의 “템플릿으로 새 프로젝트 만들기” 1\~10번을 순서대로 따르고, 명령은 템플릿 README의 “새 프로젝트 시작”과 “설치한 뒤”를 그대로 써요.

| 단계 | 하는 일 |
|---|---|
| 위치 | pro-kit 밖에 만들어요. 기본은 pro-kit의 상위 폴더(`../<이름>`)예요. 대상 폴더가 이미 있으면 멈추고 물어요 |
| 생성 | neon은 `--db-setup docker`, supabase는 `--db-setup supabase --manual-db`로 `pnpm create better-t-stack@latest <이름> …`을 실행해요 |
| 설치 | `bash <pro-kit>/templates/<템플릿>/install.sh <프로젝트 경로> --brain <값> --simplicity <값> --ui-skill <값>`으로 설치해요. 두뇌와 과설계 방지 스킬을 고르지 않았으면 `none`을 명시하고, UI 스킬은 고른 값(묻지 못했으면 `impeccable`)을 줘요. 추가 스킬은 `--matt <스킬>[,<스킬>]`, 응답 방식은 `--optional i-have-adhd`, taste-skill은 `--optional taste`를 더해요. `--with-global`은 전역 도구 설치를 요청할 때만 붙여요 |
| 로컬 DB (neon) | <!-- v:port.neonDb -->5432<!-- /v --> 포트가 쓰이는지 먼저 보고, 쓰이면 `DB_PORT`로 바꿔요. `packages/db`에서 `podman compose up -d`(Docker면 `db:start`)로 띄워요 |
| 로컬 DB (supabase) | Podman이면 `DOCKER_HOST`를 먼저 설정해요. `packages/db`에서 `supabase init`을 실행하고 `project_id`를 프로젝트 이름으로 바꾼 뒤 `supabase start -x …`로 DB만 띄워요 |
| 첫 마이그레이션 | `db:generate`로 인증 테이블 마이그레이션을 만들고 `db:migrate`로 적용해요. supabase는 적용 전에 `enable_rls_auth` 커스텀 마이그레이션을 더하고, 적용 뒤 `supabase db advisors --local --type security`가 `No issues found`인지 확인해요. Better-T-Stack이 만든 README의 `db:push` 단계는 따르지 않아요 |
| 확인 | `pnpm check`로 포맷과 정렬을 한 번 정리한 뒤 `pnpm skills:check`, `pnpm agents:check`, `pnpm check-types`, `pnpm exec biome check .`가 모두 exit 0인지 봐요 |
| 커밋 | 설치 결과, 포맷 정리, 첫 마이그레이션, 첫 요청, 있으면 PRD를 기본 브랜치에 커밋해요 |

> [!IMPORTANT]
> 첫 커밋을 건너뛰면 설치한 파일과 첫 마이그레이션이 첫 작업의 변경에 섞여요. 그러면 확인과 리뷰가 그만큼 커져요.

### 직접 하기

명령 전체는 각 템플릿 README의 “새 프로젝트 시작”에 있어요([neon](../../templates/prokit-next-neon/README.md#새-프로젝트-시작) · [supabase](../../templates/prokit-next-supabase/README.md#새-프로젝트-시작)).

1. 상위 폴더에서 `pnpm create better-t-stack@latest my-app …`을 실행해요. 옵션은 템플릿 README에 적힌 그대로 써요.
2. `bash pro-kit/templates/<템플릿>/install.sh my-app --brain <값> --simplicity <값> --ui-skill <값>`으로 설치해요. 두뇌와 과설계 방지 스킬을 고르지 않으면 둘 다 `none`으로 줘요([두뇌와 선택 스킬](../skills/brains.md)).
3. 로컬 DB를 띄워요. neon은 `packages/db`에서 `podman compose up -d`, supabase는 `supabase init`, `project_id` 변경, `supabase start -x …`예요.
4. `db:generate` → (supabase는 `enable_rls_auth` 커스텀 마이그레이션) → `db:migrate` 순서로 첫 마이그레이션을 적용해요.
5. `pnpm check`로 포맷을 정리하고 `pnpm exec biome check .`가 exit 0인지 본 뒤 기본 브랜치에 커밋해요.
6. 새 에이전트 세션을 열고 신뢰 질문에 동의해요. `기획부터 해줘`나 첫 기능을 말하면 돼요.

이미 만든 프로젝트를 팀원이 클론했다면 `pnpm install` 뒤에 `pnpm skills:setup`을 한 번 실행해요. 선택 스킬 묶음을 쓰는 프로젝트면 `--optional <묶음>`을 붙여요.

## 관련 문서

- [처음 한 시간](first-hour.md)
- [프리셋 팩으로 시작하기](quickstart-pack.md)
- [템플릿 고르기](../templates/choose.md)
- [설치기와 옵션](../templates/installer.md)
- [기존 프로젝트에 도입하기](adopt.md)
- [만든 뒤 개발하기](after-create.md)
- [일 하나가 끝나기까지](../concepts/dev-cycle.md)
