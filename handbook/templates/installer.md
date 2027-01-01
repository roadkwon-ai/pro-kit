# 설치기와 옵션

> 한눈에: 템플릿은 명령 하나로 새 프로젝트에 설치돼요. <!-- edition:pro -->이미 진행하던 프로젝트에도 유형 옵션으로 설치할 수 있어요. <!-- /edition -->이미 있는 파일은 건드리지 않고, 여러 번 실행해도 결과가 같아요. 설치한 뒤에는 <!-- edition:pro -->DB 준비, <!-- /edition -->코드 정리와 저장(커밋), 새 대화 열기 순서로 마무리해요.

## 직접 실행할 일은 거의 없어요

새 프로젝트를 만들<!-- edition:pro -->거나 기존 프로젝트에 들일<!-- /edition --> 때는 에이전트(`prokit-init` 스킬)가 이 설치기를 알아서 실행하고 옵션도 골라요. 이 쪽은 그 명령이 무엇을 하는지 알고 싶거나, 설치기를 직접 실행해야 할 때(팀원이 클론한 뒤, 에러가 났을 때, 옵션을 바꿔 다시 실행할 때) 찾아보는 참고 쪽이에요. <!-- edition:pro -->처음이라면 [빠른 시작: 서비스 만들기](../start/quickstart-service.md)부터 따라 하세요.<!-- /edition --><!-- edition:ui 처음이라면 [빠른 시작: 화면만 만들기](../start/quickstart-screens.md)부터 따라 하세요. -->

> [!TIP]
> 설치기는 이미 있는 파일을 건드리지 않고 여러 번 실행해도 결과가 같아서, 실행해 보고 틀리면 다시 실행해도 안전해요.

## 실행하기

```bash
bash <pro-kit>/templates/prokit-next-neon/install.sh my-app
```

supabase 템플릿은 `prokit-next-supabase`로 바꿔요. <!-- edition:pro -->

| 옵션 | 동작 |
|---|---|
| (없음) | 파일 복사, `package.json` 명령과 `@playwright/test` 추가, 훅(Claude Code의 `.claude/settings.json`, git pre-commit) 추가, 이 프로젝트에 스킬·플러그인 설치(두뇌·과설계 방지 스킬은 없음, UI 스킬은 impeccable), agent-browser CLI(<!-- v:policy.agentBrowser.cell -->없거나 npm 최신판보다 낮으면 기본으로 최신판을 설치<!-- /v -->) |
| `--diff` | 미리 보기예요. 템플릿과 다른 기존 파일의 차이, 복사할 파일, `package.json`·`.gitignore`·`biome.json`·`turbo.json`·`.claude/settings.json`에 더할 항목을 보여 주고, 파일은 쓰지 않아요. 프로젝트가 채워 가는 파일(`GLOSSARY.md`, `docs/domain/project.md`, `e2e/rig.mjs`)은 diff 없이 유지로만 나와요. 스킬·플러그인도 설치하지 않아요 |
| `--upgrade` | 프로킷을 이미 설치한 프로젝트를 새 판으로 올려요. 먼저 `--upgrade --diff`로 봐요([기존 프로젝트에 갱신 반영](update-existing.md)) |
| `--skip-skills` | 스킬·플러그인·OMX 설치와 agent-browser CLI 자동 설치를 건너뛰어요. 고른 두뇌·과설계 방지 스킬·UI 스킬은 `.dev-cycle.json`에 기록만 하고, 나중에 `pnpm skills:setup`이 설치해요. `--matt`·`--optional`은 기록하지 않으니 나중에 `pnpm skills:setup`에 다시 줘요 |
| `--brain <이름>[,…]` | 두뇌를 골라요. 여러 개는 쉼표로 잇고 첫 번째가 주 두뇌예요(<!-- v:brains.names -->superpowers, agent-skills, pstack, gstack, oh-my, mattpocock, openspec, spec-kit, compound-engineering<!-- /v -->). 기본은 `none`이에요 |
| `--simplicity <이름>` | 과설계 방지 스킬을 하나 골라요(ponytail, caveman, karpathy). 기본은 `none`이에요 |
| `--ui-skill <이름>[,…]` | UI 스킬을 골라요(impeccable, hallmark). 여러 개는 쉼표로 잇고 첫 번째가 주 UI 스킬이에요. 주지 않으면 `impeccable`이에요. `none`이면 외부 UI 스킬 없이 기본 AI가 Anthropic `frontend-design`(함께 설치)과 게슈탈트 지침으로 디자인해요 |
| `--matt <스킬>`, `--optional <묶음>` | mattpocock 추가 스킬과 선택 스킬 묶음(i-have-adhd, 화면 디자인 보조 포함)을 설치해요. 여러 개는 쉼표로 이어요 |
| `--project-type <유형>` | 프로젝트 유형을 `.dev-cycle.json`의 `projectType`에 기록해요. `new`(새 프로젝트), `early`(기획 자료와 프로토타입만 있는 초기), `operating`(운영 중), `migration`(다른 스택에서 전환). `early`는 옮겨 둔 `prototype/`을 Biome 검사에서 빼요 | <!-- edition:pro -->
| `--legacy <경로>` | `migration`에서만 써요. 기존 코드 폴더를 새 프로젝트 기준 상대 경로로 `legacy.path`에 기록해요. 정밀 분석과 디자인 이어 가기가 이 경로를 읽기만 해요 | <!-- edition:pro -->
| `--adopt` | `operating`이면서 Better-T-Stack이 아닌 Next.js 프로젝트에 하네스만 설치해요. 아래 “기존 프로젝트에 설치하기”를 보세요 | <!-- edition:pro -->
| `--default-branch <브랜치>` | 릴리스와 운영 배포를 하는 기본 브랜치를 기록해요. 기존 프로젝트를 `prokit/setup` 브랜치에서 들일 때 써요(합칠 기본 브랜치, 또는 도입 브랜치에서 계속하면 `prokit/setup`) | <!-- edition:pro -->
| `--with-global` | 전역 도구(agent-browser CLI, Vercel CLI, <!-- edition:pro -->Neon CLI 또는 Supabase CLI, <!-- /edition -->고른 두뇌의 gstack·OMX·OpenSpec CLI) 중 없는 것을 설치한 뒤 프로젝트 설치를 이어 가요. ponytail을 골랐고 Codex가 플러그인을 지원하면 Codex용 Ponytail도 설치해요 |

