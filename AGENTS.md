# 에이전트 규칙 (pro-kit)

이 저장소는 Better-T-Stack Next.js 프로젝트에 AI 에이전트 개발 환경을 설치하는 템플릿 <!-- v:templates.count.ko -->두<!-- /v --> 개(`templates/prokit-next-neon`, `templates/prokit-next-supabase`)와 학습 자료를 둔다. 템플릿 개요는 `README.md`와 `handbook/templates/`, 이 저장소를 관리하는 방법은 `CONTRIBUTING.md`, 명령과 옵션의 정본은 각 템플릿의 `README.md`다. 다만 두 템플릿 README가 함께 쓰는 글은 `docs/blocks/tpl-readme-*`가 원본이다(아래 "템플릿 수정 규칙"의 공통 값 항목).

## 이 작업공간의 인증과 환경 로딩
- 인증과 Git 작성자 정보의 정본은 부모 `/Users/freelife/youtube/.envrc`다. GitHub의 `GH_TOKEN`·`GITHUB_TOKEN`, Git의 `GIT_AUTHOR_NAME`·`GIT_AUTHOR_EMAIL`·`GIT_COMMITTER_NAME`·`GIT_COMMITTER_EMAIL`, Vercel의 `VERCEL_TOKEN`과 그 밖의 작업용 값은 이 파일에서 불러온다. 저장소별 `.envrc`는 부모 설정을 이어받고, 비어 있는 별칭 변수로 이미 불러온 값을 덮어쓰지 않는다.
- 인증이 필요한 명령은 대상 저장소에서 `direnv exec . <명령>`으로 실행한다. 실행 전에 필요한 변수의 존재 여부만 확인한다. direnv가 차단되면 사용자가 지정한 `.envrc`의 변경 내용을 확인하고 `direnv allow <해당 경로>`로 로딩을 갱신한 뒤 다시 확인한다. 환경 전체나 비밀값은 출력하지 않는다.
- Git HTTPS가 다른 자격 증명을 쓰면 명령에만 `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' <명령>`을 적용해 로딩한 GitHub 토큰을 사용한다. 전역 인증 설정을 바꾸거나 토큰을 원격 URL·명령 인자·파일·커밋에 넣지 않는다. Git 작성자 정보는 인증 토큰과 별도로 확인한다.
- 실패 시 환경 미로딩, direnv 차단, 토큰 만료·권한 부족, 원격 주소 오류, 네트워크 오류를 구분한다. 먼저 읽기 전용 저장소 조회로 접근을 확인하고, 옛 계정 원격 주소는 `site-links.json`과 현재 저장소 정본을 대조한다. 로딩을 확인하기 전에 토큰이 없다고 단정하거나 로그인·토큰 재발급을 요청하지 않는다. 이 확인은 push·릴리스·배포 권한을 대신하지 않는다.

## 프로킷을 설치한 다른 저장소
- 루트에 `.dev-cycle.json`이 있는 저장소(pro-kit-web, 템플릿으로 만든 프로젝트 등)의 코드, 설정, 화면, 문서를 고쳐 달라는 요청은 이 세션에서 하지 않는다. 그 저장소의 스킬, 에이전트, dev-cycle 규칙은 그 폴더에서 연 세션에서만 불러오기 때문이다. 이 세션에서 고치면 기계 확인, 화면 검사, 독립 리뷰를 모두 건너뛴다.
- 그 저장소의 worktree, scratchpad 사본, 임시 clone도 같은 저장소로 본다.
- 요청을 받으면 고치기 전에 멈추고, 요청을 정리한 프롬프트와 이어 갈 한 줄(`cd <저장소 절대 경로> && claude "<요청>"`)을 준다. 다른 에이전트를 쓰면 그 에이전트를 여는 명령으로 바꾼다. 읽기만 하는 조사(파일 읽기, 검색, 화면 보기)는 이 세션에서 해도 된다.
- 사용자가 이유를 듣고도 이 세션에서 하라고 하면, 그 저장소의 `AGENTS.md`를 먼저 읽고 그 절차대로 확인하고 닫는다(`pnpm --dir <저장소> dev-cycle status`부터. 1판 하네스면 `docs/dev-workflow.md`도 읽는다). 리뷰는 그 저장소의 리뷰어 정의(`.claude/agents/prokit-reviewer.md`)를 읽혀 맡긴다.

## 템플릿으로 새 프로젝트 만들기
"템플릿으로 프로젝트 만들어줘"처럼 새 프로젝트를 요청받으면 아래 순서로 초기 구성까지 마친다. 명령은 선택한 템플릿 README의 "새 프로젝트 시작"과 "설치한 뒤"를 그대로 따르고 옵션을 바꾸지 않는다. 무엇을 만들지 듣고 스킬 구성(두뇌, 과설계 방지 스킬, UI 스킬, 추가 스킬과 선택 묶음)을 추천해 고르게 하는 일은 먼저 `prokit-init` 스킬(`.agents/skills/prokit-init/SKILL.md`)을 읽고 따른다. PRD는 있으면 추천의 근거로 쓰고, 없어도 만든다. 기획과 PRD 작성은 새 프로젝트의 첫 세션이 고른 두뇌로 한다. 선택 가능한 항목의 정본은 템플릿의 `files/skills.manifest.json`이고, 설명과 추천 기준은 `files/.agents/skills/prokit-dev-cycle/references/brains.md`에 있다.

