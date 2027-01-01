<!-- 두 템플릿 README "설치된 프로젝트에서 자주 쓰는 명령" 표의 공통 행(표 머리는 빼고). 표 중간이라 묶음 표시를 달면 표가 끊기므로, 표시 없이 이 원본과 같은 글로 두고 테스트(CASES)가 지킨다. 뒤의 행은 템플릿마다 달라 따로 두고, 같은 마지막 행은 `tpl-readme-commands-plugin`이다 -->
| `pnpm dev-cycle status` | 진행 중인 일, 다음에 할 일 하나, 진행 계획, 되풀이된 지적. 세션이 바뀌어도 이 한 줄로 잇는다 |
| `pnpm dev-cycle check [--url /경로[,/경로]]` | 바뀐 코드를 확인한다. 포맷을 고치고 타입·린트·빌드·테스트를 함께 돌리고, 마이그레이션과 비밀값을 보고, 개발 서버를 띄워 화면을 다섯 폭·밝게와 어둡게·로그인 전과 후로 찍어 재고, `e2e/` 시나리오를 다시 돌린다. 끝에 다음에 할 일 하나를 말한다. 앱을 띄울 수 없으면 `--no-app "이유"`, 바뀐 것과 상관없이 모두 보려면 `--all` |
| `pnpm dev-cycle try [이름이나 파일]` | `e2e/` 사용 시나리오만 돌린다. 실패한 것은 한 번 더 돌려 흔들리는 것을 가른다. `--failed`는 지난번에 실패한 것만 돌린다 |
| `pnpm dev-cycle test [-- 명령]` | 테스트 DB(`<개발 DB>_test`)를 만들고 마이그레이션을 맞춘 뒤 테스트를 돌린다. `TEST_DATABASE_URL`을 넣어 준다 |
| `pnpm dev-cycle close "<사용자 말>"`, `drop` | 사용자가 실제로 한 확인 말로 일을 닫고 `tasks/archive/`에 기록을 남긴다. 나중에 확인받으면 `--pending`, 남긴 것은 `--note`. `drop`은 기록 없이 놓는다(사용자가 직접 고친 것, 그만두는 일) |
| `pnpm dev-cycle plan`, `next [Task]` | 진행 계획(`tasks/plan.md`) 보기, 다음 Task 열기. 이름을 주면 순서와 상관없이 그 Task를 연다(멈춘 것도) |
| `pnpm dev-cycle hold <Task> "<물을 것>"`, `confirm <Task나 기록…> "<사용자 말>"` | 사용자의 답이 필요한 Task 표시하기, 나중에 받은 확인을 Task나 기록에 남기기 |
| `pnpm dev-cycle loop [--max 5] [--agent claude\|codex\|agy\|grok]` | Task마다 새 세션을 띄워 이어서 끝낸다. 통과한 `check`, 커밋, Task 상태로 끝났는지 보고, 두 번 이어 진전이 없으면 멈춘다 |
| `pnpm dev-cycle verdict <눈> < 결과.json` | 훅이 받지 못한 리뷰·시험·디자인 판정을 남긴다. 기록에 명령으로 남겼다고 적힌다 |
| `pnpm dev-cycle secrets` | 커밋 전에 스테이징한 변경에서 로컬 `.env*`의 비밀값과 흔한 키 꼴을 찾는다. 값은 출력하지 않는다. 있으면 exit 1, 돌리지 못하면 exit 2 |
| `pnpm dev-cycle guard --staged`, `guard --since <커밋>` | 비밀값이 든 커밋, 에이전트가 고치고 확인하지 않은 코드의 커밋·릴리스를 막는다. `--staged`는 git pre-commit 훅이, `--since`는 릴리스 스크립트가 부른다 |
| `pnpm agents:sync`, `pnpm agents:check` | `.claude/agents`에서 `.codex/agents`(Codex)·`.agents/agents`(Antigravity) 생성, 차이 검사 |
| `pnpm skills:setup` | `skills.manifest.json`과 `.dev-cycle.json`의 선택대로 빠진 스킬·플러그인·OMX 설정과 agent-browser CLI를 설치 (`--with-global`이면 나머지 전역 도구도). `--brain`(여럿이면 쉼표로 잇고 첫 값이 주 두뇌)·`--simplicity`·`--ui-skill`을 주면 기록하고 고르지 않은 설치본을 정리하며, `--matt`·`--optional`로 추가 스킬과 묶음을 설치하고 `--drop`으로 지운다(구성 바꾸기 절차는 `prokit-skills-manage`). 스킬을 지우면 그 스킬이 켠 훅(impeccable `hooks on` 등)도 `.claude/settings.local.json`과 `.codex/hooks.json`에서 뺀다. `.codex/hooks.json`에는 dev-cycle 훅을 병합한다(OMX 등 다른 항목은 그대로 둔다) |
| `pnpm skills:check` | 설치하지 않고 상태만 확인. 프로젝트 scope 항목이 빠졌거나 고르지 않은 두뇌·과설계 방지 스킬이 남아 있으면 exit 1. 선택 묶음과 추가 스킬은 상태만 보여 준다 |
| `pnpm skills:update` | 설치한 외부 스킬을 GitHub 원본과 파일 단위로 비교해 바뀐 스킬과 빠진 스킬만 다시 설치한다. `--check`는 확인만 하고, 스크립트나 설정 파일이 바뀐 스킬은 그 파일을 보여 준다(설치 전에 원격 내용을 읽는다). `pnpm skills:update <이름>...`은 그 스킬만 설치한다. 스크립트가 바뀐 스킬은 `--check`로 검토한 뒤 이름을 지정해야 설치되고, 그사이 원격이 바뀌면 설치하지 않는다. 진행 중인 일이 없을 때 `pnpm dev-cycle status`가 `--if-due`로 하루 한 번 확인하고, 새 버전이 있으면 업데이트할지 묻는다(`prokit-skills-update`). |
| `pnpm skills:setup --optional <묶음>` | 선택 스킬 묶음({{v:optional.namesCode}})을 설치. 여러 개는 쉼표로 잇는다(`ops,motion`) |
| `pnpm export:html [--base /<하위 경로>]` | 화면을 정적 HTML로 내보내 `html/`에 둔다(git 무시). 프로젝트 파일은 바꾸지 않고 임시 복사본에서 `/api`·`/dashboard`를 빼고 빌드한다. 서버 전용 `.env` 값이 결과물에 들어가면 exit 2. 보기: `pnpm dlx serve html`. GitHub Pages처럼 하위 경로에 올릴 때 `--base` |
| `pnpm vercel:deploy develop`, `production` | Vercel 배포. `--check`는 준비 상태와 새 마이그레이션만 본다 |
| `pnpm release [--title "<영어 제목>"] [--minor]`, `pnpm release --publish <노트>` | production 배포 전 릴리스. 다음 버전과 `release/` 노트를 만들고, `--publish`가 version 커밋, 태그, push, GitHub Release를 만든다. 지난 태그 뒤에 바뀐 코드가 `pnpm dev-cycle check --all`을 통과하지 않았으면 둘 다 멈춘다 |
