# 프로킷 Next.js + Supabase 개발 템플릿

<!-- b:tpl-readme-license -->
> **사용 조건**: 프로킷 자체 코드·스킬·문서는 [MIT License](../../LICENSE)로 제공한다. 상업적 이용, 유료 고객 개발, 수정·재판매와 비공개 제품 개발을 허용하며, 재배포할 때 저작권 표시와 허가문을 함께 유지해야 한다. 원본 출처에서 별도로 설치되는 외부 스킬에는 [원래 조건](../../THIRD_PARTY_NOTICES.md)이 적용된다. 설치기는 생성 프로젝트에 `licenses/PROKIT-LICENSE.txt`와 적용 경로 안내를 전달하며, Better-T-Stack 자체 LICENSE는 덮어쓰지 않는다.
<!-- /b -->

Better-T-Stack으로 만든 Next.js 풀스택 프로젝트(oRPC, Drizzle, Better Auth, Postgres: 개발은 로컬 Supabase 스택, 운영은 Supabase)에 AI 에이전트 개발 환경을 한 번에 설치한다. [prokit-next-neon](../prokit-next-neon/README.md)과 같은 구성이고 DB 계층만 Supabase에 맞췄다. 설계 근거는 [스펙](../../docs/superpowers/specs/2026-09-27-bts-next-supabase-and-project-skills-design.md), 검증 결과와 한계는 [VERIFICATION.md](VERIFICATION.md)에 있다.

Supabase는 Postgres 호스트로만 쓴다. 인증은 Better-T-Stack이 생성하는 Better Auth, 데이터 접근은 oRPC + Drizzle이고, Supabase Auth·supabase-js·Data API는 쓰지 않는다. Supabase가 `public` 스키마를 Data API로 노출하므로 모든 `public` 테이블에 정책 없는 RLS를 켜서 막는다(`AGENTS.md`의 "서버와 DB", `docs/adr/0001-prokit-next-supabase-stack.md`).

## 설치되는 것
| 구성 | 위치 | 역할 |
|---|---|---|
| 공식 스킬 <!-- v:skills.official.supabase -->24<!-- /v -->개 | `.agents/skills/`, `.claude/skills/`(링크), `skills-lock.json` | Next.js, React, Supabase(`supabase`, `supabase-postgres-best-practices`), Better Auth, shadcn, ChatGPT 요금제 이미지(`gpt-image`), 디자인 카탈로그(`use-design-md`), turborepo, domain-modeling, Vercel 배포(`deploy-to-vercel`, `vercel-cli-with-tokens`, `access-protected-vercel-deployment`) |
| 프로세스 스킬 (늘 설치) | `.claude/settings.json`의 skill-creator 플러그인, `.agents/skills/`(mattpocock domain-modeling·grilling·grill-with-docs, Codex용 skill-creator) | 용어·설계 질문과 기록, 스킬 만들기. mattpocock 추가 스킬(tdd, research 등)은 `--matt <스킬>`로 골라 설치한다 |
| 두뇌 (선택) | 고른 것만. Claude 플러그인(`.claude/settings.json`), Codex 스킬(`.agents/skills/`), OMX(`.codex/`), OpenSpec·Spec Kit이 만든 스킬과 도구 파일 | 기획과 계획, 막혔을 때의 방법을 이끈다. 기본은 없음(기본 AI). `--brain <이름>`으로 고른다. 하나를 권하고, 여럿이면 쉼표로 잇는다(첫 값이 주 두뇌): superpowers, agent-skills(addyosmani), pstack, gstack, oh-my(OMC·OMX), mattpocock(필수 3개 + `--matt` 추가 스킬), openspec(전역 CLI와 `openspec init`), spec-kit(`specify init`, 설치에 uv), compound-engineering. 고르는 기준은 `.agents/skills/prokit-dev-cycle/references/brains.md` |
| 과설계 방지 스킬 (선택) | 고른 것만. ponytail은 Claude 플러그인과 Codex 스킬 6개(ponytail·ponytail-review·ponytail-audit·ponytail-debt·ponytail-help·ponytail-gain), caveman·karpathy는 `.agents/skills/` | 기본은 없음(`AGENTS.md`의 규칙). `--simplicity <이름>`으로 하나만 고른다: ponytail(추천), caveman, karpathy. ponytail을 고르고 `--with-global`이면 지원할 때만 Codex 네이티브 플러그인도 설치한다 |
| UI 스킬 (선택) | 고른 것만. impeccable·hallmark는 `.agents/skills/`. `none`이면 Anthropic `frontend-design`을 `.agents/skills/`에 설치 | 기본은 `impeccable`(`.dev-cycle.json`에 기록이 없을 때). `--ui-skill <이름>[,<이름>]`(또는 `none`)으로 고른다: impeccable(추천), hallmark. 여럿이면 첫 값이 주 UI 스킬이다. `none`(기본 AI)이면 외부 UI 스킬 없이 `frontend-design`과 게슈탈트 지침(`prokit-ui`의 `references/gestalt.md`), 디자인 카탈로그로 디자인한다. 스킬마다 단계별 할 일은 `prokit-ui`의 `references/<이름>-map.md`(기본 AI는 `none-map.md`)에 있다 |
| 스킬 설치 목록과 스크립트 | `skills.manifest.json`, `scripts/skills-setup.mjs` | 위 스킬 전체를 프로젝트에 설치·확인·업데이트. 팀원도 `pnpm skills:setup`으로 같은 상태를 만든다 |
| 선택 스킬 (기본 설치 안 함) | `skills.manifest.json`의 `optional` | 필요할 때 `pnpm skills:setup --optional <묶음>`으로 설치한다. `ops`(운영): <!-- v:optional.ops.skillsCode.supabase -->`vercel-optimize`<!-- /v -->. `motion`(화면 전환): <!-- v:optional.motion.skillsCode -->`vercel-react-view-transitions`<!-- /v -->. `mobile`(React Native·Expo 앱을 따로 만들 때): <!-- v:optional.mobile.skillsCode -->`vercel-react-native-skills`<!-- /v -->. `i-have-adhd`(짧은 행동 중심 응답, `/i-have-adhd`로 켠다): `i-have-adhd`. `taste`(화면 디자인 보조, 사용자가 고른 화면에만 쓴다): <!-- v:optional.taste.skillsCode -->`design-taste-frontend`<!-- /v -->. 그 밖의 화면 디자인 보조: `landing`, `tastemaker`, `web-design-engineer`, `awwwards`, `animation`, `visual-critique`, `ui-design`(묶음마다 `prokit-ui`의 `references/addon-<묶음>.md`, 추천 조합은 `references/brains.md`) |
| 프로젝트 스킬 <!-- v:prokit.skills.count -->9<!-- /v -->개 | `.agents/skills/prokit-*` | 큰 일을 이끄는 법(dev-cycle: 기획, 계획, Task 루프, 막혔을 때, 청소, 마무리), web, api, db, ui, deploy, 완성팩 활용, 외부 스킬 업데이트, 스킬 구성 바꾸기. 작은 일은 `AGENTS.md`만으로 하고 스킬을 열지 않는다 |
| 에이전트 <!-- v:prokit.agents.count -->4<!-- /v -->개 | `.claude/agents/`(정본), `.codex/agents/`·`.agents/agents/`(생성물) | 앱 코드를 쓰지 않는 눈이다. 바뀐 코드를 읽는 reviewer, 사용 시나리오를 `e2e/`에 쓰고 돌려 보는 tester, 찍은 화면을 보는 designer, 기존 프로젝트를 읽고 분석하는 analyzer |
| dev-cycle | `scripts/dev-cycle.mjs`, `scripts/dev-cycle/`, `.dev-cycle.json`, `e2e/rig.mjs`, `tasks/` | 바뀐 코드를 명령 하나로 확인하고(`check`) 누구의 눈이 필요한지와 다음에 할 일 하나를 말한다. 끝난 일의 기록(`close`), 진행 계획의 Task를 하나씩 끝내는 루프(`next`, `loop`) |
| dev-cycle 훅 | `.claude/settings.json`(Claude Code), `.codex/hooks.json`(Codex. 기기마다 `pnpm skills:setup`이 더한다), `.agents/hooks.json`(Antigravity), git pre-commit 훅 | 세션을 열 때 진행 중인 일을 알리고, 사용자의 말과 에이전트의 판정을 `.prokit/`에 남기고, 이름·포트로 골라 프로세스를 끄거나 `sleep`으로 오래 기다리는 셸 명령을 막고, 바뀐 코드를 확인하지 않은 채 끝내려 하면 한 번 되돌린다. pre-commit은 비밀값이 든 커밋과, 마지막으로 확인한 것과 다른 코드의 커밋을 막는다. 훅이 도는지 확인하지 못한 도구(Grok Build)는 `pnpm dev-cycle check`를 직접 부르고 판정은 `pnpm dev-cycle verdict`로 남긴다 |
| 화면만 프로젝트 | `scripts/export-html.mjs`, `scripts/load-keys.mjs`, `.claude/settings.json`의 SessionStart 훅 | DB 없이 만든 화면을 정적 HTML로 내보내기(`pnpm export:html`), 프로젝트나 작업 폴더 `.env`의 `OPENAI_API_KEY`를 Claude Code 세션 셸 환경에 불러오기, 배포 토큰(`GH_TOKEN`·`VERCEL_TOKEN`)은 배포 명령에만 넣기(`node scripts/load-keys.mjs -- <명령>`) |
| Vercel 배포와 릴리스 | `scripts/vercel-deploy.mjs`, `scripts/release.mjs`, `.vercelignore` | develop·production 배포 전 검사와 배포, production 배포 전 릴리스(버전 태그, `release/` 노트, GitHub Release), 로컬 `.env` 업로드 차단 |
| 문서 골격 | `AGENTS.md`, `CLAUDE.md`, `GLOSSARY.md`, `docs/adr/`, `docs/domain/project.md` | 일하는 순서와 공통 규칙(`CLAUDE.md`는 `@AGENTS.md`로 읽음), 용어, 결정, 개관 |