1. **템플릿 선택**: `prokit-next-neon` 또는 `prokit-next-supabase`. 요청에 DB가 드러나지 않으면 추측하지 말고 묻는다. 차이는 `handbook/templates/choose.md`의 비교표로 설명한다. 프로젝트 이름(소문자 kebab-case. 패키지 이름이 `@<이름>/db` 등이 된다)이 없으면 함께 묻는다. 스킬 구성은 `prokit-init` 3절대로 추천하고 고르게 한다. 질문에 답할 수 없는 흐름이면 두뇌와 과설계 방지 스킬은 `none`, UI 스킬은 `impeccable`(기본), 추가 스킬과 선택 묶음은 설치하지 않고 보고에 추천과 설치 명령을 적는다.
2. **위치**: 이 저장소 밖에 만든다. 기본은 이 저장소의 상위 디렉터리(`../<이름>`. 예: `../my-app`)이고, 사용자가 경로를 주면 그곳이다. 이 저장소 안(`templates/` 등)에는 만들지 않는다. 대상 디렉터리가 이미 있으면 멈추고 묻는다.
3. **준비물 확인**: Node <!-- v:node.min -->22.20<!-- /v --> 이상(<!-- v:node.recommended -->24<!-- /v --> 권장. <!-- v:node.min -->22.20<!-- /v -->보다 낮으면 설치기가 멈추고, <!-- v:node.recommended -->24<!-- /v -->보다 낮으면 경고만 한다), pnpm, git, 컨테이너 엔진. supabase면 Supabase CLI <!-- v:supabaseCli.min -->2.117<!-- /v --> 이상도 확인한다. 고른 두뇌의 준비물도 본다(gstack은 Bun, Spec Kit은 설치할 때 uv). 빠진 것이 있으면 설치 명령을 알려 주고 멈춘다. 전역 설치는 사용자가 요청할 때만 한다. gstack 본체, OMX CLI, OpenSpec CLI는 그 두뇌를 고르면 설치기가 전역에 설치하므로 미리 확인하지 않는다. oh-my의 OMX `team`은 tmux가 있어야 돌지만, 없어도 멈추지 않고 보고에 적는다. Windows는 WSL2의 Ubuntu 셸에서만 진행한다(`uname -r`에 `microsoft`가 보인다). PowerShell이나 Git Bash 같은 Windows 셸이면 템플릿 README의 Windows 절을 안내하고 멈춘다. macOS의 Podman은 머신 상태를 따로 본다(`podman machine list`). 머신이 멈춰 있으면 `podman machine start`로 켜고 보고에 적는다. 머신이 없으면 `podman machine init`을 안내하고 멈춘다. Linux·WSL의 Podman에는 머신이 없다.
4. **생성**: 상위 디렉터리에서 README의 `pnpm create better-t-stack@latest <이름> …` 명령을 실행한다. `pnpm create`는 `--dir`·`-C`를 따르지 않고 지금 디렉터리에 만든다. 그래서 `(cd <상위 절대 경로> && pnpm create better-t-stack@latest <이름> …)`처럼 서브셸에서 실행한다. neon은 `--db-setup docker`, supabase는 `--db-setup supabase --manual-db`다.
5. **템플릿 설치**: `bash <이 저장소>/templates/<템플릿>/install.sh <프로젝트 경로> --brain <값> --simplicity <값> --ui-skill <값>`. `none`도 명시한다. UI 스킬이 여럿이면 주 UI 스킬을 앞에 둔 쉼표 목록이다(`--ui-skill hallmark,impeccable`). 추가 스킬은 `--matt <스킬>[,<스킬>]`로 준다. 응답 방식·화면 디자인 보조·그 밖의 선택 묶음은 고른 이름을 쉼표로 이어 `--optional <묶음>[,<묶음>]`으로 한 번 준다. `--with-global`은 사용자가 전역 도구 설치를 요청할 때만 붙인다(전역 설정과 훅을 바꾼다). 과설계 방지로 ponytail을 고르고 이 옵션을 줄 때만 Codex Ponytail 네이티브 플러그인을 설치한다. 기본 실행도 <!-- v:policy.agentBrowser.da -->agent-browser CLI가 없거나 npm 최신판보다 낮으면 전역에 최신판을 설치한다<!-- /v -->. 설치했거나 실패 경고가 나오면 보고에 적는다. exit 0이 아니면 출력을 보고하고 멈춘다.
6. **로컬 DB 시작** (README "로컬 DB 시작"):
   - neon: `lsof -nP -iTCP:5432 -sTCP:LISTEN`로 포트를 먼저 확인한다. 사용 중이면 README의 `DB_PORT` 방식으로 바꾼다. 이어서 `packages/db`에서 `podman compose up -d`(Docker면 `db:start`).
   - supabase: Podman이면 `DOCKER_HOST`를 먼저 설정한다(macOS와 Linux·WSL의 값이 다르다. 템플릿 README 준비물). `packages/db`에서 `supabase init`을 실행하고, `supabase/config.toml`의 `project_id = "db"`를 프로젝트 이름으로 바꾼 뒤 README의 `supabase start -x …`로 DB만 띄운다. `apps/web/.env`에 `DATABASE_URL`이 없으면(`--manual-db`는 넣지 않는다) README대로 로컬 주소를 더한다.
7. **첫 마이그레이션** (README "설치한 뒤" 1번): `db:generate`로 인증 테이블 마이그레이션을 만들고 `db:migrate`로 적용한다. supabase는 적용 전에 `enable_rls_auth` 커스텀 마이그레이션(`prokit-db` 스킬의 RLS 규칙)을 추가하고, 적용 뒤 `supabase db advisors --local --type security`가 `No issues found`인지 확인한다. Better-T-Stack이 만든 README의 `db:push` 단계는 따르지 않는다.
8. **확인**: 새 프로젝트에서 `pnpm check`를 한 번 실행해 Better-T-Stack이 만든 코드의 포맷과 정렬(import, Tailwind 클래스)을 정리한다. 이어서 `pnpm skills:check`, `pnpm agents:check`, `pnpm check-types`, `pnpm exec biome check .`가 exit 0인지 본다.
9. **커밋**: 새 프로젝트의 기본 브랜치에 설치 결과, 8번의 포맷 정리, 첫 마이그레이션, 첫 요청(`docs/first-request.md`), 있으면 PRD(`docs/prd.md`)를 커밋한다(`prokit-init` 4절. supabase는 `packages/db/supabase/`도). 예: `chore: 프로킷 하네스와 프로젝트 규칙 초기 설정`. 커밋하지 않으면 설치 파일과 첫 마이그레이션이 첫 작업의 변경에 섞여 검사와 리뷰가 그만큼 커진다. 원격 저장소 생성과 push는 요청할 때만 한다.
10. **보고**: 다음을 보고한다.
    - 프로젝트 경로, 템플릿, 로컬 DB 주소와 중지 명령, 8번 결과
    - 스킬 구성: 고른 두뇌·과설계 방지 스킬·추가 스킬·UI 스킬·응답 방식·화면 디자인 보조·그 밖의 선택 묶음과 `pnpm skills:check`의 해당 줄, 설치기가 이 프로젝트에서 끈 전역 플러그인과 남은 전역 경고, 건너뛴 추천과 나중에 바꾸는 법(`prokit-init` 5절)
    - 이미지 그리기: <!-- v:agents.imageTools -->Codex, Antigravity, Grok Build<!-- /v -->는 자체 이미지 도구로 그린다. Claude Code는 ChatGPT로 로그인한 Codex CLI(`gpt-image` 스킬)나 `OPENAI_API_KEY`(프로젝트나 작업 폴더의 `.env`. 세션을 열 때 훅이 불러온다)가 있어야 그린다. 없으면 이미지 없이도 서는 구성으로 만든다
    - 사용자가 할 일: 새 폴더에서 에이전트 세션을 열고 신뢰 질문에 동의한다(Codex는 `/hooks`에서 `.codex/hooks.json`의 프로킷 훅도, Antigravity와 Grok Build는 폴더를 신뢰해야 한다. 그래야 확인하지 않은 채 끝내는 것을 훅이 막는다). 첫 요청은 `docs/first-request.md`에 있다
    - 나중에 할 일: 원격 DB 연결(README), 배포(README "Vercel 배포". production은 `pnpm release`로 버전 태그와 GitHub Release를 만든 커밋만 배포한다. 새 프로젝트 세션에서 `prokit-deploy`로 한다), 선택 스킬 더하기(`handbook/skills/optional-bundles.md`)

