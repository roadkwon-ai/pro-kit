# 템플릿이 더하는 것

> 한눈에: 앱 뼈대를 만들어 주는 도구(Better-T-Stack)는 실행되는 앱까지만 만들어요. 에이전트가 그 위에서 안정적으로 개발하려면 프로젝트 규칙, 가끔 하는 일의 방법, 만든 것을 기계로 확인하는 명령이 더 필요해요. **템플릿이 이 세 가지를 채워요.**

## 뼈대와 그 위에 더하는 것

<!-- edition:pro -->
<!-- b:what-it-adds-diagram -->
```mermaid
---
config:
  flowchart:
    wrappingWidth: 220
    rankSpacing: 25
---
flowchart TB
  accTitle: 템플릿이 더하는 것
  accDescr: Better-T-Stack이 만든 뼈대 위에 템플릿이 규칙 문서, 스킬, 에이전트, 기계 확인과 루프, 배포를 더해 에이전트와 바로 개발할 수 있는 프로젝트가 돼요.
  subgraph BTS["Better-T-Stack이 생성"]
    direction TB
    B1["apps/web<br/>Next.js App Router"]
    B2["packages/<br/>api · auth · db · ui"]
    B3["Turborepo · Biome · pnpm"]
  end
  subgraph TPL["템플릿이 설치"]
    direction TB
    T1["규칙 문서<br/>AGENTS.md · CLAUDE.md<br/>GLOSSARY.md"]
    T2["프로젝트 스킬 prokit-* 9개<br/>에이전트 4개"]
    T3["dev-cycle<br/>기계 확인 check<br/>Task 루프 · 훅"]
    T4["공식 스킬과 고른 스킬<br/>skills.manifest.json<br/>선택 묶음은 --optional"]
    T5["Vercel 배포와 릴리스<br/>pnpm vercel:deploy<br/>pnpm release"]
  end
  B1 ~~~ B2 ~~~ B3
  T1 ~~~ T2 ~~~ T3 ~~~ T4 ~~~ T5
  BTS -->|그 위에 더해요| TPL
  TPL --> APP["에이전트와 바로<br/>개발할 수 있는 프로젝트"]
```
<!-- /b -->
<!-- /edition -->

표는 <!-- edition:pro -->위 그림의 “템플릿이 설치” 묶음을<!-- /edition --><!-- edition:ui Better-T-Stack이 만든 뼈대(`apps/web`, `packages/*`, Turborepo·Biome·pnpm) 위에 템플릿이 설치하는 것을 --> 풀어 쓴 거예요. 처음에는 확인과 루프, 스킬과 에이전트만 읽어도 돼요.

### 확인과 루프