- `AGENTS.md`, `CLAUDE.md`가 이미 있으면 템플릿 블록을 끝에 한 번만 덧붙여요.
- 다른 판의 프로킷이 이미 설치된 프로젝트면 섞어 넣지 않고 멈춰요. `--upgrade`로 올려요.
- git 저장소의 하위 폴더에는 설치하지 않아요. 저장소 루트에 설치해요. 바뀐 코드를 루트 기준 경로로 나누기 때문이에요.
- 무엇을 고를지는 [두뇌와 선택 스킬](../skills/brains.md)에 있어요. 모르는 이름을 주면 아무것도 쓰지 않고 멈춰요.
- `--project-type`, `--legacy`, `--default-branch`는 값을 띄어 써요(`--legacy=경로`처럼 `=`로 이으면 멈춰요). `--adopt`는 `operating`에만, `--legacy`는 `migration`에만 쓸 수 있어요. <!-- edition:pro -->
- Windows의 PowerShell이나 Git Bash에서 실행하면 WSL2를 안내하고 멈춰요.

> [!WARNING]
> `--with-global`은 전역 설정과 훅을 바꾸므로 사용자가 전역 도구 설치를 요청할 때만 붙여요. 두뇌 gstack은 bun이 필요하고, 설치하면서 `~/.claude/settings.json`에 전역 훅을 등록해요. Codex용 Ponytail은 이미 끄거나 다른 곳에서 받은 것이 있으면 바꾸지 않아요. 설치한 뒤 Codex의 `/hooks`에서 신뢰해야 돌아요. <!-- edition:pro -->`--with-global`은 Supabase CLI를 Homebrew로만 설치해요.<!-- /edition -->

<!-- edition:pro -->
## 기존 프로젝트에 설치하기

유형 판단, 분석, 동의, 브랜치까지 에이전트가 이끄는 흐름은 [기존 프로젝트에 도입하기](../start/adopt.md)에 있어요. 설치기 쪽에서는 이렇게 달라요.