원격 DB 연결(`neon link`, `supabase link`), Vercel 연결(`vercel link`)과 배포, 원격 프로젝트 생성은 요청할 때만 한다. 연결 문자열과 비밀번호는 파일과 출력에 남기지 않는다.

초기 구성이 끝나면 이 저장소 세션에서 새 프로젝트의 기능 개발을 이어 가지 않는다. 새 프로젝트의 스킬, 에이전트, dev-cycle 규칙은 그 프로젝트에서 연 새 세션에서만 불러온다. 보고할 때 새 프로젝트에서 세션을 열라고 안내한다.

### 화면만 만들기
"화면만", "DB는 쓰지 않아", "HTML만"처럼 요청하면 위 순서를 이렇게 바꾼다.
- 1번: 템플릿은 `prokit-next-neon`으로 정하고 묻지 않는다. 요청에 폴더 이름이 있으면(예: "[living] 폴더로") 그 이름을 쓴다.
- 3번: 컨테이너 엔진과 Podman 머신은 확인하지 않는다. "없는 준비물은 설치해줘"는 전역 설치 요청으로 보고 빠진 준비물(Node <!-- v:node.min -->22.20<!-- /v --> 이상, pnpm, git)을 설치한다. 비밀번호가 필요한 명령은 실행하지 않고 사용자에게 준다.
- 6번(로컬 DB)과 7번(첫 마이그레이션)은 건너뛴다. 9번 커밋에는 설치 결과, 포맷 정리, 첫 요청과 PRD만 들어간다.
- 9번 커밋 전에 새 프로젝트 `AGENTS.md` 맨 위(`<!-- prokit-template:start -->` 앞)에 한 줄을 넣는다: `` > 화면만 프로젝트: DB 없이 예시 데이터로 화면만 만든다. 규칙은 `prokit-ui`의 `references/screen-only.md`다. ``
- 10번 보고: 로컬 DB 주소 대신 개발 서버로 보는 법(`pnpm dev:web`), HTML로 내보내기(`pnpm export:html` 또는 "HTML로 내보내줘"), 실제 서비스로 바꾸는 법("실제 서비스로 바꿀 거야")을 알린다. 원격 DB 연결과 배포 준비는 실제 서비스로 바꿀 때 할 일로 미룬다.

### 작업 폴더에서 시작했을 때
세션을 이 저장소 밖(작업 폴더, 예: `~/projects`)에서 열고 "pro-kit을 받고 그 안의 AGENTS.md대로"처럼 요청한 경우다. 위 절차의 "이 저장소"는 받은 pro-kit 폴더다.
- 받기: 작업 폴더에 `pro-kit`이 없으면 `git clone https://github.com/roadkwon-ai/pro-kit`으로 받는다. 있으면 새로 받지 않고 그대로 쓴다. git으로 받은 폴더면 `git -C pro-kit pull --ff-only`로 최신으로 맞추고, 로컬 변경이 있어 실패하면 멈추고 알린다. 옛 사본은 이어 받을 수 없다(2026-10-08 저장소를 `roadkwon-ai`로 옮기며 이력을 새로 시작했다). 옛 이름 `bts-starter-kit` 폴더만 있거나, `pro-kit`의 `origin`이 옛 주소(`github.com/roadkwonai/pro-kit`)이거나 이력이 달라 `pull --ff-only`가 실패하면 멈추고, 그 폴더 이름을 `pro-kit-old`로 바꾼 뒤 새로 받으라고 알린다.
- 프리셋 팩: 요청에 `packs/<이름>` 프리셋 팩이 나오면 pro-kit을 받은 뒤 `node pro-kit/scripts/pack.mjs <이름>`으로 그 팩만 받는다. `tutorials/packs.json`의 zip을 받아 sha256을 확인하고 `pro-kit/packs/<이름>/`에 푼다(이미 같은 판이면 그대로 둔다). 요청에 사용자가 받아 둔 팩 zip 경로가 있으면 `--zip <경로>`를 붙여 그 zip을 같은 확인을 거쳐 푼다. 그 zip이 없거나 sha256이 다르면(옛 판) 그 zip은 쓰지 않고 `--zip` 없이 다시 받은 뒤 보고에 적는다. 실패하면 출력을 보고하고 멈춘다.
- 미게시 팩: `tutorials/packs.json`의 `published: false` 항목은 원격으로 받지 않는다. 사용자가 준 로컬 zip을 `--zip`으로 검증할 수 있지만, 파일이 없거나 sha256이 다르면 원격 최신판으로 대체하지 않고 결과를 보고한다. 로컬 확인 명령은 `node scripts/pack.mjs <이름> --zip <경로>`다.
- 위치: 기본값 `../<이름>`은 작업 폴더 안, pro-kit 옆이다.
- 첫 요청 저장: 사용자의 요청에서 pro-kit 받기, 팩 zip 경로, 프로젝트 만들기 지시를 뺀 나머지(서비스 컨셉부터 끝까지. "다 만들면 HTML 파일로 내보내줘"와 배포 요청 포함)를 `docs/first-request.md`에 적는다. 문장은 바꾸지 않고, 바꿀 곳 표시인 `[ ]` 괄호만 뗀다. 맨 위에 첫 세션이 할 일 한 줄을 붙인다(`prokit-init` 4절).
- 보고 끝에 새 폴더에서 이어 갈 한 줄을 준다: `cd <프로젝트 절대 경로> && <지금 에이전트를 여는 명령> "docs/first-request.md의 요청대로 이어서 해줘"`. Antigravity는 `agy -i "<요청>"`, Grok Build는 `grok --trust "<요청>"`으로 연다(Grok은 새 폴더를 신뢰해야 규칙과 스킬을 읽는다). 지금 세션을 묻지 않고 진행하는 모드로 열었으면 같은 옵션을 붙인다(<!-- v:agent.claude.yoloCode -->`claude --dangerously-skip-permissions`<!-- /v -->, <!-- v:agent.codex.yoloCode -->`codex --yolo`<!-- /v -->, <!-- v:agent.agy.yoloCode -->`agy --dangerously-skip-permissions`<!-- /v -->, <!-- v:agent.grok.yoloCode -->`grok --permission-mode bypassPermissions`<!-- /v -->). 새 폴더에서 열어야 그 프로젝트의 규칙, 스킬, 에이전트가 켜진다고 함께 알린다.
- 이 세션에서 화면을 이어 만들지 않는다(위 "초기 구성이 끝나면" 규칙). 배포 요청("GitHub Pages에 배포해줘", "Vercel에 배포해줘")도 `docs/first-request.md`에 넣어 두면 프로젝트 세션이 화면을 다 만든 뒤 `prokit-ui`의 배포 절차로 한다. 원격 저장소와 프로젝트를 만드는 것까지 요청한 것으로 본다.