| 구성 | 내용 |
|---|---|
| 기계 확인 | `pnpm dev-cycle check` 하나가 바뀐 코드의 포맷, 타입, 린트, 빌드, 테스트, 비밀값을 보고, 바뀐 화면을 찍어 재고, 남겨 둔 시나리오를 다시 돌려요. 누구의 눈이 필요한지와 다음에 할 일 하나를 말해요([기계 확인과 사용자 확인](../concepts/audit-and-confirm.md)) |
| 사용 시나리오 | 앱을 사용자처럼 써 보는 시험이 `e2e/<기능>.flow.mjs`로 남아요. 설치기가 계정 만들기와 늦은 응답 흉내를 담은 `e2e/rig.mjs`와 Playwright를 넣어요 |
| 루프 | 계획(`tasks/plan.md`)의 Task를 하나씩 끝내요(`next`, `loop`). 끝난 일은 `close`가 `tasks/archive/`에 기록해요([루프](../concepts/loops.md)) |
| 훅 | 세션을 열 때 하던 일을 알리고, 내 말과 다른 에이전트의 판정을 남기고, 확인하지 않은 채 끝내려 하면 한 번 되돌려요. 다른 프로젝트의 서버까지 끄는 셸 명령도 막아요. 커밋할 때는 git 훅이 마지막으로 통과한 확인과 다른 코드를 막아요([훅이 하는 일](../concepts/harness.md#훅이-하는-일)) |

### 스킬과 에이전트

| 구성 | 내용 |
|---|---|
| 프로젝트 스킬 <!-- edition:pro --><!-- v:prokit.skills.count -->9<!-- /v --><!-- /edition --><!-- edition:ui 5 -->개 | `prokit-dev-cycle`(기획, 계획, Task 루프, 막혔을 때, 마무리), `prokit-ui`(새 화면과 리디자인), <!-- edition:pro -->`prokit-web`(라우팅·캐시·렌더링 성능), `prokit-api`(인증·권한·테스트 들이기), `prokit-db`(로컬·원격 DB, 마이그레이션 흐름), `prokit-deploy`(Vercel 배포·릴리스), <!-- /edition -->`prokit-pack-use`(완성팩 활용), `prokit-skills-manage`(스킬 구성 바꾸기), `prokit-skills-update`(외부 스킬 업데이트). 작은 일에는 열지 않아요([prokit 스킬](../skills/prokit-skills.md)) |
| 에이전트 <!-- edition:pro --><!-- v:prokit.agents.count -->4<!-- /v --><!-- /edition --><!-- edition:ui 3 -->개 | 앱 코드를 쓰지 않고 봐요. `prokit-reviewer`(바뀐 코드를 읽어요), `prokit-tester`(시나리오를 쓰고 앱을 써 봐요), `prokit-designer`(찍은 화면을 봐요)<!-- edition:pro -->, `prokit-analyzer`(기존 프로젝트를 읽기만 하며 정밀 분석해요)<!-- /edition -->. `.claude/agents`가 원본이고, Codex용과 Antigravity용은 이 원본에서 자동으로 만들어요([글쓴이 하나와 남의 눈](../concepts/agent-roles.md)) |
| 공식 스킬 (이 프로젝트에만, 자동 설치) | Next.js, React, shadcn, turborepo<!-- edition:pro -->, Better Auth, DB, Vercel 배포<!-- /edition --> 같은 도구 제작사의 스킬과 mattpocock 필수 3개, skill-creator. 필요할 때만 열어요([공식 스킬과 연결](../skills/official-skills.md)) |
| 고른 스킬 | 두뇌와 과설계 방지 스킬은 고른 것만 설치해요(기본은 없음). UI 스킬(impeccable, hallmark)도 고른 것만 설치하고 기본은 impeccable이에요. 고르지 않으면(`none`) 기본 AI가 Anthropic `frontend-design`과 게슈탈트 지침으로 디자인해요. ponytail을 고르면 Codex 스킬 Ponytail <!-- v:skills.codex.ponytail -->6<!-- /v -->종도 받고, Codex 네이티브 Ponytail은 `--with-global`일 때만 선택 설치해요([두뇌와 선택 스킬](../skills/brains.md)) |
| 선택 스킬 묶음 (기본 설치 안 함) | `ops`(배포한 서비스의 비용·성능 점검<!-- edition:pro -->. neon은 Neon 함수·파일 저장·LLM 게이트웨이 포함<!-- /edition -->), `motion`(화면 전환 애니메이션), `ui-sdk`(기본 부품에 없는 상호작용), `mobile`(React Native·Expo 앱), `i-have-adhd`(짧은 행동 중심 응답), 화면 디자인 보조(`taste`, `landing`, `tastemaker`, `web-design-engineer`, `awwwards`, `animation`, `visual-critique`, `ui-design`) |

### 규칙 문서와 도입

| 구성 | 내용 |
|---|---|
| 규칙 문서 | `AGENTS.md`(일하는 순서와 지킬 규칙 한 쪽), `CLAUDE.md`(`@AGENTS.md`로 같은 지침을 읽어요), `GLOSSARY.md`(용어집), `docs/domain/project.md`(프로젝트 소개), `docs/adr/`(설계 결정) |
| 기존 프로젝트 도입 | 이미 있는 프로젝트에도 설치할 수 있어요. 유형(`--project-type`)에 따라 같은 폴더, 새 브랜치, 새 폴더로 적용하고 `docs/prokit/intake.md`(도입 기록), `docs/prokit/analysis.md`(정밀 분석), `tasks/plan.md`(진행 계획)를 남겨요([기존 프로젝트에 도입하기](../start/adopt.md), [기획과 진행 계획](../concepts/project-plan.md)) | <!-- edition:pro -->

### 화면, 배포, 전역 도구

| 구성 | 내용 |
|---|---|
| 화면만 프로젝트 | `scripts/export-html.mjs`로 DB 없이 만든 화면을 정적 HTML로 내보내요(`pnpm export:html`). 선택해서 쓸 수 있는 사이트 하단 제작 표시 컴포넌트 `apps/web/src/components/prokit-credit.tsx`를 함께 둬요. `scripts/load-keys.mjs`와 SessionStart 훅이 프로젝트나 작업 폴더 `.env`의 `OPENAI_API_KEY`를 Claude Code 세션에 불러와요 |
| Vercel 배포와 릴리스 | `pnpm vercel:deploy develop`·`production`이 배포 전 검사, 배포, 되돌리기 명령 안내를 맡아요. 운영에는 `pnpm release`로 버전 태그, `release/` 노트, GitHub Release를 만든 커밋만 배포해요. `.vercelignore`와 `.gitignore`의 `.env.*` 규칙 덕분에 로컬 비밀값이 배포나 커밋에 섞이지 않아요. `--adopt`로 하네스만 들인 프로젝트에는 이 스크립트가 없어요 | <!-- edition:ui | 화면 배포 | 정적 HTML은 GitHub Pages나 Vercel에 올릴 수 있어요. 절차는 `prokit-ui`에 있어요 | --> <!-- edition:pro -->
| 전역 도구 | <!-- v:policy.agentBrowser.yo -->agent-browser CLI는 없거나 npm 최신판보다 낮으면 기본으로 최신판을 설치해요<!-- /v -->. 두뇌 gstack, OMX CLI, OpenSpec CLI는 그 두뇌를 고를 때만 설치해요 |

> [!WARNING]
> Vercel CLI<!-- edition:pro -->, Neon CLI 또는 Supabase CLI,<!-- /edition --> 그리고 네이티브 플러그인을 지원하는 Codex의 Ponytail(ponytail을 고른 경우)은 `--with-global`을 줄 때만 설치해요. 이 옵션은 전역 설정을 바꿔요.

## 설치한 뒤 폴더에 생기는 것

앱 폴더(`apps/`, `packages/`)는 Better-T-Stack이 만들고, 아래는 템플릿이 더하는 파일이에요. 전체 모양은 [설치된 프로젝트의 폴더 구조](../reference/project-structure.md)에 그려져 있어요. 평소에는 열어 볼 일이 거의 없어요.

| 위치 | 한 줄 설명 |
|---|---|
| `AGENTS.md`, `CLAUDE.md`, `GLOSSARY.md` | 에이전트가 읽는 규칙과 용어집. `CLAUDE.md`는 `@AGENTS.md`로 같은 규칙을 읽어요 |
| `.agents/skills/` | 설치한 스킬(작업 설명서)의 원본. `.claude/skills/`는 Claude Code가 같은 파일을 읽게 하는 링크예요 |
| `.claude/agents/` | 리뷰, 시험, 디자인<!-- edition:pro -->, 분석<!-- /edition --> 에이전트 정의의 원본이에요 |
| `.codex/agents/`, `.agents/agents/` | 위 원본에서 `pnpm agents:sync`가 만드는 복사본이에요. Codex는 앞의 것, Antigravity는 뒤의 것을 읽어요. 직접 고치지 않아요 |
| `.claude/settings.json` | Claude Code 프로젝트 설정(플러그인, 키를 불러오는 훅, 프로킷 훅). `settings.local.json`은 개인 설정이라 커밋하지 않아요 |
| `.agents/hooks.json`, `.codex/hooks.json` | Antigravity와 Codex가 읽는 같은 훅. `.codex/hooks.json`은 `pnpm skills:setup`이 기기마다 만들어요 |
| `scripts/` | dev-cycle(확인과 루프), 스킬 설치, 에이전트 동기화, 키 불러오기, <!-- edition:pro -->Vercel 배포, 릴리스, <!-- /edition -->HTML 내보내기 도구 |
| `e2e/` | 사용 시나리오와 그 도구(`rig.mjs`). `check`가 늘 다시 돌려요 |
| `.dev-cycle.json` | 고른 두뇌·과설계 방지·UI 스킬, 확인에 쓰는 명령, 프로젝트가 더한 확인<!-- edition:pro -->, 프로젝트 유형<!-- /edition -->([설정 읽기](../reference/dev-cycle-config.md)) |
| `skills.manifest.json`, `skills-lock.json` | 설치할 스킬 목록과 실제로 설치한 판의 기록 |
| `docs/` | `adr/`(설계 결정 기록), `domain/project.md`(프로젝트 소개). 기획하면 `prd.md`, 새 흐름을 만들면 `specs/`, 계획을 세우면 `plans/`가 생겨요.<!-- edition:pro --> 기존 프로젝트를 들였으면 `prokit/`(도입 기록 `intake.md`, 정밀 분석 `analysis.md`)도 있어요<!-- /edition --> |
| `tasks/` | `plan.md`(계획을 세우면 생기는 Task 표), `archive/`(끝낸 일의 기록). 처음에는 없어요 |
| `.prokit/` | 진행 중인 일의 상태와 찍은 화면이에요. 커밋하지 않아요 |
| `licenses/` | 프로킷이 제공한 파일의 MIT 라이선스 사본(`PROKIT-LICENSE.txt`)과 어느 파일이 해당하는지 적은 `PROKIT-SCOPE.md` |
| `.vercelignore` | 배포할 때 `.env` 같은 비밀값 파일이 올라가지 않게 빼요 |
| `release/` | `pnpm release`가 production 배포 전에 쓰는 릴리스 노트(처음엔 없어요) | <!-- edition:pro -->
| `apps/web/src/components/prokit-credit.tsx` | 사이트 하단에 제작 표시를 달고 싶을 때 쓰는 선택 컴포넌트예요 |

<!-- edition:pro -->
> [!NOTE]
> `--adopt`로 하네스만 들인 프로젝트에는 이 중 일부만 들어가요([설치기와 옵션](installer.md#기존-프로젝트에-설치하기)).
<!-- /edition -->

## Better-T-Stack이란

[Better-T-Stack](https://www.better-t-stack.dev/)은 TypeScript 프로젝트의 뼈대를 만들어 주는 오픈 소스(MIT) 명령줄 도구예요([GitHub](https://github.com/AmanVarshney01/create-better-t-stack)). 화면부터 DB까지 타입이 처음부터 이어져 있어서 코드가 서로 어긋나지 않아요. 프런트엔드, 백엔드, 런타임, DB, ORM(DB를 코드로 다루는 도구), API, 인증, 결제, 애드온(덧붙이는 기능)을 고른 뒤 `pnpm create better-t-stack` 한 번으로 모노레포(앱과 패키지를 한 저장소에 담은 구조)를 만들어요. 웹의 [Stack Builder](https://www.better-t-stack.dev/new)에서 조합을 고르면 같은 명령을 만들어 줘요. 만든 프로젝트의 `bts.jsonc`에는 고른 조합과 다시 만들 때 쓰는 명령이 남아요.

템플릿은 그중 한 조합을 고정해서 써요.

| 계층 | 선택 | Better-T-Stack 옵션 |
|---|---|---|
| 프런트엔드 | Next.js App Router | `--frontend next` |
| 백엔드 | 별도 서버 없이 Next.js 라우트 핸들러가 API를 받아요 | `--backend self --runtime none` |
| API | oRPC | `--api orpc` |
| DB·ORM | PostgreSQL + Drizzle | `--database postgres --orm drizzle` |
| 인증 | Better Auth | `--auth better-auth` |
| 모노레포·린트 | Turborepo, Biome | `--addons turborepo biome` |
| 패키지 매니저 | pnpm | `--package-manager pnpm` |
| CLI 버전 | 생성할 때의 최신판 (마지막 확인 3.49.0) | `pnpm create better-t-stack@latest` |

DB 옵션<!-- edition:pro -->만 템플릿마다 달라요(neon은 `--db-setup docker`, supabase는 `--db-setup supabase --manual-db`).<!-- /edition --><!-- edition:ui 은 생성 명령에 이미 들어 있어요. -->

## 자세히

- **최신판을 받아요**: 생성기(`@latest`), 공식 스킬, Claude 플러그인은 템플릿에 복사해 두지 않고 설치할 때의 최신판을 받아요.<!-- edition:pro --> 새 판 때문에 생성이나 설치가 깨지면 pro-kit 쪽에서 템플릿을 고치고, 확인한 판을 `VERIFICATION.md`에 적어요(pro-kit 관리 규칙).<!-- /edition -->
- **템플릿 파일 위치**: 설치기는 `templates/<템플릿>/files/` 아래 파일을 프로젝트에 복사해요. 스킬 목록의 정본은 `files/skills.manifest.json`이에요([설치와 업데이트 구조](../skills/install-and-update.md)).
- **설치된 결과**: 설치한 뒤 프로젝트의 폴더 구조는 [설치된 프로젝트의 폴더 구조](../reference/project-structure.md)에 있어요.

## 관련 문서

- [템플릿 고르기](choose.md)
- [앱 구조](app-structure.md)
- [설치기와 옵션](installer.md)
- [기존 프로젝트에 도입하기](../start/adopt.md)
- [prokit 스킬](../skills/prokit-skills.md)
- [하네스 엔지니어링](../concepts/harness.md)
