# 배포 준비

프로젝트마다 한 번, 사용자가 요청할 때 한다. 확인한 CLI는 Vercel CLI 60.1이다.

1. **CLI와 로그인**: `vercel --version`, `vercel whoami`. 없거나 실패하면 `deploy-to-vercel`의 설치·로그인 안내를 사용자에게 전한다. 인증이 실패하면 다시 로그인하라고 하기 전에, 이 프로젝트의 `.env`나 `.envrc`에 토큰이 있는지와 세션이 그것을 불러왔는지를 이름으로만 본다(`node scripts/load-keys.mjs -- <명령>`이 그 명령에 넣어 준다). 값은 출력하지 않는다. 전역 설치와 `vercel login`은 사용자가 한다. 토큰만 쓰는 환경(CI, Codex 샌드박스)은 `vercel-cli-with-tokens`를 따른다. 이때는 `VERCEL_ORG_ID`와 `VERCEL_PROJECT_ID`를 함께 두면 스크립트가 연결된 것으로 본다.
2. **팀과 프로젝트 이름**: 팀이 둘 이상이면(`vercel teams list --format json`) 사용자에게 고르게 한다. Vercel 계정에 새 프로젝트가 생기므로 프로젝트 이름도 확인받는다.
3. **연결**: 저장소 루트에서 실행한다.
   ```bash
   vercel link --yes --project <이름> --scope <팀>     # 프로젝트가 없으면 만든다
   git diff .gitignore                                  # link가 더한 `+.env*` 한 줄만 보이면 다음 줄로 되돌린다
   git checkout -- .gitignore && rm -f .env.local       # link 전에 루트 .env.local이 없었을 때만 지운다
   vercel git disconnect --yes                          # link 출력에 "Connecting GitHub repository"가 있었을 때만
   vercel project update <이름> --root-directory apps/web --framework nextjs --yes
   ```
   `vercel link --yes`는 새 프로젝트를 만들 때 git 원격이 있으면 묻지 않고 그 저장소를 연결한다(CLI 60.1, 실측). 출력에 `Connecting GitHub repository`가 나온다. 연결되면 기본 브랜치 push가 곧 production 배포라 릴리스 검사와 "DB 먼저"를 거치지 않으므로, 사용자가 Git 연결을 요청하지 않았으면 바로 끊는다(연결에 실패했으면 "No Git repository connected"로 끝난다). 이미 있는 프로젝트에 연결할 때는 Git을 건드리지 않으니 끊지 않는다(일부러 켠 연결일 수 있다). `vercel link`는 `.gitignore`에 `.env*`를 더해 앞으로 만들 `.env.schema`까지 무시하게 하고, 이 앱이 쓰지 않는 `VERCEL_OIDC_TOKEN`을 루트 `.env.local`에 받는다. `.vercel/`은 기기별 연결 정보라 커밋하지 않는다(Better-T-Stack `.gitignore`에 있다). 팀원은 1번과 3번의 앞 세 줄만 한다. Vercel 프로젝트의 Node.js 버전(Project Settings → Build and Deployment)은 24.x로 둔다. 20.x면 2026-10-01부터 새 배포가 실패한다.