적용하다 템플릿 결함을 찾으면 새 프로젝트에서만 고치고 넘어가지 않는다. 먼저 보고하고, 사용자가 원하면 이 저장소의 템플릿을 고친다.

## 기존 프로젝트에 도입하기
이미 진행하던 프로젝트에 프로킷을 들이는 요청("이 프로젝트에 프로킷 적용해줘", "프로토타입을 프로킷으로 개발하고 싶어", "PHP 서비스를 Next.js로 옮기고 싶어")은 `prokit-init`의 유형 선택부터 한다. 유형은 새 프로젝트(`new`, 위 절차), 초기 프로젝트(`early`: PRD·화면 정의서·디자인 시스템·프로토타입만 있고 개발 환경이 없다), 운영 중인 Next.js(`operating`: 개발·운영 중인 Next.js 프로젝트), 전환(`migration`: 다른 언어·프레임워크에서 Next.js로)이다. Next.js가 아닌 운영 프로젝트는 전환이다. 질문 문구와 기록 틀은 `prokit-init`의 `references/existing-project.md`, 설계와 결정 근거는 `docs/plans/2026-10-22-prokit-project-types-and-brains.md`다.

1. **자료와 초기 분석**: 대상 경로와 PRD·기획 자료(있으면)를 받는다. 지금 세션의 기본 AI가 대상 폴더를 읽기만 하며 초기 분석을 하고 요약을 보여 준다. 동의를 받기 전에는 대상 폴더에 아무것도 쓰지 않는다.
2. **맞춤 설정**: 초기 분석과 PRD로 템플릿, 적용 방식, 작업 브랜치, 스킬 구성(두뇌는 하나를 권하되 여럿 가능)을 추천하고 `prokit-init`의 묻는 법대로 확정한다.
3. **동의**: 유형별 동의 질문을 한 번 한다. 하지 않겠다고 하면 바꾼 것 없이 초기 분석 요약과 고른 설정만 보고하고 끝낸다.
4. **안전 점검**: early와 operating은 커밋하지 않은 변경이 있으면 멈춘다. 지금 브랜치, `prokit/setup` 브랜치가 이미 있는지, 추적 중인 `.env*` 비밀 파일(이름만)을 확인한다. 대상이 git 저장소가 아니면 early는 `git init`과 첫 커밋으로 시작하고, operating은 지금 상태를 첫 커밋으로 남길지 묻는다(아니면 끝낸다). migration의 기존 코드는 읽기만 하므로 git이 아니어도 된다. `git init`을 했으면 첫 커밋 전에 `.env*`·`node_modules/` 같은 파일을 이름만 보여 주고 `.gitignore`에 더해 확인받는다(`prokit-init`의 `references/existing-project.md` 6절).
5. **적용**:
   - early: 같은 폴더에서 한다. git 저장소가 아니면 `git init`과 첫 커밋을 하고 `prokit/setup` 브랜치를 만든다. 루트에는 `.git`만 남기고 기획 자료는 `docs/`로, 프로토타입 코드와 그 설정은 `prototype/`으로 `git mv`해 커밋한다. 상위 폴더에서 위 4번의 `pnpm create better-t-stack@latest <폴더 이름> …` 명령에 `--no-git --directory-conflict merge`를 붙여(`--git` 대신) 그 폴더에 만들고, 바로 `git checkout -- docs prototype`으로 옮긴 파일의 원본을 되돌린다(Better-T-Stack이 폴더 전체를 포맷한다). `install.sh <경로> --project-type early --default-branch <병합할 기본 브랜치> …`(설치기가 `biome.json`에서 `prototype/`을 뺀다) 뒤 위 6\~9번을 하고, `prokit/setup`을 기본 브랜치에 fast-forward로 병합한다.
   - operating: 같은 폴더의 `prokit/setup` 브랜치에서 한다. Better-T-Stack 구조이고 DB가 Postgres와 Drizzle이면 실제 DB에 맞는 템플릿으로 `install.sh <경로> --project-type operating …`, 아니면 `install.sh <경로> --adopt …`(기존 스택과 폴더는 그대로 두고 하네스만 설치한다). 앱 코드는 바꾸지 않는다. 확인은 위 8번에서 `pnpm check`를 빼고(앱 코드의 포맷이 바뀐다), 그 프로젝트의 검사(lint, 타입 검사, 테스트)를 설치 전과 뒤에 돌려 비교한다. 설치 뒤에만 실패하면 설치 결함이니 멈추고 보고한다. 원래 있던 지적은 고치지 않고 보고에 적어 진행 계획의 Task로 넘긴다. 사용자가 고른 대로 기본 브랜치에 fast-forward로 병합하거나(추천) 도입 브랜치에서 계속한다. 설치 명령에는 `--default-branch`를 늘 붙인다. 병합하면 `prokit/setup`을 만들기 전의 기본 브랜치, 계속하면 `prokit/setup`이다(빼면 설치기가 `origin/HEAD`·`main`·`master`를 찾지 못할 때 지금 브랜치 `prokit/setup`을 기준으로 적는다). 계속했다가 나중에 기본 브랜치에 병합하면 `.dev-cycle.json`의 `defaultBranch`를 기본 브랜치로 되돌린다.
   - migration: 새 폴더(기본 `../<이름>`)에 위 1\~9번으로 만들고 설치 명령에 `--project-type migration --legacy <기존 코드 경로>`를 더한다. 기존 코드와 그 배포·CI는 건드리지 않는다.
   - 설치 명령에는 고른 스킬 구성(`--brain <이름>[,<이름>]`, `--simplicity` 등)을 위 5번처럼 붙인다. push와 원격 저장소 생성은 요청할 때만 한다.
