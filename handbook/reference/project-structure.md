# 설치된 프로젝트의 폴더 구조

> 한눈에: 프로젝트 폴더에는 앱 코드와 함께 에이전트가 읽는 규칙과 작업 기록이 들어 있어요. 평소에는 열어 볼 일이 없고, 어떤 파일이 무슨 일을 하는지 궁금할 때 찾아보면 돼요.

## 폴더 한눈에 보기

오른쪽 괄호는 파일을 만든 쪽이에요(Better-T-Stack 또는 템플릿). **직접 열어 볼 파일은 `GLOSSARY.md`와 `docs/domain/project.md` 정도예요.**

<!-- b:project-structure-tree -->
```text
my-app/
├── apps/web/                   Next.js App Router: 화면, /api/rpc, /api/auth          (Better-T-Stack)
├── packages/
│   ├── api/                    oRPC 라우터, protectedProcedure                        (Better-T-Stack)
│   ├── auth/                   Better Auth 설정                                       (Better-T-Stack)
│   ├── db/                     Drizzle 스키마·마이그레이션                            (Better-T-Stack)
│   │                           neon: docker-compose.yml, supabase: supabase/config.toml
│   ├── ui/                     shadcn 컴포넌트                                        (Better-T-Stack)
│   └── config/                 공유 tsconfig                                          (Better-T-Stack)
├── bts.jsonc, turbo.json, biome.json, pnpm-workspace.yaml                             (Better-T-Stack)
├── AGENTS.md, CLAUDE.md, GLOSSARY.md                                                   (템플릿)
├── .agents/skills/             prokit-* 스킬, 공식 도메인 스킬, mattpocock·skill-creator, 고른 두뇌·과설계 방지·UI 스킬(Codex·Antigravity·Grok Build)
├── .agents/agents/             에이전트 생성물(Antigravity)
├── .agents/hooks.json          Antigravity 훅
├── .claude/                    agents/(정본), skills/(링크), settings.json(플러그인, 훅)
├── .codex/                     agents/(생성물), hooks.json(훅), skills·prompts(OMX)
├── scripts/                    dev-cycle.mjs, dev-cycle/, sync-agents.mjs, skills-setup.mjs,
│                               vercel-deploy.mjs, release.mjs, export-html.mjs, load-keys.mjs
├── e2e/                        rig.mjs(시나리오 도구), <기능>.flow.mjs(사용 시나리오. 쓰면서 늘어요)
├── release/                    production 배포마다 릴리스 노트 (pnpm release)
├── skills.manifest.json, skills-lock.json, .dev-cycle.json, .vercelignore
├── .prokit/                    진행 중인 일의 상태, 찍은 화면, 확인 기록(git이 무시해요)
├── .impeccable/                impeccable 기록(impeccable을 골랐을 때)
├── .hallmark/                  hallmark 기록(log.json은 커밋하고, shots/·preflight.json은 git이 무시해요. hallmark를 골랐을 때)
├── licenses/                   PROKIT-SCOPE.md, PROKIT-LICENSE.txt: 템플릿이 전한 파일의 MIT 범위 안내   (템플릿)
├── docs/                       adr/, domain/project.md, specs/(기능마다 한 쪽), plans/(진행 계획), briefs/(화면 설계), prd.md,
│                               prokit/(기존 프로젝트를 들였을 때: intake.md 도입 기록, analysis.md 정밀 분석)
└── tasks/                      plan.md(진행 계획의 Task 표, 있으면), archive/(닫은 일의 기록)
```
<!-- /b -->

## 자세히