| 유형 | 설치 |
|---|---|
| `early` | 같은 폴더에 Better-T-Stack 프로젝트를 만든 뒤 `--project-type early`로 보통처럼 설치해요 |
| `operating`(Better-T-Stack) | 보통 설치에 `--project-type operating`만 더해요. 쓰지 않는 제작 표시 컴포넌트는 더하지 않아요 |
| `operating`(그 밖의 Next.js) | `--adopt`. `next`가 루트, 바로 아래 폴더(`frontend/` 등), `apps/*`, `packages/*` 가운데 한 곳에 있어야 해요. 없으면 멈춰요 |
| `migration` | 새 폴더에 Better-T-Stack 프로젝트를 만들고 `--project-type migration --legacy <기존 코드 경로>`로 설치해요 |

```mermaid
---
config:
  flowchart:
    wrappingWidth: 220
    rankSpacing: 25
---
flowchart TB
  accTitle: 설치기 흐름
  accDescr: install.sh가 프로젝트 유형에 따라 전체 템플릿 설치나 하네스만 설치로 갈라진 뒤 공통 설정을 기록하고, 마지막에 스킬과 플러그인을 설치해요.
  S["install.sh<br/>프로젝트 경로 + 옵션"] --> TY
  subgraph TY["프로젝트 유형"]
    B["new, early, migration<br/>Better-T-Stack에<br/>전체 템플릿 설치<br/>Biome 포맷<br/>turbo 설정 포함"]
    O["operating<br/>Better-T-Stack<br/>전체 템플릿 설치<br/>제작 표시 컴포넌트<br/>제외"]
    A["operating<br/>그 밖의 Next.js<br/>--adopt<br/>하네스만 설치<br/>AGENTS.md ·<br/>CLAUDE.md는<br/>adopt/ 블록"]
    B ~~~ O ~~~ A
  end
  TY --> R["공통: 스킬 링크<br/>sync-agents<br/>.dev-cycle.json 기록<br/>projectType, brain,<br/>simplicity, uiSkill,<br/>legacy.path, defaultBranch"]
  R --> K["--skip-skills가 아니면<br/>skills-setup으로<br/>스킬 · 플러그인 설치"]
```

### 유형별 설치 범위 한눈에

| 유형(설치 옵션) | 설치하는 것 | 설치하지 않거나 바꾸는 것 |
|---|---|---|
| 새 프로젝트(`new` 또는 옵션 없음) | 전체 템플릿: 스킬 <!-- v:prokit.skills.count -->9<!-- /v -->개, 에이전트 <!-- v:prokit.agents.count -->4<!-- /v -->개, `scripts/` 전부(확인과 루프, 배포, 릴리스, HTML 내보내기), `e2e/rig.mjs`, 문서 골격, `licenses/`, 제작 표시 컴포넌트, Biome 포맷, turbo 설정 | 없음 |
| 초기 프로젝트(`early`) | 새 프로젝트와 같아요. `.dev-cycle.json`에 `projectType: early`를 기록해요 | 옮겨 둔 `prototype/` 폴더는 Biome 검사에서 빼요 |
| 운영 중, Better-T-Stack(`operating`) | 전체 템플릿에서 오른쪽 것만 빼고 같아요 | 제작 표시 컴포넌트를 더하지 않아요 |
| 운영 중, 그 밖의 Next.js(`operating --adopt`) | 하네스만: 스킬 5개(`prokit-dev-cycle`, `prokit-web`, `prokit-ui`, `prokit-skills-update`, `prokit-skills-manage`), 스크립트(`dev-cycle`, `skills-setup`, `sync-agents`, `load-keys`), `.claude/agents`, `.agents/hooks.json`, `e2e/rig.mjs`, `licenses/`, `AGENTS.md`·`CLAUDE.md`(adopt 블록), `.dev-cycle.json`, `skills.manifest.json`, `GLOSSARY.md`, `docs/domain/project.md` | `prokit-api`, `prokit-db`, `prokit-deploy`, `prokit-pack-use`, 배포·릴리스·HTML 내보내기 스크립트와 그 `package.json` 명령(`vercel:deploy`, `export:html`, `release`), `.vercelignore`, `docs/adr/`, 제작 표시 컴포넌트, Biome 포맷. Better-T-Stack 전용 공식 스킬도 건너뛰어요 |
| 전환(`migration`) | 새 프로젝트와 같고(새 폴더에 설치), `legacy.path`에 기존 코드 위치를 적어요 | 기존 코드는 읽기만 하고 바꾸지 않아요 |