6. **도입 기록과 다음 요청**: `docs/prokit/intake.md`(유형, 초기 분석 요약, 확정한 설정, 동의 질문과 답, 빈 "디자인 방향" 절)와 `docs/first-request.md`(정밀 분석부터 이어 갈 요청과 원래 요청)를 적용 커밋에 넣는다.
7. **보고**: 위 10번 보고에 유형, 적용 방식과 브랜치(병합 여부), 설치기가 `유지(템플릿과 다름)`로 남긴 파일, 다음 세션 한 줄(`cd <프로젝트 절대 경로> && <에이전트 명령> "docs/first-request.md의 요청대로 이어서 해줘"`)을 더한다.

그 뒤는 그 프로젝트에서 연 새 세션이 한다. `prokit-analyzer`로 정밀 분석을 하고, 두뇌가 진행 계획(`tasks/plan.md`)을 세우고, Task를 하나씩 만든다(`pnpm dev-cycle next`). 절차는 템플릿 `prokit-dev-cycle`의 `references/plan.md`다. 이 저장소 세션에서 이어 가지 않는다.

## 기존 프로젝트를 새 판으로 올리기
"템플릿 변경을 <프로젝트>에 반영해줘", "프로킷을 새 판으로 올려줘" 같은 요청이다. 그 프로젝트에서 연 세션이 하도록 안내한다(위 "프로킷을 설치한 다른 저장소"). 명령은 하나다.

1. 진행 중인 일(1판이면 열린 라운드)을 닫고 커밋해 깨끗한 상태로 만든다. 설치기가 확인하고, 아니면 멈춘다.
2. `bash <pro-kit>/templates/<템플릿>/install.sh <프로젝트> --upgrade --diff`로 미리 본다. 바꿀 파일, 지울 파일, 프로젝트가 고쳤던 파일이 나온다.
3. 같은 명령을 `--diff` 없이 실행한다. 하네스 파일(`prokit-*` 스킬과 에이전트, `scripts/`, `AGENTS.md`·`CLAUDE.md`의 프로킷 블록)은 통째로 바꾸고, 설정은 옛 키를 새 키로 옮기고, 훅을 바꿔 단다. 프로젝트가 채우는 파일(`GLOSSARY.md`, `docs/domain/project.md`, `docs/adr/`, `e2e/rig.mjs`)과 `AGENTS.md`의 블록 밖은 건드리지 않는다.
4. "프로젝트가 고쳤던 파일"은 `git diff HEAD -- <파일>`로 보고 필요한 내용만 다시 넣는다. `AGENTS.md`의 프로킷 블록을 고쳐 썼던 프로젝트는 그 규칙을 블록 밖으로 옮긴다. 그래야 다음에 올릴 때 지워지지 않는다.
5. `pnpm dev-cycle check --all`을 돌리고 커밋한다. 원래 있던 지적이면 고치지 않고 알린다.

두뇌를 기록하지 않던 판(2026-10-20 전)은 올릴 때 지금 쓰는 것을 명시한다(예: `--brain superpowers --simplicity ponytail`). 명시하지 않으면 둘 다 `none`으로 보고, 남은 설치본은 지우지 않고 알리기만 한다. 판마다 달라진 점은 handbook `templates/update-existing.md`에 있다.