어떤 파일을 직접 고쳐도 되는지는 [고쳐도 되는 파일](what-to-edit.md)에, `.dev-cycle.json`의 키는 [`.dev-cycle.json` 설정 읽기](dev-cycle-config.md)에 있어요. 전문 용어는 [처음 보는 용어](../../tutorials/reference/glossary.md#도구)를 보세요.

### 에이전트가 읽고 쓰는 파일

어떤 파일이 무슨 일을 하는지 궁금할 때 찾아보는 표예요.

| 파일 | 하는 일 | 자세히 |
|---|---|---|
| `AGENTS.md`, `CLAUDE.md` | 개발 원칙과 공통 규칙. `CLAUDE.md`는 `@AGENTS.md`로 같은 지침을 읽어요 | [하네스 엔지니어링](../concepts/harness.md) |
| `GLOSSARY.md` | 용어집. 새 용어가 생기면 바로 기록해요 | [고쳐도 되는 파일](what-to-edit.md) |
| `docs/domain/project.md` | 프로젝트 소개. 화면<!-- edition:pro -->, 프로시저, 테이블<!-- /edition --> 표 | [만든 뒤 개발하기](../start/after-create.md) |
| `docs/adr/` | 설계 결정 기록 | |
| `.dev-cycle.json` | 고른 스킬과 확인 명령 | [`.dev-cycle.json` 설정 읽기](dev-cycle-config.md) |
| `docs/prokit/intake.md`, `docs/prokit/analysis.md`, `docs/first-request.md` | 기존 프로젝트 도입 기록, 정밀 분석 결과, 새 세션에서 이어 갈 첫 요청. 도입했을 때만 생겨요 | [기존 프로젝트에 도입하기](../start/adopt.md) | <!-- edition:pro -->
| `docs/prd.md`, `docs/plans/`, `tasks/plan.md` | PRD, 계획 문서, Task 표 | [기획과 진행 계획](../concepts/project-plan.md) |
| `openspec/`, `specs/`, `.specify/` | openspec·spec-kit 두뇌를 골랐을 때만 생기는 명세 문서. 두뇌를 바꿔도 문서는 남겨요 | [두뇌와 선택 스킬](../skills/brains.md) |
| `e2e/` | 앱을 사용자처럼 써 보는 시나리오. `check`가 늘 다시 돌려요 | [남는 시나리오](../concepts/agent-roles.md#남는-시나리오) |
| `tasks/archive/`, `.prokit/` | 닫은 일의 기록, 진행 중인 일의 상태(`.prokit/`은 git이 무시해요) | [기계 확인과 사용자 확인](../concepts/audit-and-confirm.md) |
| `skills.manifest.json`, `skills-lock.json` | 설치할 스킬 목록과 설치한 판 | [설치와 업데이트 구조](../skills/install-and-update.md) |
| `.claude/agents/`, `.codex/agents/`, `.agents/agents/` | 코드를 읽고, 앱을 써 보고, 화면을 보는 에이전트<!-- edition:pro -->와 기존 프로젝트를 분석하는 에이전트<!-- /edition -->의 정본과 생성물(Codex용, Antigravity용) | [글쓴이 하나와 남의 눈](../concepts/agent-roles.md) |
| `.claude/settings.json`, `.codex/hooks.json`, `.agents/hooks.json` | 에이전트 훅 설정. 세션을 열 때 `.env`의 이미지 키도 불러와요(Claude Code) | [훅이 하는 일](../concepts/harness.md#훅이-하는-일) |
| `licenses/` | `PROKIT-SCOPE.md`는 템플릿이 전달한 파일(스킬, 스크립트, 문서)과 외부 구성 요소를 구분하는 안내예요. `PROKIT-LICENSE.txt`는 프로킷 자체 코드·스킬·문서의 MIT 라이선스 사본이에요. 이 파일들이 내 앱 전체의 라이선스를 정하지는 않고, 내가 쓴 코드의 권리를 프로킷에 넘기지도 않아요. 지우지 않고 그대로 둬요 | [프로킷의 사용 조건](../../README.md) |
| `.vercelignore` | 배포에서 비밀값 파일을 빼요 | [비밀값 지키기](../deploy/secrets.md) |
| `release/` | 릴리스 노트 | [버전과 릴리스](../deploy/release.md) | <!-- edition:pro -->

### 스킬과 에이전트 폴더의 내용

`prokit-*` 스킬과 에이전트는 템플릿이 설치해요. 스킬은 `.agents/skills/`에, 에이전트의 정본은 `.claude/agents/`에 있어요.

<!-- edition:pro -->
```text
.agents/skills/
├── prokit-api/               인증, 권한, 프로시저, 테스트
├── prokit-db/                DB 스키마와 마이그레이션
├── prokit-deploy/            Vercel 배포와 릴리스
├── prokit-dev-cycle/         기획, 계획, Task 루프, 마무리
├── prokit-pack-use/          완성 프리셋 팩 복원과 활용
├── prokit-skills-manage/     스킬 구성 바꾸기
├── prokit-skills-update/     외부 스킬의 새 버전 확인과 갱신
├── prokit-ui/                화면 모양과 사용 흐름
└── prokit-web/               라우팅, 캐시, 렌더링 성능
.claude/agents/
├── prokit-analyzer.md        기존 프로젝트 정밀 분석
├── prokit-designer.md        찍은 화면을 봐요
├── prokit-reviewer.md        바뀐 코드를 읽어요
└── prokit-tester.md          시나리오를 쓰고 앱을 써 봐요
```
<!-- /edition -->
<!-- edition:ui
```text
.agents/skills/
├── prokit-dev-cycle/         기획, 계획, Task 루프, 마무리
├── prokit-pack-use/          완성 프리셋 팩 복원과 활용
├── prokit-skills-manage/     스킬 구성 바꾸기
├── prokit-skills-update/     외부 스킬의 새 버전 확인과 갱신
└── prokit-ui/                화면 모양과 사용 흐름
.claude/agents/
├── prokit-designer.md        찍은 화면을 봐요
├── prokit-reviewer.md        바뀐 코드를 읽어요
└── prokit-tester.md          시나리오를 쓰고 앱을 써 봐요
```
-->

### 화면을 만들면 생기는 파일

화면을 만든 프로젝트에 생겨요.

| 파일 | 하는 일 |
|---|---|
| `PRODUCT.md` | 제품 맥락(주 UI 스킬의 기획 인터뷰 결과) |
| `DESIGN.md` | 디자인 값(토큰)과 이유 |
| `docs/preset-design.json` | 프리셋에서 받은 디자인 설정이나 요청한 변경을 기록해요. 서체 파일·굵기·라이선스, 모드별 토큰, 처음 언어와 모드를 `DESIGN.md`와 맞춰요 |
| `docs/briefs/site-map.md`, `docs/briefs/<화면>.md` | 사이트맵과 화면 설계 |
| `apps/web/src/fonts/`, `apps/web/public/images/` | 자체 호스팅 서체와 이미지 |
| `html/` | `pnpm export:html` 결과(git이 무시해요) |

화면만 프로젝트는 루트 `AGENTS.md` 맨 위에 “화면만 프로젝트” 한 줄이 있고, 작업 폴더에서 시작했다면 `docs/first-request.md`에 첫 요청이 있어요([화면만 프로젝트와 HTML 내보내기](../design/screen-only.md)).

Codex 네이티브 Ponytail 플러그인은 `--with-global`을 줄 때만 사용자 환경에 설치해요. 이 프로젝트의 `.codex/` 생성물과 플러그인 설치·훅 허용 상태는 따로 확인해요([설치와 업데이트 구조](../skills/install-and-update.md)).

완성팩을 적용하는 작업은 `.agents/skills/prokit-pack-use/`가 맡아요. `preset-manifest.json`이 있으면 지원 환경·수정 범위·비교 자료를 읽고, 소스 무결성 목록과 실제 파일을 대조해요. 공식 프리셋의 원본 조사·COPY 작업은 일반 사용자 템플릿에 들어 있지 않아요([담당 구분](../design/preset-publication.md#담당-구분)).

<!-- edition:pro -->
> [!IMPORTANT]
> 하네스만 설치한 기존 Next.js 프로젝트(`--adopt`)에는 이 구조 가운데 하네스 파일만 들어가요. `packages/` 계층, `scripts/`의 배포·내보내기·릴리스 도구, `release/`는 없어요([설치기와 옵션](../templates/installer.md#기존-프로젝트에-설치하기)).
<!-- /edition -->

## 관련 문서

- [앱 구조](../templates/app-structure.md)
- [템플릿이 더하는 것](../templates/what-it-adds.md)
- [명령 모음](commands.md)
- [고쳐도 되는 파일](what-to-edit.md)