위 표의 `.claude/agents`는 에이전트 원본이고, `.codex/agents`와 `.agents/agents`는 설치할 때 `sync-agents`가 이 원본에서 만들어요. 새 프로젝트에서 설치기가 쓰는 파일의 전체 목록은 [설치된 프로젝트의 폴더 구조](../reference/project-structure.md)에 있어요.

`--adopt`는 하네스만 설치해요. 설치기 코드(`ADOPT_SKILLS`, `ADOPT_SCRIPTS`, `ADOPT_ONLY`)와 맞춘 파일 모양은 이래요.

```text
my-next-app/
├── AGENTS.md, CLAUDE.md          adopt/ 블록
├── GLOSSARY.md, .dev-cycle.json, skills.manifest.json
├── .agents/skills/               prokit-dev-cycle, prokit-web, prokit-ui,
│                                 prokit-skills-update, prokit-skills-manage
├── .agents/hooks.json            Antigravity 훅
├── .claude/agents/               에이전트 원본 (.codex/agents, .agents/agents는 sync-agents가 생성)
├── scripts/                      dev-cycle.mjs와 dev-cycle/, skills-setup, sync-agents, load-keys (.mjs)
├── e2e/rig.mjs                   사용 시나리오 도구
├── docs/domain/project.md
└── licenses/
```

- 하네스 파일(확인과 루프, 에이전트, 일부 `prokit-*` 스킬)과 `AGENTS.md`·`CLAUDE.md` 블록(템플릿의 `adopt/`)만 복사해요. DB·API·배포 스킬은 설치하지 않아요.
- Better-T-Stack용 `biome.json` 수정과 `turbo.json`의 에이전트 안내·프록시 설정, Biome 포맷, `vercel:deploy`·`export:html`·`release` 스크립트, `.gitignore`의 `/html/` 줄은 더하지 않아요.
- ESLint flat config(`eslint.config.*`)가 있으면 `globalIgnores`에 벤더 스킬(`.agents/**`), 하네스 스크립트, `e2e/**`만 더해요. 그대로 두면 설치만으로 `lint`가 실패해서예요. `globalIgnores([`가 없거나 옛 `.eslintrc`면 직접 더하라고 경고해요.
- Biome 2 `biome.json`이 있으면 `files.includes`에 벤더 파일 제외를 더해요. 들여쓰기 같은 형식이 템플릿과 다르면 하네스 파일도 검사에서 빼고 포맷하지 않아요. Biome 1이나 `biome.jsonc`면 직접 빼라고 경고해요.
- 프로킷의 `pnpm release`와 Vercel 배포 명령이 없으니 배포는 그 프로젝트의 절차로 해요([버전과 릴리스](../deploy/release.md), [Vercel 배포와 되돌리기](../deploy/vercel.md)).
- `.dev-cycle.json`에 `adopt: true`와 흔한 Next.js 배치로 짐작한 폴더 규칙(`areas`)을 적어요. 정밀 분석 뒤 이 프로젝트에 맞게 고쳐요([설정 읽기](../reference/dev-cycle-config.md)).
- 그 프로젝트의 패키지 관리자와 타입 검사 스크립트 이름(`check-types`, `typecheck`, `type-check`)을 써요.
- 나중에 `--adopt` 없이 다시 실행해도 adopt 상태를 유지해요.
<!-- /edition -->

## 설치한 뒤 할 일