## 템플릿 수정 규칙
- 공식 프리셋의 원본 조사·COPY·제작·합격 기준과 등록·게시·카탈로그·Pages 반영은 비공개 `pro-kit-preset-skills`와 pro-kit-web이 맡는다. 이 저장소와 일반 사용자 템플릿에는 제작·게시 스킬과 역할, 제작 기록을 두지 않는다. 이 저장소와 사용자 템플릿은 완성팩을 `prokit-pack-use`로 활용해 화면·실전 개발을 수행하고 완성 프리셋 대비 품질을 검수한다. 담당 구분은 [완성팩 활용과 담당 구분](handbook/design/preset-publication.md)에 있다.
- 팩 활용에서는 검증된 팩의 서체·토큰·자산·모션·설정을 재사용한다. 사용자 선택값이 있으면 변경 범위를 기록하고 비변경 영역을 재검사한다. 실전 서비스에는 제작용 선택 팔레트·설정 견본·프로킷 미리보기 수신기를 넣지 않는다. 소비자 설정 구현과 품질 확인은 템플릿 `prokit-ui/references/preset-settings.md`를 따른다.
- 팩 활용 작업은 스타일을 다시 선택하거나 원본 사이트를 다시 조사하지 않는다. 팩의 실행 소스·기준 화면·모션 상태·호환성·맞춤화 항목을 먼저 확인한다. 무엇을 그대로 쓰고 무엇을 바꿀지는 만들기 전에 적는다(템플릿 `prokit-pack-use`).
- 하네스의 구조는 [2판 설계](docs/plans/2027-01-01-harness-v2.md)를 따른다. 바꾸거나 더할 때 지키는 것:
  - 코드를 쓰는 것은 메인 하나다. 다른 에이전트는 읽고 써 보고 판정만 한다(`prokit-reviewer`, `prokit-tester`, `prokit-designer`, `prokit-analyzer`). 쓰는 에이전트를 더하지 않는다.
  - 기계가 볼 수 있는 것은 글로 시키지 않고 `dev-cycle check`에 넣는다. 글에는 판단이 필요한 것만, 한 곳에만 쓴다. 지켰는지를 글로 적게 하고 그 글을 검사하는 단계는 만들지 않는다.
  - 깊이는 diff에서 계산한다. 모든 변경에 같은 단계를 걸지 않는다.
  - 상태와 기록은 명령이 쓴다. 에이전트가 표를 채우게 하지 않는다.
  - 규칙이나 단계를 더하기 전에 실제 프로젝트에서 잰다: 걸린 시간과 비용, 숨은 검사, 이름을 가린 심사. 하네스 없이 한 것보다 나아야 더한다. 하나를 더하면 하나를 뺄 수 있는지 먼저 본다. 스킬과 진입 문서의 크기 상한은 `tests/skills.test.mjs`가 지킨다.
  - 보증은 줄이지 않는다: 만든 쪽이 리뷰하지 않는다, 자동 검사 결과를 디자이너에게 알려 주지 않는다, 확인은 사용자가 실제로 한 말로만 받는다, 돌리지 않은 검사를 통과로 적지 않는다.