## 준비물
- Node <!-- v:node.min -->22.20<!-- /v --> 이상(<!-- v:node.recommended -->24<!-- /v --> 권장), pnpm, git. <!-- v:node.min -->22.20<!-- /v -->은 skills CLI가 요구하는 하한이라 설치기는 그보다 낮으면 멈추고, <!-- v:node.recommended -->24<!-- /v --> 미만이면 권장 경고만 낸다. Node 20은 <!-- v:node.eol -->2026-04-30<!-- /v -->에 지원이 끝났다. Vercel 프로젝트의 Node.js는 <!-- v:vercel.node -->24.x<!-- /v -->로 둔다(Vercel은 <!-- v:vercel.node20Stop -->2026-10-01<!-- /v -->부터 Node 20으로 새 배포를 만들지 않는다).
- Supabase CLI <!-- v:supabaseCli.min -->2.117<!-- /v --> 이상(`brew install supabase/tap/supabase`, 설치 없이 `pnpm dlx supabase@latest <명령>`도 된다)과 컨테이너 엔진(Docker 또는 Podman). Podman이면 macOS에서 `podman machine init`, `podman machine start`를 먼저 하고, Supabase CLI를 쓰는 셸마다 `export DOCKER_HOST="unix://$(podman machine inspect --format '{{.ConnectionInfo.PodmanSocket.Path}}')"`를 한다. Windows는 아래 [Windows](#windows) 절을 따른다.
- 원격 Supabase 프로젝트 두 개(스테이징, 운영): 병합 전 검증과 운영 DB. 로컬 개발만 할 때는 없어도 된다.
- Vercel CLI(<!-- v:cli.vercel.installCode -->`npm install -g vercel`<!-- /v -->)와 Vercel 계정: develop·production 배포([Vercel 배포](#vercel-배포)). 배포하지 않으면 없어도 된다.
- 화면 확인: `pnpm dev-cycle check`가 Playwright로 화면을 찍고 시나리오를 돌린다. 설치기가 `@playwright/test`를 더하고, 브라우저는 agent-browser가 받은 Chrome이나 기기의 Chrome을 쓴다. 설치기가 <!-- v:policy.agentBrowser.da -->agent-browser CLI가 없거나 npm 최신판보다 낮으면 전역에 최신판을 설치한다<!-- /v -->(`npm install -g agent-browser@latest && agent-browser install`. Homebrew로 설치했으면 `brew upgrade agent-browser`). agent-browser는 개발 서버 안을 들여다볼 때(`next-dev-loop`)와 디자인 카탈로그의 파일을 받을 때도 쓴다. 태그 없이 설치하면 Node 24 미만 npm이 0.27.0을 고르므로 `@latest`를 붙인다. npm 레지스트리에 닿지 않으면 next-dev-loop 하한 0.31.1로 검사한다.
- 설치기가 프로젝트 scope에 자동으로 넣는 것: 공식 스킬, mattpocock `domain-modeling`·`grilling`·`grill-with-docs`, skill-creator(Claude 플러그인과 Codex 스킬)다. 두뇌(superpowers, agent-skills(addyosmani), pstack, gstack, OMC·OMX, mattpocock, OpenSpec, Spec Kit, Compound Engineering. 여럿을 고르면 첫 두뇌가 주 두뇌)와 과설계 방지 스킬(ponytail, caveman, karpathy)은 고른 것만 설치하고 기본은 없음(기본 AI)이다. UI 스킬(impeccable, hallmark)도 고른 것만 설치하고 기본은 `impeccable`이다. `none`이면 Anthropic `frontend-design`을 설치한다. hallmark의 화면을 찍는 검사에는 Chrome과 `puppeteer-core`가 필요하다. `puppeteer-core`는 전역(`npm install -g puppeteer-core`)에 두거나, 프로젝트 밖 폴더에 받아 두고 셸에 `HALLMARK_PUPPETEER=<폴더>`를 준다. 설치기는 알리기만 하고 설치하지 않는다. 목록 정본은 `files/skills.manifest.json`, 고르는 기준과 단계마다 쓰는 스킬은 `.agents/skills/prokit-dev-cycle/references/brains.md`에 있다. ponytail을 고르고 `--with-global`일 때만 Ponytail 원본 GitHub marketplace와 Codex 네이티브 플러그인 설치를 시도한다. CLI가 없거나 이 명령을 지원하지 않으면 프로젝트 스킬로 계속하고, 실제 설치 명령이 실패하면 exit 2로 멈춘다. 기본 설치와 `pnpm skills:check`에서는 네이티브 플러그인이 없어도 선택 상태로 표시한다.
- ponytail을 고르면 Claude 플러그인이 훅으로 세션과 하위 에이전트에 과설계를 막는 규칙을 넣는다. `stop ponytail`로 끄고, 같은 저장소에서 연 세션에는 함께 적용된다. 고르지 않았는데 전역에 켜져 있으면 설치기가 `.claude/settings.local.json`의 `enabledPlugins`에 `"ponytail@ponytail": false`를 넣어 이 프로젝트에서만 끈다(다른 고르지 않은 두뇌 플러그인과 UI 스킬(impeccable, hallmark)과 같은 일을 하는 `frontend-design` 플러그인도 같다). 고르지 않은 UI 스킬의 개인 사본(`~/.claude/skills`)은 같은 파일의 `skillOverrides`로 끄고, Codex 전역 사본(`~/.agents/skills`, `~/.codex/skills`)은 프로젝트 설정으로 끌 수 없어 `pnpm skills:setup`이 경고만 한다. Codex 네이티브 플러그인의 상태는 `PLUGIN_DATA`에 있고, 훅은 trusted 프로젝트에서 `/hooks`로 허용한 뒤 새 세션부터 확인한다. 신뢰와 훅 허용은 별개다. 시작 훅의 대략적 코드 지도는 재사용 후보를 찾는 참고 자료다. 실제 코드·호출자·테스트·설정·내보내기는 직접 확인한다.
- `ponytail-review`·`ponytail-audit`·`ponytail-debt`·`ponytail-help`·`ponytail-gain`은 요청할 때만 읽는다. 작업마다 하는 검사가 아니다. 한계가 있는 지름길은 `shortcut:` 주석으로 남긴다.
- 전역에만 설치되는 도구: agent-browser CLI, Vercel CLI, Supabase CLI. 기본 실행에서도 <!-- v:policy.agentBrowser.da -->agent-browser CLI가 없거나 npm 최신판보다 낮으면 전역에 최신판을 설치한다<!-- /v -->(실패하면 경고만 하고 계속한다). 나머지는 기본 실행이 없는 것과 설치 명령만 알려 주고, `--with-global`을 주면 없는 것만 전역 설치한다. 두뇌 gstack(upstream이 전역 설치만 지원한다. Claude·Codex 모두), OMX CLI(`oh-my-codex`), OpenSpec CLI(`@fission-ai/openspec`)는 그 두뇌를 `--brain`으로 고를 때 전역에 설치한다(gstack은 bun이 필요하고 `./setup`이 `~/.claude/settings.json`에 전역 훅을 등록한다. Supabase CLI는 Homebrew가 필요하다). Spec Kit은 전역 설치 없이 `uvx`로 프로젝트에 설치하므로 uv가 있어야 한다. 모두 없어도 dev-cycle은 기본 AI로 진행된다.

### Windows
<!-- b:tpl-readme-windows-intro tail=" Windows에서 바로 Supabase와 Podman을 함께 쓰면 실패한다는 보고도 있다." -->
WSL2의 Ubuntu 안에서 설치하고 개발한다. 설치기와 스킬이 bash, 심볼릭 링크, Linux·macOS 명령을 쓰기 때문에 PowerShell, 명령 프롬프트, Git Bash에서 실행하면 설치기가 WSL2를 안내하고 멈춘다. Windows에서 바로 Supabase와 Podman을 함께 쓰면 실패한다는 보고도 있다.
<!-- /b -->
1. PowerShell에서 `wsl --install`을 실행하고(기본 배포판은 Ubuntu 최신 LTS) 재부팅한 뒤 Ubuntu 사용자를 만든다. 아래 명령과 이후 명령은 모두 Ubuntu 셸에서 실행한다.
2. Node(nvm 같은 사용자 설치. `npm install -g`에 sudo가 필요 없다), pnpm, git, Claude Code·Codex를 WSL 안에 설치한다. 이 저장소와 새 프로젝트는 WSL 홈(`~/`)에 둔다. `/mnt/c` 아래는 파일 접근이 느리고 개발 서버가 파일 변경을 늦게 알아챈다.
3. Supabase CLI: Homebrew가 없으면 [최신 릴리스](https://github.com/supabase/cli/releases/latest)의 `supabase_<버전>_linux_amd64.deb`를 받아 `sudo apt install ./supabase_<버전>_linux_amd64.deb`로 설치하거나, 설치 없이 `pnpm dlx supabase@latest <명령>`을 쓴다. 설치기의 `--with-global`은 Supabase CLI를 Homebrew로만 설치하므로, Homebrew가 없으면 `.deb`로 먼저 설치한 뒤 `--with-global`을 쓴다. 그러지 않으면 Supabase CLI 설치 실패로 exit 2가 된다.
4. 로컬 DB용 컨테이너 엔진을 하나 고른다.
   - Podman(무료, 5 이상): `sudo apt install podman` 뒤 `systemctl --user enable --now podman.socket`을 실행하고, Supabase CLI를 쓰는 셸마다 `export DOCKER_HOST="unix://$XDG_RUNTIME_DIR/podman/podman.sock"`를 한다. Linux에서는 `podman machine`이 필요 없다. `systemctl --user`가 실패하면 WSL의 systemd가 꺼져 있는 것이다. `/etc/wsl.conf`에 `[boot]`와 `systemd=true` 두 줄을 넣고 PowerShell에서 `wsl --shutdown`을 실행한 뒤 Ubuntu를 다시 연다. Ubuntu 24.04의 Podman 4.9에서는 `supabase start`는 되지만 `supabase stop`이 `failed to list containers`로 실패한다. `podman --version`이 5 미만이면 Ubuntu 26.04 이상이나 Docker Desktop을 쓴다.
   - Docker Desktop: Windows에 WSL 2 백엔드로 설치하고 Settings → Resources → WSL integration에서 Ubuntu를 켠다. `DOCKER_HOST`는 필요 없다. 직원 250명 이상이거나 연 매출 1천만 달러 이상인 조직이 업무에 쓰려면 유료 구독이 필요하다.
5. `pnpm dev-cycle check`의 화면 확인은 agent-browser가 받은 시험용 Chrome으로 한다. 설치기가 agent-browser CLI를 설치한 뒤 처음 한 번 `agent-browser install --with-deps`로 Chrome이 쓰는 시스템 라이브러리를 설치한다(sudo 암호를 묻는다).

## 새 프로젝트 시작
```bash
pnpm create better-t-stack@latest my-app \
  --frontend next --backend self --runtime none \
  --database postgres --orm drizzle --db-setup supabase --manual-db \
  --auth better-auth --payments none --api orpc \
  --addons turborepo biome --examples none \
  --web-deploy none --server-deploy none \
  --package-manager pnpm --git --install
bash <이 저장소>/templates/prokit-next-supabase/install.sh my-app          # 전역 도구까지 설치하려면 --with-global
```
생성기(`@latest`), 공식 스킬, Claude 플러그인은 템플릿에 복사해 두지 않고 설치할 때의 최신판을 받는다.
`--db-setup supabase`는 일반 Postgres 드라이버(`pg`)를 쓴다. 같은 드라이버가 원격 Supabase에도 그대로 붙는다. `--manual-db`는 Better-T-Stack이 생성 도중 `supabase init`, `supabase start`를 실행하지 않게 한다. 아래에서 직접 한다. 이때 생성기는 `apps/web/.env`에 `DATABASE_URL`을 넣지 않으므로(3.47.0에서 확인) 아래 마지막 줄로 로컬 주소를 더한다.

로컬 DB 시작(처음 한 번 `init`):
```bash
cd my-app/packages/db
supabase init
# supabase/config.toml의 project_id = "db"를 프로젝트 이름으로 바꾼다 (한 기기의 여러 프로젝트가 컨테이너 이름으로 겹치지 않게)
supabase start -x gotrue,realtime,storage-api,imgproxy,kong,mailpit,postgrest,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
grep -q '^DATABASE_URL=' ../../apps/web/.env || echo 'DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres' >> ../../apps/web/.env
```
앱은 Postgres만 쓰므로 DB만 띄운다. Studio가 필요하면 `-x` 목록에서 `studio,postgres-meta`를 뺀다. 다른 Supabase 프로젝트가 이미 <!-- v:port.supabaseDb -->54322<!-- /v --> 포트를 쓰면 `config.toml`의 `[db] port`를 바꾸고 `apps/web/.env`의 `DATABASE_URL`도 맞춘다. 중지는 `supabase stop`(데이터 유지)이다.

스테이징·운영 연결: `packages/db`에서 `supabase link --project-ref <스테이징 ref>`로 연결한다. `supabase/.temp/project-ref`에 기록되고 `supabase/.gitignore`가 무시한다. 원격 DB 비밀번호가 든 연결 문자열은 파일에 적지 않는다. 병합 전 적용 때 셸 환경변수 `STAGING_DATABASE_URL`(대시보드 Connect의 session pooler, 5432)로 넘긴다(`prokit-db`의 migration-flow). 배포한 앱의 `DATABASE_URL`은 transaction pooler(<!-- v:port.supabasePooler -->6543<!-- /v -->) 주소다.

<!-- b:tpl-readme-screen-only -->
화면만 만들 때("화면만", "DB는 쓰지 않아")는 neon 템플릿으로 만들고, 로컬 DB 시작과 아래 1번(첫 마이그레이션)을 건너뛴다. 절차는 루트 [AGENTS.md](../../AGENTS.md)의 "화면만 만들기", 화면 규칙과 HTML 내보내기·배포·실제 서비스로 바꾸기는 `prokit-ui`의 `references/screen-only.md`에 있다.
<!-- /b -->

설치한 뒤:
1. 로컬 DB를 띄우고 `pnpm --filter @my-app/db db:generate`로 첫 마이그레이션(인증 테이블)을 만든다. 이어서 인증 테이블의 RLS를 켜는 커스텀 마이그레이션을 만든다: `pnpm --filter @my-app/db exec drizzle-kit generate --custom --name=enable_rls_auth`로 빈 파일을 만들고 `prokit-db` 스킬의 RLS 규칙 절에 있는 `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` 네 줄을 넣는다. `pnpm --filter @my-app/db db:migrate`로 적용하고 `supabase db advisors --local --type security`가 `No issues found`인지 확인한다. Better-T-Stack이 만든 프로젝트 `README.md`의 `pnpm run db:push` 단계는 따르지 않는다. 스키마 변경은 마이그레이션으로만 한다(`AGENTS.md`의 "서버와 DB").
2. `pnpm check`로 Better-T-Stack이 만든 코드의 포맷과 정렬(import, Tailwind 클래스)을 한 번 정리하고 `pnpm exec biome check .`가 exit 0인지 확인한다. 다시 생성되는 파일(마이그레이션, `schema/auth.ts`, varlock의 `src/env.ts`)과 `pnpm export:html`이 만든 `html/`은 설치기가 `biome.json` 검사 대상에서 뺐다. 마크다운 파일(`**/*.md`)도 뺐다. Biome 2.6의 마크다운 포맷이 `tasks/plan.md`와 `AGENTS.md`의 표를 매번 바꿔 lint가 실패해서다. shadcn의 `label.tsx`·`input-group.tsx`는 upstream 코드라 두 파일에서만 a11y 규칙 3개를 껐다. 설치된 turbo가 2.11.5 이상이면 설치기가 `turbo.json`에 `"agentGuidance": false`를 넣는다. turbo가 AI 에이전트를 감지하면 루트 `AGENTS.md`에 규칙 블록을 쓰고 커밋해 두라고 지시하기 때문이다. 2.11.4 이하는 이 키를 거부하므로 넣지 않는다(나중에 turbo를 올리면 `prokit-skills-update`의 turbo 절). 설치기는 `turbo.json`의 `globalPassThroughEnv`에 프록시 변수(`HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`와 소문자판 세 개)도 넣는다. turbo의 엄격 환경 변수 모드가 이 변수를 작업에 넘기지 않아, 프록시 뒤(회사망, Codex 샌드박스)에서 빌드의 `next/font/google` 받기가 실패해서다. 이미 `globalPassThroughEnv`가 있으면 고치지 않고 빠진 변수를 직접 더하라고 알린다. 빌드 출력에서는 `.next/dev/**`를 뺀다. 들어 있으면 빌드마다 개발 서버 파일이 캐시에 쌓이고, 캐시를 되살릴 때 돌고 있는 개발 서버를 덮는다. 이어서 설치 결과, 포맷 정리, `packages/db/supabase/`(`config.toml`, `.gitignore`), 첫 마이그레이션을 기본 브랜치(`main` 또는 `master`)에 커밋한다. 커밋하지 않고 첫 일을 시작하면 설치한 파일이 첫 일의 변경에 섞여 확인과 리뷰가 그만큼 커진다.
3. 새 에이전트 세션을 연다. 스킬과 에이전트는 새 세션부터 보인다. Claude Code는 프로젝트를 신뢰해야 `.claude/settings.json`의 project 플러그인(skill-creator와 고른 두뇌·과설계 방지 스킬의 플러그인)을 켠다. Codex는 프로젝트를 신뢰(trusted)해야 `.codex/agents`와 네이티브 플러그인을 불러온다. 네이티브 플러그인을 설치했다면 trusted가 된 뒤 `/hooks`에서 훅을 허용하고 새 세션을 연다. 신뢰만으로 훅이 켜지는 것은 아니다. 스킬은 신뢰하지 않아도 보인다. Antigravity는 `AGENTS.md`, `.agents/skills`, `.agents/agents`(`pnpm agents:sync`가 `.claude/agents`에서 만든다)를 그대로 읽는다. Grok Build는 `AGENTS.md`·`CLAUDE.md`, `.agents/skills`, `.claude/agents`를 읽지만 폴더를 신뢰해야 규칙과 스킬을 불러온다(첫 실행 질문에 동의하거나 `grok --trust`). 두 도구는 Codex처럼 스킬의 `SKILL.md`를 읽어 적용한다. 프로킷의 dev-cycle 훅은 Claude Code는 `.claude/settings.json`, Codex는 `.codex/hooks.json`(`pnpm skills:setup`이 병합하고 `/hooks`에서 신뢰해야 돈다), Antigravity는 `.agents/hooks.json`(폴더를 신뢰해야 돈다)이 맡는다. Antigravity는 Claude 플러그인 훅·OMC·OMX·gstack·impeccable 편집 훅을 쓰지 않는다. Grok Build는 Claude 호환이 기본으로 켜져 있어 사용자 전역의 Claude 플러그인·훅, `~/.claude/CLAUDE.md`, `~/.claude/skills`도 불러오고, 신뢰한 폴더에서는 프로젝트 `.claude/settings.json`·`settings.local.json`의 훅도 읽는다(그 훅이 실제로 도는지는 확인하지 않았다).
4. 무엇을 만들지부터 정하려면 "기획부터 해줘"라고 한다. 고른 두뇌(없으면 `grilling`과 프로킷의 틀)가 물어 가며 `docs/prd.md`를 쓰고, 설계를 거쳐 `tasks/plan.md`에 Task로 나눈다(`prokit-dev-cycle`의 `references/plan.md`). PRD가 이미 있으면 빈 곳만 묻는다. 그 뒤로는 "다음 Task 해줘"나 "끝까지 해줘"로 하나씩 끝낸다.
5. 작은 일은 바로 "…을 만들어줘", "…을 고쳐줘"라고 한다. 에이전트가 고치고 `pnpm dev-cycle check`를 통과시키고, 필요한 만큼만 다른 에이전트의 눈을 빌린 뒤 개발 서버를 띄운 채 해 볼 순서와 남은 문제를 보고한다. 사용자가 확인하면 `close`로 기록을 남기고, 커밋·push·배포는 요청할 때만 한다. 커밋 전에는 `pnpm dev-cycle secrets`로 비밀값을 본다. 설치기가 건 git pre-commit 훅(`pnpm dev-cycle guard --staged`)은 마지막으로 통과한 확인과 내용이 다른 코드의 커밋을 막는다. 훅을 건너뛰는 `git commit --no-verify`는 사용자가 허락할 때만 쓴다.
6. 첫 화면이나 리디자인을 요청하면 `prokit-ui`가 디자인 카탈로그(getdesign.kr, awesome-design-md, Refero Styles)에서 서비스에 맞는 스타일 1~3위와 "직접 정하기"를 추천한다. Refero 원문은 페이지 버튼으로 만들어지므로 agent-browser로 받는다. 고른 원문은 `DESIGN.md`로 저장하고(Refero는 토큰 앞머리를 붙여) Google 명세 CLI로 검사한다(`pnpm dlx @google/design.md lint DESIGN.md`, 설치 없이 실행). 구현 전에 서체 파일을 받아 자체 호스팅하고(`apps/web/src/fonts/` 또는 `next/font/google`), 사진·일러스트가 필요한 화면은 이미지를 그릴 수 있으면 시안과 조각 이미지로 만든다. 그리는 길은 Codex 자체 이미지 도구, `OPENAI_API_KEY`(impeccable을 골랐을 때 `generate-image`. 비용은 사용자의 OpenAI API 계정), ChatGPT로 로그인한 Codex CLI(`gpt-image` 스킬) 순서이고, 모두 없으면 이미지 없이도 서는 구성으로 만든다. 키는 프로젝트나 작업 폴더(프로젝트의 상위 폴더)의 `.env`에 두면 Claude Code 세션을 열 때 훅(`scripts/load-keys.mjs`)이 셸 환경에 불러온다. 연 뒤에 넣었으면 세션을 다시 연다. 키는 커밋하는 파일에 적지 않는다. 리디자인은 지금 화면을 찍고 진단한 결과를 브리프의 "버릴 것"으로 삼는다. 화면을 만들기 전에 사이트맵(`docs/briefs/site-map.md`)에 링크와 버튼이 이어지는 곳을 모두 적고, 404나 "준비 중" 없이 모든 링크와 버튼이 동작하게 만든다. 제품 이름이나 첫 화면 헤드라인을 새로 정할 때는 비슷한 서비스를 조사해 후보 3\~4개를 내고 사용자가 고른다. 디자인 설정이 붙은 제작 프롬프트는 선택값을 `docs/preset-design.json`과 `DESIGN.md`에 기록하고 실제 브라우저와 내보낸 HTML에서 대조한다. 실전 서비스에는 고른 서체·색상을 고정하며 프로킷 제작용 선택 팔레트·미리보기 수신기를 넣지 않는다. 흐름과 측정 결과는 루트 README의 [UI/UX 디자인](../../handbook/design/ui-flow.md)에 있다.

<!-- b:tpl-readme-clone tail=" 로컬 DB는 `packages/db`에서 `supabase start ...` 뒤 `db:migrate`로 만든다." -->
팀원이 이 프로젝트를 클론했을 때: `pnpm install` 뒤 `pnpm skills:setup`을 한 번 실행한다(스킬 파일은 커밋되어 있으므로 빠진 것만 받는다. `.dev-cycle.json`에 기록된 두뇌·과설계 방지 스킬과 Claude 플러그인을 받고, 두뇌가 oh-my면 OMX 기기별 설정을 만들고, 이 기기 전역에 켜진 고르지 않은 플러그인과 개인 스킬을 `.claude/settings.local.json`으로 끄고, Codex 훅(`.codex/hooks.json`)을 병합하고, agent-browser CLI가 없거나 npm 최신판보다 낮으면 전역에 최신판을 설치한다). 전역 도구까지 맞추려면 `pnpm skills:setup --with-global`. 상태만 보려면 `pnpm skills:check`(`omx`가 없는 기기는 OMX를 누락으로 세지 않는다). 로컬 DB는 `packages/db`에서 `supabase start ...` 뒤 `db:migrate`로 만든다.
<!-- /b -->

<!-- b:tpl-readme-update-existing -->
이미 설치한 프로젝트는 `install.sh <프로젝트> --upgrade`로 새 판으로 올린다. 먼저 `--upgrade --diff`로 바꿀 파일, 지울 파일, 프로젝트가 고쳤던 파일을 본다. 하네스 파일은 새 판으로 통째로 바꾸고, 프로젝트가 채우는 파일(`GLOSSARY.md`, `docs/domain/project.md`, `docs/adr/`, `e2e/rig.mjs`)과 `AGENTS.md`의 프로킷 블록 밖은 건드리지 않는다. 커밋하지 않은 변경이나 진행 중인 일이 있으면 멈추고, 커밋은 하지 않는다. 절차는 루트 [AGENTS.md](../../AGENTS.md#기존-프로젝트를-새-판으로-올리기), 판마다 달라진 점은 [기존 프로젝트에 갱신 반영](../../handbook/templates/update-existing.md)에 있다.
<!-- /b -->

## Vercel 배포
<!-- b:tpl-readme-vercel-intro -->
로컬 Vercel CLI로 develop(Preview 배포 + 고정 주소)과 production을 배포한다. 절차 정본은 `prokit-deploy` 스킬이다. 에이전트에게 "develop에 배포해줘", "운영에 배포해줘"처럼 요청하면 이 스킬을 따른다. Vercel 연결과 운영 DB 적용은 사용자가 요청할 때만 한다. 배포는 사용자가 요청할 때만 한다.
<!-- /b -->

| 대상 | Vercel 환경 | DB | 명령 |
|---|---|---|---|
| develop | Preview + 고정 주소(alias) | 스테이징 프로젝트 | `pnpm vercel:deploy develop` |
| production | Production | 운영 프로젝트 | `pnpm release` 뒤 `pnpm vercel:deploy production` (기본 브랜치의 릴리스한 커밋만) |

<!-- b:tpl-readme-vercel-env-rule -->
환경변수 값은 환경마다 한 곳에만 둔다. 파일에 두는 것은 로컬 값뿐이다.
<!-- /b -->

| 환경 | 앱 환경변수 | 마이그레이션할 때 DB 주소 |
|---|---|---|
| 로컬 | `apps/web/.env` | 같은 파일 |
| develop | Vercel Preview 환경변수 | 셸 환경변수 `STAGING_DATABASE_URL`(대시보드 Connect에서 복사) |
| production | Vercel Production 환경변수 | 셸 환경변수 `PROD_DATABASE_URL` |

<!-- b:tpl-readme-vercel-env-files -->
배포 값을 `.env.development`나 `.env.production`에 두지 않는다. 이 파일은 `.vercelignore`에 걸려 배포에 올라가지 않는다. 또 varlock은 이 파일을 `NODE_ENV`로 고르는데 Vercel은 Preview도 `NODE_ENV=production`으로 빌드하므로, 파일로는 develop과 production을 나눌 수 없다. 결국 쓰이지 않는 비밀값 사본이 되고, 에이전트가 읽으면 값이 대화 기록에 남는다. 설치기는 루트와 `packages/*`의 `.env.*`도 git이 무시하게 한다(`.env.schema`는 커밋한다).

처음 한 번(프로젝트 루트에서):
```bash
vercel login                                           # 사용자가 직접
vercel link --yes --project <이름> --scope <팀>        # Vercel 프로젝트가 없으면 만든다
git diff .gitignore                                    # link가 더한 `+.env*` 한 줄만 보이면 다음 줄을 실행한다
git checkout -- .gitignore && rm -f .env.local         # link 전에 루트 .env.local이 없었을 때만 지운다(VERCEL_OIDC_TOKEN)
vercel git disconnect --yes                            # link 출력에 "Connecting GitHub repository"가 있었을 때만(push가 곧 production 배포가 되지 않게)
vercel project update <이름> --root-directory apps/web --framework nextjs --yes
```
<!-- /b -->
<!-- b:tpl-readme-vercel-deploy url="transaction pooler 주소({{v:port.supabasePooler}})" -->
이어서 Preview와 Production에 `DATABASE_URL`(transaction pooler 주소(6543)), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`(develop 고정 주소와 프로덕션 도메인. config 형식)을 넣는다. 값이 출력되지 않게 넣는 명령은 `prokit-deploy`의 `references/setup.md`와 `prokit-db` migration-flow의 "배포 환경" 절에 있다. Vercel은 프로젝트의 첫 배포를 `--prod` 없이도 production으로 만들므로 production부터 배포한다. 스크립트는 production 배포가 없으면 develop을 막는다. production을 되돌린(`vercel rollback`) 뒤에는 새 production 배포가 운영 주소를 가져가지 않으므로 `vercel promote <배포 URL>`로 올린다.

배포할 때마다 `pnpm vercel:deploy <대상> --check`로 준비 상태와 지난 배포 이후 새 마이그레이션을 본다. 새 마이그레이션이 있으면 대상 DB에 먼저 적용하고 배포한다. 스크립트는 커밋하지 않은 변경, 빠진 환경변수, production의 기본 브랜치와 릴리스, Vercel Git 자동 배포를 검사하고 되돌리기 명령을 출력한다. `vercel link --yes`는 새 프로젝트를 만들 때 git 원격이 있으면 묻지 않고 저장소를 연결한다. 연결되면 기본 브랜치 push가 곧 production 배포라 릴리스 검사를 거치지 않으므로 끊는다.

production은 릴리스한 커밋만 배포한다. `pnpm release`가 마지막 `vX.Y.Z` 태그 이후 커밋으로 다음 버전을 정하고(SemVer: 첫 릴리스 `0.1.0`, 기본 patch(`feat:` 포함), 사용자가 큰 묶음으로 정하면 `--minor`로 minor, `!`나 `BREAKING CHANGE:`는 0.x 동안 minor이고 1.0 이상이면 major) `release/<YYYYMMDD-HHmm>-<영어 제목>.md`에 노트를 쓴다. 에이전트가 노트를 검수하고 사용자가 동의하면 `pnpm release --publish <노트>`가 노트와 루트·`apps/web`의 `package.json` version을 `chore(release): vX.Y.Z`로 커밋하고, 태그를 달아 기본 브랜치와 함께 push한 뒤 GitHub Release를 만든다. 지난 태그(첫 릴리스는 프로킷 설치 커밋) 뒤에 바뀐 코드가 `pnpm dev-cycle check --all`을 통과하지 않았으면 노트를 만들지 않고 발행도 멈춘다(`pnpm dev-cycle guard --since`). 배포 스크립트는 HEAD에 태그와 그 GitHub Release가 없으면 production을 배포하지 않는다. GitHub `origin` 원격과 `gh auth login`이 필요하다. 커밋 제목은 Conventional Commits 접두어로 쓴다(노트의 절이 여기서 정해지고, `!`는 깨지는 변경으로 버전을 올린다).
<!-- /b -->

<!-- b:tpl-readme-vercel-notes -->
- `vercel deploy`는 `.gitignore`를 따르지 않고 작업 트리를 그대로 올린다. 설치기가 넣은 `.vercelignore`가 `apps/web/.env`, `.neon`(Neon 연결 정보), `.codex`(로컬 경로가 든 OMX 설정), `supabase/.temp`(Supabase CLI 연결 정보), `*.pem`, `*.local`, `*.local.*`(`settings.local.json` 등)을 뺀다. 지우지 않는다.
- Better Auth는 `BETTER_AUTH_URL`만 신뢰하므로 배포마다 생기는 고유 URL에서는 로그인이 실패한다. develop은 고정 주소로 연다. Preview에는 Vercel 배포 보호가 걸려 있으므로 Vercel에 로그인한 브라우저로 보거나 `vercel curl https://<고정 주소>/…`로 확인한다.
- 전역에 `vercel-deploy-claimable` 스킬이 있으면 이 프로젝트에서 쓰지 않는다. 로그인 없이 `.env`까지 외부 서비스에 올린다. Vercel 플러그인의 `/vercel:deploy`와 두뇌 gstack의 `ship`·`land-and-deploy`도 쓰지 않는다(까닭은 `prokit-deploy`에 있다).
<!-- /b -->

## 옵션
<!-- b:tpl-readme-options cli="Supabase" -->
- `--diff`: 미리 보기. 템플릿과 다른 기존 파일의 차이, 복사할 파일, `package.json`·`.gitignore`·`biome.json`·`turbo.json`·`.claude/settings.json`에 더할 항목을 보여 주고 파일은 쓰지 않는다. 프로젝트가 채워 가는 파일(`GLOSSARY.md`, `docs/domain/project.md`, `e2e/rig.mjs`)은 diff 없이 유지로만 나온다. 스킬·플러그인 설치도 하지 않는다.
- `--upgrade`: 프로킷을 설치한 프로젝트를 새 판으로 올린다. 하네스 파일을 통째로 바꾸고, 없어진 파일을 지우고, 설정과 훅과 명령을 옮긴다. 먼저 `--upgrade --diff`로 본다. 커밋하지 않은 변경이나 진행 중인 일이 있으면 멈추고, 커밋은 하지 않는다.
- `--skip-skills`: 스킬·플러그인·OMX 설치와 agent-browser CLI 자동 설치(`scripts/skills-setup.mjs`)를 건너뛴다. `--brain`·`--simplicity`·`--ui-skill` 값은 `.dev-cycle.json`에 기록만 하고 나중에 `pnpm skills:setup`이 그 값을 설치한다. `--matt`·`--optional`은 기록하지 않으므로 나중에 `pnpm skills:setup`에 다시 준다.
- `--brain <이름>[,<이름>]|none`: 두뇌를 고른다(superpowers, agent-skills, pstack, gstack, oh-my, mattpocock, openspec, spec-kit, compound-engineering). 하나를 권하고, 여럿이면 쉼표로 잇는다(첫 값이 주 두뇌. `.dev-cycle.json`에 배열로 기록한다). 기본은 `none`(기본 AI)이다. mattpocock은 따로 설치하는 것이 없고 `--matt`로 고른 추가 스킬과 함께 쓴다. openspec은 고를 때 OpenSpec CLI를 전역에 설치하고, spec-kit은 설치할 때 uv가 필요하다.
- `--simplicity <이름|none>`: 과설계 방지 스킬을 하나 고른다(ponytail, caveman, karpathy). 기본은 `none`(`AGENTS.md`의 규칙)이다.
- `--ui-skill <이름>[,<이름>]|none`: UI 스킬을 고른다(impeccable, hallmark). 여럿이면 쉼표로 잇는다(첫 값이 주 UI 스킬. `.dev-cycle.json`의 `uiSkill`에 배열로 기록한다). 주지 않거나 기록이 없으면 `impeccable`이고, 고른 것만 설치한다. `none`이면 외부 UI 스킬 없이 기본 AI로 가며 Anthropic `frontend-design`을 설치한다(`prokit-ui`의 `references/none-map.md`와 게슈탈트 지침을 따른다). hallmark는 화면을 찍는 검사에 Chrome과 `puppeteer-core`(전역, 또는 프로젝트 밖 폴더와 `HALLMARK_PUPPETEER=<폴더>`)가 필요한데, 설치기는 알리기만 하고 설치하지 않는다.
- `--matt <스킬>[,<스킬>]`: mattpocock 추가 스킬을 설치한다(tdd, research 등).
- `--optional <묶음>[,<묶음>]`: 선택 스킬 묶음을 설치한다(ops, motion, ui-sdk, mobile, i-have-adhd, 화면 디자인 보조 taste·landing·tastemaker·web-design-engineer·awwwards·animation·visual-critique·ui-design).
- 고르는 기준과 선택지 설명은 `.agents/skills/prokit-dev-cycle/references/brains.md`에 있다. 모르는 값이면 아무것도 쓰지 않고 exit 1로 멈춘다.
- `--project-type <new|early|operating|migration>`: 프로젝트 유형을 `.dev-cycle.json`의 `projectType`에 기록한다. 기존 프로젝트 도입 절차(pro-kit 저장소 `AGENTS.md`의 "기존 프로젝트에 도입하기")가 쓴다. early면 `biome.json`에서 `prototype/`을 뺀다.
- `--legacy <경로>`: 전환(`migration`)에서 기존 코드 경로를 `.dev-cycle.json`의 `legacy.path`에 기록한다. 정밀 분석과 디자인 이어 가기가 이 경로를 읽는다.
- `--adopt`: Better-T-Stack 구조가 아닌 운영 중인 Next.js 프로젝트에 하네스만 설치한다(dev-cycle, 에이전트, `prokit-dev-cycle`·`prokit-web`·`prokit-ui`·`prokit-skills-update`·`prokit-skills-manage`). 기존 스택·폴더·스크립트는 바꾸지 않고 Better-T-Stack 전용 스킬과 배포·내보내기·릴리스 스크립트는 넣지 않는다. ESLint flat config(`eslint.config.*`)가 있으면 `globalIgnores`에 벤더 스킬(`.agents/**`)과 하네스 스크립트만 더한다. Biome 2 `biome.json`이 있으면 `files.includes`에 하네스·벤더 파일(`.agents`, `.claude`, `.codex`, 하네스 스크립트와 설정) 제외만 더한다. 그대로 두면 설치만으로 `lint`가 실패해서다. 넣을 자리를 찾지 못하면(옛 `.eslintrc`, Biome 1, `biome.jsonc`) 직접 넣으라고 경고한다. 폴더 구조에 맞는 `areas`는 정밀 분석 뒤에 맞춘다.
- `--default-branch <브랜치>`: 릴리스와 운영 배포를 하는 기본 브랜치를 기록한다. 기존 프로젝트 도입처럼 `prokit/setup` 브랜치에서 설치할 때 쓴다(병합할 기본 브랜치, 또는 도입 브랜치에서 계속하면 `prokit/setup`). 빼면 `origin/HEAD`, `main`, `master`, 지금 브랜치 순으로 정한다.
- `--with-global`: 없는 전역 도구(agent-browser CLI, Vercel CLI, Supabase CLI, 고른 두뇌의 gstack·OMX CLI·OpenSpec CLI)를 전역에 설치한 뒤 프로젝트 설치를 한다. ponytail을 골랐고 Codex plugin CLI가 Ponytail 원본 GitHub marketplace 설치를 지원할 때만 Ponytail 네이티브 플러그인도 설치한다. 이 설치는 Codex 사용자 설정과 캐시를 바꾼다. 이미 설치된 플러그인은 다시 설치하거나 자동으로 올리지 않는다. 훅 신뢰는 별도다.

설치기는 기존 파일을 덮어쓰지 않는다(`--upgrade`는 하네스 파일만 바꾼다). `AGENTS.md`, `CLAUDE.md`가 이미 있으면 템플릿 블록을 끝에 한 번만 덧붙인다. 여러 번 실행해도 결과가 같다.
<!-- /b -->

## 설치된 프로젝트에서 자주 쓰는 명령
| 명령 | 하는 일 |
|---|---|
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
| `pnpm skills:setup --optional <묶음>` | 선택 스킬 묶음(<!-- v:optional.namesCode -->`ops`, `motion`, `ui-sdk`, `mobile`, `i-have-adhd`, `taste`, `landing`, `tastemaker`, `web-design-engineer`, `awwwards`, `animation`, `visual-critique`, `ui-design`<!-- /v -->)을 설치. 여러 개는 쉼표로 잇는다(`ops,motion`) |
| `pnpm export:html [--base /<하위 경로>]` | 화면을 정적 HTML로 내보내 `html/`에 둔다(git 무시). 프로젝트 파일은 바꾸지 않고 임시 복사본에서 `/api`·`/dashboard`를 빼고 빌드한다. 서버 전용 `.env` 값이 결과물에 들어가면 exit 2. 보기: `pnpm dlx serve html`. GitHub Pages처럼 하위 경로에 올릴 때 `--base` |
| `pnpm vercel:deploy develop`, `production` | Vercel 배포. `--check`는 준비 상태와 새 마이그레이션만 본다 |
| `pnpm release [--title "<영어 제목>"] [--minor]`, `pnpm release --publish <노트>` | production 배포 전 릴리스. 다음 버전과 `release/` 노트를 만들고, `--publish`가 version 커밋, 태그, push, GitHub Release를 만든다. 지난 태그 뒤에 바뀐 코드가 `pnpm dev-cycle check --all`을 통과하지 않았으면 둘 다 멈춘다 |
| `supabase start …`, `supabase stop`, `supabase status` | 로컬 DB (`packages/db`에서) |
| `supabase db advisors --local --type security` | RLS 누락 등 보안 lint (`packages/db`에서) |
| `claude plugin update <플러그인> --scope project` | Claude 플러그인 업데이트. `pnpm skills:update`는 플러그인을 올리지 않는다. marketplace를 갱신하기 전에 플러그인 저장소의 `hooks/`와 코드를 검토하고, `claude plugin marketplace update <마켓플레이스>` 뒤 올린다. 세션을 다시 열어야 적용된다(`prokit-skills-update`) |
| `codex plugin marketplace upgrade ponytail` | 과설계 방지 스킬로 ponytail을 골랐을 때 Ponytail 원본 GitHub marketplace snapshot을 새로고침한다. 이 명령만으로 플러그인 갱신 완료를 판정하지 않는다. 사용자가 원하고 비활성화 상태가 아니면 hooks와 코드를 먼저 검토한 뒤 `codex plugin add ponytail@ponytail`을 실행하고 `codex plugin list --json`으로 설치판을 확인한다. 훅 신뢰와 새 세션은 별도다 |

## 템플릿 자체 개발
<!-- b:tpl-readme-dev me="prokit-next-supabase" other="prokit-next-neon" josa="과" -->
- 테스트: `node --test 'templates/prokit-next-supabase/tests/*.test.mjs'` (저장소 루트에서 실행. 디렉터리 인자는 Node 24에서 동작하지 않는다)
- 공유 파일을 [prokit-next-neon](../prokit-next-neon/README.md)과 같게 두는 규칙은 [AGENTS.md "템플릿 수정 규칙"](../../AGENTS.md#템플릿-수정-규칙)에 있다(`tests/shared-files.test.mjs`가 검사한다).
- 스킬 eval 입력: `templates/prokit-next-supabase/evals/` (skill-creator 형식)
- `tests/skills.test.mjs`가 진입 문서와 스킬의 크기 상한을 지킨다. 글을 더하려면 먼저 뺄 것을 찾는다.
<!-- /b -->