4. **환경변수**: Preview와 Production에 따로 넣는다. 값은 출력과 파일에 남기지 않는다.
   | 변수 | 넣는 법 |
   |---|---|
   | `DATABASE_URL` | 그 환경 DB의 서버리스용 풀러 주소. migration-flow "배포 환경" 절 |
   | `BETTER_AUTH_SECRET` | `s="$(openssl rand -base64 32)" && printf '%s' "$s" \| vercel env add BETTER_AUTH_SECRET <preview 또는 production> --sensitive --yes`. 환경마다 다른 값 |
   | `BETTER_AUTH_URL` | `vercel env add BETTER_AUTH_URL preview --value https://<고정 주소> --type config --yes`. production은 프로덕션 도메인. 스크립트가 읽어야 하므로 비밀(`--sensitive`)로 넣지 않는다 |
   - develop 고정 주소는 `<프로젝트>-develop.vercel.app`처럼 정한다. `*.vercel.app` 이름은 모든 계정이 함께 쓰므로 이미 쓰인 이름이면 배포의 alias 단계가 실패한다. 그러면 다른 이름으로 바꾼다.
   - production 도메인은 첫 production 배포 때 붙는다. 보통 `<프로젝트>.vercel.app`이고, 이미 쓰인 이름이면 접미사가 붙는다. 실제 주소가 다르면 스크립트가 배포 뒤 경고한다. 그러면 `--force`로 값을 고치고 다시 배포한다. 커스텀 도메인을 쓰면 그 주소를 넣는다.
   - 값을 만드는 명령을 `vercel env add`에 바로 파이프로 넘기면, 명령이 느릴 때 값이 비어 `missing_value`로 실패한다. 셸 변수에 먼저 담고 `printf '%s' "$url" | vercel env add …`로 넘긴다.
   - `.env.schema`에 변수를 더하면 두 환경에도 넣는다. 빠진 변수는 스크립트가 알려 준다. 바로 위 주석에 `@optional`(또는 `@required=false`)을 단 변수는 스크립트가 필수로 세지 않는다. 그 기능을 쓰는 환경에만 넣고, Preview에는 production 키 대신 사용량을 제한한 별도 키를 쓴다. 비밀값을 `--value`로 넘기지 않는다(셸 기록에 남는다). `vercel env pull`은 쓰지 않는다(값을 파일로 받는다).
   - 배포 값을 `.env.development`·`.env.production` 같은 파일에 두지 않는다. 배포에 올라가지 않고(`.vercelignore`), varlock이 이 파일을 `NODE_ENV`로 고르는데 Vercel은 Preview도 production으로 빌드하므로 두 환경을 나누지 못한다.
5. **릴리스 준비**: GitHub `origin` 원격과 `gh auth status`. 원격 저장소 생성과 `gh auth login`은 사용자가 한다(원격 생성은 요청할 때만).
6. `pnpm vercel:deploy production --check`로 확인한다. 릴리스 항목은 첫 배포 때 해결한다. `develop --check`는 첫 production 배포 뒤에 통과한다.
7. **첫 배포는 production**: Vercel이 프로젝트의 첫 배포를 production으로 만들기 때문이다. 사용자에게 이것을 알리고, 사용자가 production 배포를 요청하면 `SKILL.md` "배포 순서"(릴리스 `v0.1.0`, 운영 DB 적용 포함)로 진행한다. 준비를 요청받았다고 배포하지 않는다.


## git 연결
git 연결(push마다 자동 배포)은 사용자가 요청할 때만 한다. 연결하면 기본 브랜치 push(릴리스의 `--publish` 포함)가 곧 production 배포가 되어, 이 스크립트의 검사(릴리스, 환경변수)와 "DB 먼저" 순서를 거치지 않는다. 연결하기 전에 이것을 알리고, 연결하면 push 배포를 끌지(Vercel 프로젝트의 Git 설정. API의 `gitProviderOptions.createDeployments`가 `disabled`) 사용자와 정한다. 연결과 자동 배포 결정은 `docs/adr/`에 남긴다. push 배포가 켜져 있으면 `production --check`가 `Git 자동 배포`로 보고한다. 그동안은 기본 브랜치를 push하지 않는다. 스크립트가 인정하는 끄는 방법은 Vercel 프로젝트의 Git 설정뿐이다. `vercel.json`의 `git.deploymentEnabled`나 Ignored Build Step으로 끈 프로젝트도 준비 안 됨으로 나오므로 연결을 끊는다. push마다 production에 배포하는 방식은 이 템플릿의 릴리스·배포 절차와 함께 쓰지 않는다.

프로젝트의 첫 배포는 `--prod` 없이도 production이 된다. 그래서 스크립트는 production 배포가 없으면 develop을 막는다.
