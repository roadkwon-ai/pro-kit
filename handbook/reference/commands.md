# 명령 모음

> 한눈에: 프로킷이 설치된 프로젝트와 pro-kit 저장소에서 쓰는 명령을 모았어요. 평소에는 에이전트가 알아서 실행하니 외우지 않아도 돼요. 직접 확인하고 싶을 때 찾아보세요.

## 내가 직접 칠 일은 거의 없어요

> [!IMPORTANT]
> 평소에는 말로 요청하면 에이전트가 명령을 실행해요. 사용자가 직접 쳐 볼 만한 것은 아래 표 정도예요.

**먼저 `pnpm dev-cycle status`와 `pnpm skills:check`만 알아 두면 돼요.** 모든 명령은 프로젝트 폴더의 터미널에서 실행해요.

| 명령 | 언제 | 무엇을 알 수 있나요 |
|---|---|---|
| `pnpm dev-cycle status` | 지금 어디까지 했는지 궁금할 때 | 진행 중인 일, 다음에 할 일 하나, 진행 계획 |
| `pnpm skills:check` | 스킬이 제대로 설치됐는지 볼 때 | 빠진 스킬이나 플러그인 |
| `pnpm dev:web` | 화면을 내 브라우저로 볼 때 | 개발 서버 주소(보통 `http://localhost:3001`) |
| `pnpm export:html` | 화면만 프로젝트를 HTML 파일로 내보낼 때 | `html/` 폴더(보통은 “HTML로 내보내줘”라고 말해요) |
| `pnpm dev-cycle loop --max 3` | 계획한 Task를 자는 동안 이어서 만들게 할 때 | 끝난 Task, 멈춘 까닭([루프](../concepts/loops.md#task를-끝까지-돌리기)) |

아래는 필요할 때 찾아보는 전체 목록이에요. 용어는 [처음 보는 용어](../../tutorials/reference/glossary.md#도구)에 있어요.

## 설치된 프로젝트

### dev-cycle

일을 확인하고 이어 가고 닫을 때 쓰는 명령이에요. 대부분 에이전트가 실행하고, 사용자는 `status`로 상태만 봐요.

| 명령 | 하는 일 |
|---|---|
| `pnpm dev-cycle status` | 진행 중인 일, 다음에 할 일 하나, 진행 계획을 보여 줘요. 되풀이된 지적이 있으면 알려 주고, 외부 스킬의 새 버전도 하루 한 번 확인해요 |
| `pnpm dev-cycle check [--url /경로]` | 바뀐 코드를 기계로 확인하고 다음에 할 일을 말해요([기계가 보는 것](../concepts/audit-and-confirm.md#기계가-보는-것)) |
| `pnpm dev-cycle try [이름이나 파일]` | `e2e/`의 사용 시나리오만 돌려요. 실패한 것은 한 번 더 돌려 흔들리는 것을 갈라요. `--failed`를 붙이면 지난번에 실패한 것만 돌려요 |
| `pnpm dev-cycle test [-- 명령]` | 테스트 DB를 만들고 맞춘 뒤 테스트를 돌려요 | <!-- edition:pro -->
| `pnpm dev-cycle close "<내가 한 말>"` | 확인한 일을 닫고 `tasks/archive/`에 기록을 남겨요 |
| `pnpm dev-cycle drop` | 기록 없이 일을 놓아요. 내가 직접 고친 코드이거나 그만두는 일일 때 써요. 바뀐 코드는 그대로 있어요 |
| `pnpm dev-cycle plan`, `next [Task]` | 진행 계획 보기, 다음 Task 열기([기획과 진행 계획](../concepts/project-plan.md)). 이름을 주면 그 Task를 열어요 |
| `pnpm dev-cycle hold <Task> "<물을 것>"` | 내가 정해야 할 것이 있는 Task를 표시해요 |
| `pnpm dev-cycle confirm <Task나 기록…> "<내가 한 말>"` | 나중에 한 확인을 남겨요. 확인 대기인 Task가 완료로 바뀌어요 |
| `pnpm dev-cycle loop [--max 5]` | Task마다 새 세션을 띄워 이어서 끝내요 |
| `pnpm dev-cycle verdict <눈> < 결과.json` | 훅이 받지 못한 다른 에이전트의 판정을 남겨요. 기록에 명령으로 남겼다고 적혀요 |
| `pnpm dev-cycle secrets` | 커밋할 변경에서 비밀값을 찾아요. 걸리면 exit 1, 돌리지 못하면 exit 2예요 |
| `pnpm dev-cycle guard --staged` | 커밋할 때 git 훅이 불러요. 비밀값이 있거나, 에이전트가 고친 코드가 마지막으로 통과한 확인과 다르면 막아요 |
| `pnpm dev-cycle guard --since <커밋>` | 그 커밋 뒤에 바뀐 코드가 전체 확인(`check --all`)을 통과했는지 봐요. `pnpm release`가 불러요 | <!-- edition:pro -->

`check`와 `close`에 붙이는 옵션이에요.

| 옵션 | 이럴 때 |
|---|---|
| `check --url /a,/b` | 찍을 화면을 정해요. 안 주면 바뀐 파일에서 찾고, 찾지 못하면 묻고 멈춰요 |
| `check --no-app "이유"` | 이 컴퓨터에서 앱을 띄울 수 없어요. 화면과 동작을 보지 못했다고 남아요 |
| `check --all` | 바뀐 것과 상관없이 전부 봐요. 릴리스 전과 하네스를 올린 뒤에 써요 |
| `check --request "<내가 한 말>"`, `--title "<이름>"` | 내 말을 남기는 훅이 없는 도구에서 요청과 이름을 적어요 |
| `close --pending` | 확인을 나중에 모아서 받아요. 계획의 Task가 `확인 대기`가 돼요 |
| `close --note "<남긴 것>"` | 고치지 않고 남긴 것을 기록에 적어요 |
| `close --without "<이유>"` | 다른 에이전트를 부를 수 없었던 까닭을 적고 닫아요 |

훅은 에이전트 도구가 `pnpm dev-cycle hook`으로 부르니 직접 치지 않아요. 무엇을 하는지는 [훅이 하는 일](../concepts/harness.md#훅이-하는-일)에 있어요.

### 스킬과 에이전트

스킬을 설치하고 확인하고 갱신할 때 보는 표예요. **설치 상태만 보려면 `pnpm skills:check`를 쓰세요. 이 명령은 아무것도 설치하지 않아요.**

| 명령 | 하는 일 |
|---|---|
| `pnpm skills:setup` | `skills.manifest.json`대로 빠진 스킬, 플러그인, OMX 설정, agent-browser CLI를 설치해요. `--with-global`을 붙이면 나머지 전역 도구도 설치해요. 모르는 인자(오타 등)를 주면 설치하지 않고 exit 2로 멈추고, `--help`는 사용법만 보여 줘요 |
| `pnpm skills:setup --brain <이름>[,…]` | 두뇌를 고르거나 바꿔요. 여러 개는 쉼표로 잇고 첫 번째가 주 두뇌예요. 고르지 않은 설치본은 정리해요(openspec·spec-kit의 도구 파일은 지우지만 `openspec/`, `specs/`, `.specify/memory/` 문서는 남겨요) |
| `pnpm skills:setup --simplicity <이름>` | 과설계 방지 스킬을 하나 고르거나 바꿔요(`ponytail`, `caveman`, `karpathy`, 없으면 `none`). 고르지 않은 설치본은 정리해요 |
| `pnpm skills:setup --ui-skill <이름>[,…]` | UI 스킬(`impeccable`, `hallmark`)을 고르거나 바꿔요. 여러 개는 쉼표로 잇고 첫 번째가 주 UI 스킬이에요. 고르지 않은 UI 스킬의 설치본은 정리해요. `--ui-skill none`은 UI 스킬 없이 가고, 기본 AI가 `frontend-design`과 게슈탈트 지침으로 화면을 만들어요. 바꿔도 `PRODUCT.md`, `DESIGN.md`, 화면 설계, 토큰은 그대로 써요. 고르지 않은 UI 스킬이 켠 훅은 `.claude/settings.local.json`과 `.codex/hooks.json`에서 함께 빼요 |
| `pnpm skills:setup --drop <스킬 또는 묶음>[,…]` | mattpocock 추가 스킬이나 선택 묶음을 지워요. `--drop all`은 설치한 것을 모두 지워요 |
| `pnpm skills:setup --brain none --simplicity none --drop all` | 순수 AI로 돌아가요. `prokit-*`와 필수·공식 스킬만 남아요 |
| `pnpm skills:setup --optional <묶음>` | 선택 스킬 묶음(<!-- v:optional.namesCode -->`ops`, `motion`, `ui-sdk`, `mobile`, `i-have-adhd`, `taste`, `landing`, `tastemaker`, `web-design-engineer`, `awwwards`, `animation`, `visual-critique`, `ui-design`<!-- /v -->)을 설치해요. 여러 개는 쉼표로 이어요(`ops,motion`) |
| `pnpm skills:check` | 설치하지 않고 상태만 확인해요. 프로젝트 범위 항목이 빠졌으면 exit 1이에요 |
| `pnpm skills:update --check` | 설치한 외부 스킬을 GitHub 원본과 비교해 새 버전이 있는지만 알려 줘요 |
| `pnpm skills:update [<이름>...]` | 바뀐 스킬과 빠진 스킬만(이름을 주면 그 스킬만) 다시 설치해요 |
| `pnpm agents:sync` | `.claude/agents`를 바탕으로 `.codex/agents`(Codex)와 `.agents/agents`(Antigravity)를 만들어요 |
| `pnpm agents:check` | 정본(`.claude/agents`)과 생성물이 같은지 검사해요. |
| `claude plugin update <플러그인> --scope project` | Claude 플러그인을 업데이트해요(`skills:update`는 플러그인을 올리지 않아요) |
| `codex plugin marketplace upgrade ponytail` | 과설계 방지 스킬로 ponytail을 골랐을 때 Ponytail 원본 GitHub marketplace의 사본(snapshot)을 새로 받아요. 이 명령만으로는 플러그인이 갱신된 것이 아니에요. 사용자가 원하고 플러그인을 끄지 않았다면, 훅과 코드를 먼저 검토한 뒤 `codex plugin add ponytail@ponytail`을 실행하고 `codex plugin list --json`으로 설치된 판을 확인해요. 훅 신뢰와 새 세션 열기는 따로 해야 해요 |

Codex 네이티브 Ponytail은 `pnpm skills:setup --with-global`을 실행할 때만 설치를 시도해요. 기본 실행과 `--check`는 Codex 사용자 설정을 바꾸지 않아요. 네이티브 플러그인이 없으면 오류가 아니라 선택 기능의 상태로 알려 줘요. 프로젝트 스킬의 필수 누락과 플러그인·훅 상태를 구분하는 방법은 [설치와 업데이트 구조](../skills/install-and-update.md)에 있어요.

### package.json의 짧은 이름

설치기가 `package.json`에 더하는 `scripts` 이름이에요. 아래는 그 이름이 부르는 실제 명령이에요.

| 이름(앞에 `pnpm`을 붙여 실행해요) | 부르는 명령 |
|---|---|
| `dev-cycle` | `node scripts/dev-cycle.mjs` |
| `agents:sync`, `agents:check` | `node scripts/sync-agents.mjs`, 같은 명령에 `--check` |
| `skills:setup`, `skills:check`, `skills:update` | `node scripts/skills-setup.mjs`, `--check`, `--update` |
| `vercel:deploy`, `export:html`, `release` | `node scripts/vercel-deploy.mjs`, `export-html.mjs`, `release.mjs` | <!-- edition:ui | `export:html` | `node scripts/export-html.mjs` | --> <!-- edition:pro -->

`pnpm vercel:deploy`의 옵션은 `--check`(배포하지 않고 준비 상태와 새 마이그레이션만 보기) 하나예요. 하네스만 설치한 `--adopt` 프로젝트에는 `vercel:deploy`, `export:html`, `release`가 없어요. <!-- edition:pro -->

### 화면과 배포

화면을 보고 내보내거나 배포할 때 보는 표예요. **배포<!-- edition:pro -->와 릴리스<!-- /edition -->는 요청할 때만 하는 일이라 에이전트가 사용자에게 먼저 물어요.**

| 명령 | 하는 일 |
|---|---|
| `pnpm dev:web` | 개발 서버로 화면 보기 |
| `pnpm export:html [--base /<하위 경로>]` | 화면을 정적 HTML로 내보내 `html/`에 두기. 서버 전용 `.env` 값이 결과물에 들어가면 exit 2. 제작 표시는 선택 사항 |
| `pnpm dlx serve html` | 내보낸 HTML 보기 |
| `pnpm vercel:deploy develop`, `production` | Vercel 배포. `--check`는 준비 상태와 새 마이그레이션만 보기 | <!-- edition:pro -->
| `pnpm release [--title "<영어 제목>"] [--minor]` | 다음 버전(기본 patch, 큰 묶음이면 `--minor`)과 `release/` 노트 만들기 | <!-- edition:pro -->
| `pnpm release --publish <노트>` | version 커밋, 태그, push, GitHub Release 만들기 | <!-- edition:pro -->

### 검사

`pnpm dev-cycle check`가 이 명령들을 대신 불러요. 하나만 따로 돌려 보고 싶을 때 써요.

| 명령 | 하는 일 |
|---|---|
| `pnpm check-types` | 타입 검사 |
| `pnpm exec biome check .` | 린트(파일은 고치지 않아요) |
| `pnpm check` | 포맷과 정렬을 고쳐 쓰기 |
| `pnpm dlx @google/design.md lint DESIGN.md` | `DESIGN.md` 스펙 검사 |

## pro-kit 저장소

프로젝트를 새로 만들거나 템플릿을 설치할 때 pro-kit 폴더에서 쓰는 명령이에요. 설치한 프로젝트 안에서는 쓰지 않아요.

| 명령 | 하는 일 |
|---|---|
| `/prokit-init <PRD 파일 경로나 내용, 만들고 싶은 것>` | 새 프로젝트를 만들<!-- edition:pro -->거나 기존 프로젝트에 프로킷을 들여<!-- /edition --><!-- edition:ui 어 -->요. 두뇌와 스킬을 추천해 고르게 한 뒤 아래 설치까지 해요. PRD는 있으면 추천에 쓰고, 없어도 돼요([PRD 정하기](../start/prd.md)). Claude Code 기준이고, Codex에서는 `$prokit-init`이에요. pro-kit 폴더에서 연 세션에서만 불러요 |
| `bash templates/<템플릿>/install.sh <프로젝트>` | 템플릿을 설치해요. 옵션은 `--brain`, `--simplicity`, `--ui-skill`, `--matt`, `--optional`, `--diff`, `--skip-skills`, `--with-global`<!-- edition:pro -->, 기존 프로젝트용 `--project-type`, `--legacy`, `--adopt`, `--default-branch`<!-- /edition -->예요([설치기와 옵션](../templates/installer.md)) |
| `bash templates/<템플릿>/install.sh <프로젝트> --upgrade` | 프로킷을 설치한 프로젝트를 새 판으로 올려요. 먼저 `--diff`를 붙여 미리 봐요([기존 프로젝트에 갱신 반영](../templates/update-existing.md)) |
| `node scripts/pack.mjs <이름>` | `tutorials/packs.json`의 주소에서 프리셋 팩 zip을 받아 sha256을 확인한 뒤 `packs/<이름>/`에 풀기. 같은 판이 이미 있으면 그대로 두고, 이름 없이 실행하면 받을 수 있는 팩 이름을 보여 줘요 |
| `node scripts/pack.mjs <이름> --zip <경로>` | 미리 받아 둔 팩 zip을 같은 sha256 확인을 거쳐 `packs/<이름>/`에 풀기. 공개하지 않은 팩은 이 방식으로만 확인해요 |

## 자세히

- 프로젝트마다 실제로 쓰는 검사 명령은 `.dev-cycle.json`의 `commands`(typecheck, lint, build, test, dbGenerate, dbMigrate)에 있어요. 없는 키는 그 프로젝트에서 실행할 수 없는 검사예요.
- DB 명령은 패키지에서 실행해요. 예: `pnpm --filter @my-app/db db:generate`, `pnpm --filter @my-app/db db:migrate`. <!-- edition:pro -->
- 명령 표의 정본은 템플릿 README의 “설치된 프로젝트에서 자주 쓰는 명령”([neon](../../templates/prokit-next-neon/README.md#설치된-프로젝트에서-자주-쓰는-명령) · [supabase](../../templates/prokit-next-supabase/README.md#설치된-프로젝트에서-자주-쓰는-명령))이에요. supabase는 `supabase start`, `stop`, `status`와 `supabase db advisors` 같은 DB 명령이 더 있어요. <!-- edition:pro -->
- 기존 프로젝트에 도입하는 흐름은 [기존 프로젝트에 도입하기](../start/adopt.md), Task와 진행 계획은 [기획과 진행 계획](../concepts/project-plan.md)에 있어요. <!-- edition:pro -->

## 관련 문서

- [일 하나가 끝나기까지](../concepts/dev-cycle.md)
- [기획과 진행 계획](../concepts/project-plan.md)
- [설치와 업데이트 구조](../skills/install-and-update.md)
- [설치된 프로젝트의 폴더 구조](project-structure.md)