- 테스트는 저장소 루트에서 `node --test 'templates/<템플릿>/tests/*.test.mjs'`로 실행한다. <!-- v:templates.count.ko -->두<!-- /v --> 템플릿 모두 통과해야 한다.
- 공유 파일은 <!-- v:templates.count.ko -->두<!-- /v --> 템플릿에서 바이트가 같아야 한다(`install.mjs`, `upgrade.mjs`, `install.sh`, `files/scripts/`, 공통 스킬 문서, 공통 테스트). 한쪽을 고치면 다른 쪽에 복사한다. `tests/shared-files.test.mjs`가 이를 검사한다.
- 설치할 스킬과 플러그인 목록의 정본은 `templates/<템플릿>/files/skills.manifest.json`이다.
- UI 스킬셋 저장소 `pro-kit-ui`는 이 저장소에서 만드는 읽기 전용 사본이다. 판 목록(넣을 파일, 뺄 파일, 판에 없는 이름, Pro 절차 말 `proTerms`, 판 팩 목록에서 뺄 Pro 전용 팩 `proPacks`, 저장소 이름 바꾸기)은 `editions.json`, 생성기는 `scripts/edition.mjs`, 판에만 있는 루트 문서(`README.md`, `AGENTS.md`, `CLAUDE.md`)는 `editions/ui/`다. 판에는 neon 템플릿, `prokit-init`과 함께 handbook과 튜토리얼(시작하기, 컨셉으로 화면 만들기, 가이드)도 들어간다. 이 문서들에 화면 동작·API·DB·배포 스킬, 로그인·DB가 있는 서비스, 운영 배포와 릴리스, 기존 프로젝트 도입, supabase 템플릿, 클론 튜토리얼처럼 UI 판에 없는 것을 쓰면 `<!-- edition:pro -->` 표시로 감싼다(줄 끝 표시, 한 줄 안 구간, 줄로 된 구간). 지운 자리에 판에서만 보일 글이 필요하면 `<!-- edition:ui 글 -->`을 짝으로 둔다. 표 행은 줄 끝 표시 앞에 판 행 주석을 두고(`| Pro 행 | <!-- edition:ui | 판 행 | --> <!-- edition:pro -->`), 판 전용 코드 블록과 그림은 `<!-- edition:ui` 줄과 `-->` 줄 사이에 쓴다(안에 `-->`를 쓰지 않는다. mermaid는 `==>`·`-.->` 화살표). 꼴은 `scripts/edition.mjs` 머리에 있다. 코드 블록 안에는 표시를 넣지 않고, 목록과 표 중간에는 줄로 된 구간 대신 줄 끝 표시를 쓴다. 줄(목록 항목과 인용 안 포함) 맨 앞에 표시를 두고 같은 줄에 글을 이어 쓰지 않는다(GitHub과 홈페이지가 그 줄을 HTML로 보고 마크다운을 풀지 않는다). 표 머리 행과 구분 행에는 열을 늘리고 줄이는 표시를 두지 않는다(구분 행의 주석은 표를 깨뜨린다). Pro에만 있는 열은 Pro 구간에 따로 표를 둔다. 스킬 수·템플릿 수처럼 판에서 다른 값(`proValues`)은 Pro 구간에 두고 판 값을 `edition:ui`로 쓴다. 표시를 지운 뒤에도 문장과 조사가 이어지게 쓰고, YAML 머리(`description`)에는 표시를 달지 않고 이름 없이 쓴다. 판에서 빠진 쪽을 첫 칸이나 맨 앞에서 가리키는 표 행과 목록 줄은 생성기가 빼고, `pro-kit`(받을 저장소·폴더·주소)은 판에서 `pro-kit-ui`로 바꾼다. 판에서도 Pro 저장소를 가리킬 때는 "Pro 스킬셋(`pro-kit`)"으로 쓴다. 고친 뒤 `node --test scripts/edition.test.mjs`를 실행한다. 이 검사는 판에 없는 이름, 남은 표시, 끊긴 링크와 앵커, 판 저장소 주소, 판에서 틀리는 값, `proTerms`의 말이 든 줄을 잡는다. 판에도 맞는 글이면 `editions/ui-allow.txt`에 줄 수와 이유를 적는다. 말 목록에 없는 Pro 절차는 직접 표시한다. 루트 `AGENTS.md`의 새 프로젝트, 화면만, 작업 폴더 절차를 바꾸면 `editions/ui/AGENTS.md`도 맞추고, 루트 `README.md`를 바꾸면 `editions/ui/README.md`에 UI 스킬셋에 맞는 내용이 있는지 본다.
- 검증 결과와 한계는 그 템플릿의 `VERIFICATION.md`에 적는다. 측정 보고서(HTML 등)는 `docs/reports/<날짜>-<이름>`으로 두고 `VERIFICATION.md`에서 링크한다. 측정 스크립트, 로그, 확인용 프로젝트는 저장소에 넣지 않는다.
- 사이트 주소 정본은 `site-links.json`이고 주소 변경 도구·저작권 조건은 기존 구현을 따른다. 팩 사용자는 검증된 프리셋의 모든 페이지와 동작을 유지하고 원래 서비스를 재조사하지 않는다.
- `files/` 아래 `.mjs`·`.json`은 Better-T-Stack `biome.json` 형식(탭 들여쓰기, 한 줄 80자)으로 둔다. 설치기가 복사한 뒤 Biome로 포맷하므로, 형식이 다르면 설치한 프로젝트와 늘 달라져 `--diff`가 포맷 차이로 가득 차고, 올릴 때 프로젝트가 고친 파일로 잘못 안다. 고친 파일은 Better-T-Stack 프로젝트에서 `pnpm exec biome check --write <파일>`로 맞춘 뒤 가져온다.
- `install.mjs`, `upgrade.mjs`, `scripts/skills-setup.mjs`, `scripts/dev-cycle/`을 바꾸면 테스트와 별도로 실제 Better-T-Stack 프로젝트에 설치해 확인한다. 이 확인용 프로젝트는 scratchpad나 임시 디렉터리에 만든다.
- 확인용 설치도 그 경로에 project scope Claude 플러그인을 등록한다. 확인이 끝나면 그 디렉터리에서 `claude plugin uninstall <플러그인> --scope project`로 지운다. 띄운 DB 컨테이너도 정리한다.
- 이 저장소 루트의 `.agents/skills`·`.claude/skills`에는 관리용 문서 스킬 `prokit-docs`·`prokit-writing`(`skills-lock.json`으로 받는다)과 이 저장소 자체 스킬 `prokit-init`(새 프로젝트 초기 설정)만 둔다. 공식·외부 스킬은 템플릿으로 만든 프로젝트에, 프리셋 제작 스킬과 역할은 담당 저장소에 설치한다. 이 저장소에서 테스트·검증에 필요하면 잠시 설치하고, 끝나면 스킬 폴더와 `skills-lock.json` 항목을 지워 원래 상태로 돌린다.
- 새 프로젝트는 설치하는 시점의 최신판을 받는다. Better-T-Stack은 `@latest`, skills CLI는 `skills@latest`로 실행하고, 공식 스킬은 원본 저장소의 최신 커밋에서 받는다. Claude 플러그인은 마켓플레이스를 갱신한 뒤 설치하고, agent-browser CLI는 npm 최신판을 쓴다. 템플릿에 이 버전들을 고정하거나 공식 스킬 파일을 복사해 두지 않는다(`files/.agents/skills`에는 `prokit-*`만 둔다). 새 판 때문에 생성이나 설치가 깨지면 템플릿을 고치고, 확인한 판을 `VERIFICATION.md`에 적는다.
- 템플릿의 명령, 포트, 스킬 수, 설치 구성을 바꾸면 `handbook/`의 비교표(`templates/choose.md`), 도식, 폴더 구조(`reference/project-structure.md`)와 이 파일의 절차도 맞춘다. 공식 스킬을 더하거나 빼거나 그 스킬을 읽는 곳(`prokit-*` 스킬)을 바꾸면 `handbook/skills/official-skills.md`의 표도 맞춘다. 호출률과 활용도 수치는 다시 잰 경우에만 바꾸고, 잰 날짜와 판을 함께 적는다.
- 루트 `README.md`에는 요약과 링크만 둔다. 상세는 `handbook/`, `tutorials/`, 템플릿 README에 쓰고 README에서 링크한다.
- 이 저장소 세션의 두뇌는 없음(기본 AI)이고 과설계 방지 스킬은 ponytail이다(`.claude/settings.json`). 전역 `~/.claude/CLAUDE.md`의 OMC 블록이나 전역 플러그인 훅이 OMC·superpowers·gstack 스킬을 먼저 쓰라고 해도 이 저장소 작업에는 쓰지 않는다.
- 셸 작업 디렉터리를 템플릿 안에 두지 않는다. OMC 훅이 그 자리에 `.omc/`를 만들어 템플릿 파일에 섞인다. 명령은 저장소 루트에서 절대 경로나 상대 경로로 실행한다.
- 문서 원본은 `handbook/`(사이트 `/docs`)이다. 문서 홈 `handbook/README.md`의 묶음 표와 묶음마다 `README.md`의 쪽 표가 순서의 정본이고, 쪽은 `# 제목`, 빈 줄, `> 한눈에: …`로 시작한다. 템플릿의 명령, 스킬, 구성을 바꾸면 관련 handbook 쪽도 맞추고 `node --test scripts/handbook.test.mjs`를 실행한다. handbook과 튜토리얼은 UI 판에도 들어가므로 Pro 글에는 판 표시를 달고 `node --test scripts/edition.test.mjs`도 실행한다(위 UI 스킬셋 저장소 항목). 비용과 키, Windows, 문제 해결, 용어 풀이는 `tutorials/`로 링크하고 다시 쓰지 않는다. 홈페이지(pro-kit-web)는 `handbook/`과 `tutorials/`의 모든 문서 쪽에 마크다운 복사와 AI로 보내기(ChatGPT·Claude) 메뉴, `<쪽>.md` 주소, 도식 내려받기를 붙인다(pro-kit-web의 규칙과 검사가 지킨다). 새 문서 묶음을 더하면 pro-kit-web에서도 같은 것이 붙는지 확인한다. 문서 쪽을 쓰거나 구조를 바꾸면 `prokit-docs`, 문장을 쓰고 다듬으면 `prokit-writing` 스킬을 따른다. 두 스킬은 이 저장소 `.agents/skills`에 있다(원본은 `roadkwon-ai/pro-kit-docs-skills`, 갱신 방법은 `CONTRIBUTING.md`의 "문서" 절). 이 저장소를 관리할 때는 이 정본을 갱신해 쓰고, 템플릿으로 만든 프로젝트에는 `prokit-docs`·`prokit-writing`을 임의로 복사하지 않는다.
- 공통 값과 글은 `docs/common-values.md` 목록과 `node scripts/doc-values.mjs`로 관리한다. 새로 두 곳 이상에 쓰는 값이나 글, 자주 바뀌는 값은 목록에 올리고(정본은 `site-links.json`, `doc-values.json`, `docs/blocks/`, 템플릿·handbook 파일에서 센 값) 문서에는 그 목록의 표시로 쓴다. 값은 정본에서만 바꾸고 `node scripts/doc-values.mjs`로 채운다. 고친 뒤 `node --test scripts/doc-values.test.mjs`를 실행한다. 같은 글은 중복 검사 테스트가 잡는다. 정당한 반복은 `docs/dupes-allow.txt`에 이유와 함께 둔다. 시간도 두 곳 이상에 쓰거나 자주 바뀌면 값 키로 쓴다. 표시 밖 맨시간은 시간 검사 테스트가 잡고, 값이 아닌 시간(한 곳뿐인 제작 기록, 만들 서비스의 규칙, 기다림 안내)만 `docs/time-allow.txt`에 이유와 함께 둔다. 템플릿 README의 묶음 글은 `docs/blocks/tpl-readme-*`를 고친다. 표시를 단 묶음은 원본을 고치고 `node scripts/doc-values.mjs`로 채운다. 목록이나 표 중간이라 표시 없이 둔 묶음(`scripts/doc-values.cases.mjs`의 CASES)은 README에 표시가 없으니 원본과 두 README를 함께 고친다. README만 고치면 테스트가 깨진다.