> [!IMPORTANT]
> 첫 작업을 시작하기 전에 설치 결과를 먼저 커밋해요. 이유는 [첫 커밋이 중요한 이유](#첫-커밋이-중요한-이유)에 있어요.

에이전트가 따르는 규칙의 원문은 [AGENTS.md의 “템플릿으로 새 프로젝트 만들기”](../../AGENTS.md#템플릿으로-새-프로젝트-만들기)<!-- edition:pro -->이고, 명령은 템플릿 README “새 프로젝트 시작”의 “설치한 뒤”([neon](../../templates/prokit-next-neon/README.md#새-프로젝트-시작), [supabase](../../templates/prokit-next-supabase/README.md#새-프로젝트-시작))가 정본이에요.<!-- /edition --><!-- edition:ui 예요. -->

<!-- edition:ui 1. **DB 준비는 건너뛰어요**: 화면만 프로젝트는 DB를 쓰지 않아요. -->
1. **첫 마이그레이션**: 로컬 DB를 띄우고 `db:generate`로 인증 테이블 마이그레이션을 만든 뒤 `db:migrate`로 적용해요. supabase는 적용 전에 `enable_rls_auth` 커스텀 마이그레이션(인증 테이블의 RLS 켜기)을 더하고, 적용 뒤 `supabase db advisors --local --type security`가 `No issues found`인지 확인해요. Better-T-Stack이 만든 프로젝트 `README.md`의 `db:push` 단계는 따르지 않아요. 화면만 프로젝트는 건너뛰어요. <!-- edition:pro -->
2. **포맷 정리와 커밋**: `pnpm check`로 Better-T-Stack이 만든 코드의 포맷과 정렬을 한 번 정리하고 `pnpm exec biome check .`가 exit 0인지 봐요. 설치 결과, <!-- edition:pro -->포맷 정리, 첫 마이그레이션을<!-- /edition --><!-- edition:ui 포맷 정리를 --> 기본 브랜치에 커밋해요.
3. **새 세션 열기**: 스킬과 에이전트는 새 세션부터 보여요. 첫 실행 때 묻는 신뢰 질문에 동의해야 프로젝트 설정이 켜져요. Claude Code는 플러그인과 훅, Codex는 에이전트, Grok Build는 규칙과 스킬이에요(`grok --trust`로 열면 묻지 않고 신뢰해요). `--with-global`로 Codex Ponytail을 선택 설치했다면 `/hooks`에서 별도로 신뢰한 뒤 새 세션을 열어요. Antigravity는 `AGENTS.md`, `.agents/skills`, `.agents/agents`를 그대로 읽어요. 프로킷 훅은 Codex가 `/hooks`에서 `.codex/hooks.json`을 신뢰해야, Antigravity가 폴더를 신뢰해야 돌아요([지원하는 에이전트](../start/supported-agents.md#신뢰-질문)).
4. **기획이나 첫 요청**: 무엇을 만들지 아직 흐리면 `기획부터 해줘`라고 해요. PRD, 용어집, 설계, Task 계획을 차례로 함께 써요([기획과 진행 계획](../concepts/project-plan.md)). 작은 일은 바로 “…을 만들어줘”라고 하면 돼요. <!-- edition:pro -->기존 프로젝트를 들였다면 새 세션이 `docs/first-request.md`를 읽고 정밀 분석부터 시작해요([기존 프로젝트에 도입하기](../start/adopt.md)).<!-- /edition -->

## 자세히

### 설치기가 하는 일

- `templates/<템플릿>/files/` 아래 파일(스킬, 에이전트, 문서 골격, 스크립트, `e2e/rig.mjs`)을 프로젝트에 복사해요.
- `package.json`에 스크립트(`dev-cycle`, `skills:*`, `agents:*`, `export:html`<!-- edition:pro -->, `vercel:deploy`<!-- /edition --> 등)를 더해요.
- 사용 시나리오와 화면 찍기에 쓰는 `@playwright/test`를 더해요. `--skip-skills`를 주면 더하지 않고 명령만 알려 줘요.
- `.claude/settings.json`에 훅을 없는 것만 더해요. 세션을 열 때 `.env`의 키를 불러오는 훅과, 여러 때에 `dev-cycle.mjs hook` 하나를 부르는 훅이에요([훅이 하는 일](../concepts/harness.md#훅이-하는-일)). Antigravity판은 템플릿 파일 `.agents/hooks.json`이고, Codex판 `.codex/hooks.json`은 `pnpm skills:setup`이 기기마다 병합해요(OMX 등 다른 항목은 그대로 둬요). `.claude/settings.json`을 읽지 못하면 직접 더하라고 알려요.
- git pre-commit 훅을 걸어요. 비밀값이 든 커밋과, 마지막으로 통과한 확인과 내용이 다른 코드의 커밋을 막아요. 이미 pre-commit 훅이 있거나 모든 저장소가 함께 쓰는 훅 폴더면 고치지 않고, 더할 한 줄을 알려 줘요. 훅은 이 사본에만 있어서 새로 clone한 사본에는 없어요.
- `.gitignore`에 작업 파일을 더해요. `.omc/`·`.omx/`·`.prokit/`, `.claude/settings.local.json`, UI 스킬의 작업 파일(`.impeccable/`의 개인 설정·캐시·스크린샷, `.hallmark/shots/`와 `preflight.json`), `taste` 묶음의 `/.taste-skill/`, 루트와 `packages/*`의 `.env.*`(`.env.schema`·`.env.example` 제외), `/html/`이에요.
- 다시 생성되는 파일(<!-- edition:pro -->마이그레이션, `schema/auth.ts`, <!-- /edition -->varlock의 `src/env.ts`)과 `pnpm export:html`이 만든 `html/`을 `biome.json` 검사 대상에서 빼요. 마크다운 파일(`**/*.md`)도 빼요. Biome 2.6의 마크다운 포맷이 `tasks/plan.md`와 `AGENTS.md`의 표를 매번 바꿔 lint가 실패해서예요.
- 설치된 turbo가 2.11.5 이상이면 `turbo.json`에 `"agentGuidance": false`를 넣어요. turbo가 AI 에이전트를 감지하면 루트 `AGENTS.md`에 규칙 블록을 쓰고 커밋하라고 지시하기 때문이에요.
- `turbo.json`의 `globalPassThroughEnv`에 프록시 변수(`HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`와 소문자판 세 개)를 넣어요. turbo의 엄격 환경 변수 모드가 이 변수를 작업에 넘기지 않아, 프록시 뒤(회사망, Codex 샌드박스)에서 빌드의 `next/font/google` 받기가 실패해서예요. 이미 `globalPassThroughEnv`가 있으면 고치지 않고 빠진 변수를 직접 더하라고 알려요.
- `turbo.json`의 빌드 출력에서 `.next/dev`를 빼요. 들어 있으면 빌드할 때마다 캐시가 커지고, 캐시를 되살릴 때 돌고 있는 개발 서버를 덮어요.
- `scripts/skills-setup.mjs`로 `skills.manifest.json`의 스킬과 플러그인을 이 프로젝트에 설치해요([설치와 업데이트 구조](../skills/install-and-update.md)). 두뇌는 여럿을 고를 수 있고, openspec·spec-kit·compound-engineering은 그 두뇌를 골랐을 때만 필요한 도구를 받아요. UI 스킬도 고른 것만 설치해요. 스킬을 지울 때는 그 스킬이 켠 훅도 `.claude/settings.local.json`과 `.codex/hooks.json`에서 함께 빼요. 고르지 않은 UI 스킬의 개인(전역) 사본은 이 프로젝트에서만 꺼요(`.claude/settings.local.json`). Codex 전역 사본은 프로젝트 설정으로 끌 수 없어 경고만 해요. hallmark를 골랐는데 Chrome이나 `puppeteer-core`가 없으면 알리기만 하고 설치하지 않아요. `puppeteer-core`는 전역에 두거나, 프로젝트 밖 폴더에 받고 셸에 `HALLMARK_PUPPETEER=<폴더>`를 줘도 돼요.

### 첫 커밋이 중요한 이유

커밋하지 않고 첫 작업을 시작하면 설치한 파일이 첫 작업의 변경에 섞여요. 그러면 확인할 것과 다른 에이전트가 볼 것이 그만큼 커져요.

### 팀원이 클론했을 때

`pnpm install` 뒤 `pnpm skills:setup`을 한 번 실행해요. 스킬 파일은 이미 커밋돼 있어서 빠진 것만 받아요. 전역 도구까지 맞추려면 `pnpm skills:setup --with-global`, 상태만 보려면 `pnpm skills:check`예요.

## 관련 문서

- [빠른 시작: 서비스 만들기](../start/quickstart-service.md)
- [기존 프로젝트에 도입하기](../start/adopt.md)
- [기존 프로젝트에 갱신 반영](update-existing.md)
- [설치와 업데이트 구조](../skills/install-and-update.md)
- [명령 모음](../reference/commands.md)