## 버전과 릴리스
- 버전은 SemVer이고 정본은 git 태그 `vX.Y.Z`다. 파일에 버전을 따로 적지 않는다.
- 릴리스는 로컬에서 세 단계로 한다. 버전 규칙은 기본 patch(`feat` 포함), `--minor`를 줄 때만 minor, `!`나 `BREAKING CHANGE:`는 major(0.x 동안은 minor. 1.0.0은 사용자가 정할 때만), 첫 릴리스는 `0.1.0`이다. minor는 큰 묶음(새 템플릿, 새 튜토리얼 과정, 독자가 템플릿 갱신을 반영해야 하는 설치 구조 변경)일 때 에이전트가 보고에 "minor 추천"을 적고 사용자가 정한다.
  1. `node scripts/release.mjs --title "<짧은 영어 제목>"`(사용자가 minor로 정했으면 `--minor`): 마지막 태그 이후 커밋으로 다음 버전을 정하고 노트를 `release/<YYYYMMDD-HHmm(KST)>-<영어 제목>.md`로 쓴다. 커밋하지 않는다. `--title`을 빼면 커밋 종류로 제목을 만든다(예: `Features and docs update`).
  2. 노트를 `prokit-writing`의 검수 절차로 고쳐 어색한 한국어와 용어를 노트 파일에서 바로잡는다. 이 단계는 건너뛰지 않는다. [korean-skills](https://github.com/DaleSeo/korean-skills)의 `humanizer` → `style-guide` → `grammar-checker`를 차례로 적용하고 프로킷 예외(어미 섞기 끄기, 짧은 가운뎃점 나열 두기)를 지킨다. 첫 줄(버전과 영어 제목), 커밋 해시, 링크, 코드 식별자, 뜻은 바꾸지 않는다. 스킬이 없으면 `npx skills add DaleSeo/korean-skills -g -a claude-code -a codex -y`로 설치를 안내하고 멈춘다(Antigravity CLI는 `~/.gemini/antigravity-cli/skills/`에 링크한다).
  3. `node scripts/release.mjs --publish <노트 파일>`: `main`에서 노트를 커밋하고(`chore(release): vX.Y.Z`), 태그와 `main`을 push한 뒤 GitHub Release를 만든다. 이어서 `editions.json`의 판 저장소(UI 스킬셋 `pro-kit-ui`)를 같은 태그로 내보내고, 다시 받아 그 태그와 `main`이 pro-kit 태그로 만든 판과 같은지 확인한다(push가 실패하면 두 번 다시 한다). 이 확인까지 통과해야 릴리스가 끝난다. 판 내보내기나 확인이 실패하면 원인을 고치고 출력에 나온 `node scripts/edition.mjs <판> --publish --tag vX.Y.Z`로 다시 한다(이미 올라간 같은 내용의 태그면 확인만 한다). 언제든 `node scripts/edition.mjs <판> --verify --tag vX.Y.Z`로 다시 확인할 수 있다. 검수에서 고친 내용과 판 확인 결과를 보고에 요약한다.
- 커밋 제목은 Conventional Commits 접두어(`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`)로 쓴다. 이 접두어가 노트의 절을 정하고, `!`나 `BREAKING CHANGE:`는 버전도 올린다(위 버전 규칙). 본문의 `- ` 항목은 노트에 그대로 옮겨지므로 변경 요약을 bullet로 적는다.
- 사용자가 `main` push를 요청하면 `git push` 대신 이 절차로 push한다. `release/` 노트, `chore(release)` 커밋, `v*` 태그는 이 절차로만 만든다.
- `scripts/release.mjs`를 고치면 `node --test scripts/release.test.mjs`를 실행하고 `CONTRIBUTING.md`의 "릴리스" 절을 맞춘다.
- 팩 제작·재발행·등록·발행은 `pro-kit-preset-skills`가 맡는다. 이 저장소에는 소비자 인덱스 `tutorials/packs.json`과 받기 도구 `scripts/pack.mjs`를 유지한다. 완성팩은 SHA256으로 확인하고 `scripts/apply-pack.mjs --pack <팩 폴더> --project <프로젝트> --check`로 실제 복원 계획과 충돌을 확인한다. 문서와 교재는 pro-kit-docs-skills가 검증된 명령·지원 기능으로 작성한다. 기존 팩은 임의 재발행하지 않는다.
