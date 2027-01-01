---
name: prokit-deploy
description: >-
  이 Better-T-Stack 프로젝트를 Vercel에 배포하거나 배포 환경을 준비·관리할 때 사용한다. 로컬 Vercel CLI로
  develop(Preview 배포 + 고정 주소)과 production을 배포하고, Vercel 프로젝트 연결(모노레포 apps/web),
  환경별 환경변수(DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL), 배포 전 원격 DB 마이그레이션 순서,
  production 배포 전 릴리스(SemVer 버전 태그, release/ 노트, GitHub Release), 배포 확인, 되돌리기를 다룬다.
  배포해줘, develop에 올려줘, 운영 반영, 프로덕션 배포, 릴리스해줘, 버전 올려줘, 릴리스 노트, vercel 연결,
  배포 환경변수 넣어줘, 롤백해줘 같은 요청에 사용한다. 마이그레이션 작성은 prokit-db가 맡는다.
---

# Vercel 배포

배포는 사용자가 요청할 때만, 네가 직접 한다. 외부 서비스에 적용하고 중간에 사용자의 동의가 필요해 다른 에이전트에 맡기지 않는다. 대상을 말하지 않으면 develop이다. production은 사용자가 운영이나 production이라고 말했을 때만 배포한다.

| 일 | 읽을 것 |
|---|---|
| 처음 배포하거나 `--check`가 준비 안 됨이라고 한다 | [references/setup.md](references/setup.md) |
| production에 올리거나 릴리스한다 | [references/release.md](references/release.md) |
| CLI 설치, 로그인, 팀 고르기 | `deploy-to-vercel` |
| 토큰 인증, 환경변수·도메인·로그 명령 | `vercel-cli-with-tokens` |
| 배포 보호가 걸린 Preview 확인 | `access-protected-vercel-deployment` |
| 배포한 프로젝트의 비용·성능 점검 | `vercel-optimize`(선택 묶음 `ops`. 경로별 권고에는 유료 Observability Plus가 필요하다) |
| 원격 DB 연결과 마이그레이션 적용 | `prokit-db`의 `references/migration-flow.md` |

공식 스킬과 이 스킬이 다르면 이 스킬을 따른다. 공식 도구의 아래 동작은 쓰지 않는다.
- `vercel deploy`는 `.gitignore`를 따르지 않고 `apps/web/.env`(로컬 비밀값)까지 올린다. 루트 `.vercelignore`가 막지만, 배포는 늘 `pnpm vercel:deploy`로 한다. `/vercel:deploy`와 `vercel-deploy-claimable`은 쓰지 않는다.
- `deploy-to-vercel`의 확인 없는 `vercel link`, 커밋하고 push해서 배포하기, 로그인 없는 배포는 따르지 않는다.
- 토큰 값을 출력하는 명령(`grep '^VERCEL_TOKEN=' .env`, `echo $VERCEL_TOKEN`)은 쓰지 않는다. 있는지만 `test -n "$VERCEL_TOKEN"`의 exit로 본다.
- 두뇌의 배포 스킬(gstack의 `ship`, `land-and-deploy`, `setup-deploy`)은 커밋, push, PR 병합까지 하므로 쓰지 않는다.

## 환경
| 대상 | Vercel 환경 | 주소 | DB | 명령 |
|---|---|---|---|---|
| develop | Preview | Preview `BETTER_AUTH_URL`의 고정 주소(alias) | 병합 전 확인용 원격 DB | `pnpm vercel:deploy develop` |
| production | Production | Production `BETTER_AUTH_URL`(프로덕션 도메인) | 운영 DB | `pnpm release` 뒤 `pnpm vercel:deploy production` |

- 두 환경의 DB와 `DATABASE_URL`을 넣는 법은 `.agents/skills/prokit-db/references/migration-flow.md`의 "배포 환경" 절에 있다. 배포 준비를 확인하거나 안내할 때는 이 절을 읽고 DB 항목을 그 기준으로 보고한다.
- 배포 주소의 정본은 그 환경의 `BETTER_AUTH_URL`이다. Better Auth는 이 origin만 신뢰하므로(`trustedOrigins`), 배포마다 생기는 고유 URL(`<프로젝트>-<해시>-<팀>.vercel.app`)에서는 로그인이 실패한다. 확인은 고정 주소에서 한다.
- 배포는 `pnpm vercel:deploy`(`scripts/vercel-deploy.mjs`)로만 한다. 스크립트는 CLI, 연결, 로그인, 커밋하지 않은 변경, production의 기본 브랜치와 릴리스(HEAD를 가리키는 `origin`의 `vX.Y.Z` 태그와 그 GitHub Release), production의 Vercel Git 자동 배포(켜져 있거나 확인하지 못하면 준비 안 됨), `apps/web/.env.schema`의 필수 변수를 검사하고, 하나라도 걸리면 exit 1로 멈춘다. `--check`는 검사만 하고 지난 배포 이후 새 마이그레이션을 보여 준다.

## 배포 순서
1. `pnpm vercel:deploy <대상> --check`를 실행한다. "준비 안 됨"이면 그 항목부터 해결한다. production의 릴리스 항목은 다른 항목을 모두 해결한 뒤 [references/release.md](references/release.md)로 해결하고 다시 `--check`한다. 커밋하지 않은 변경은 사용자가 커밋을 요청할 때만 커밋한다.
2. **DB 먼저**: 출력에 새 마이그레이션이 1개 이상이거나 "지난 배포 기록 없음"이 나오면, 배포 전에 대상 DB에 `commands.dbMigrate`를 적용한다(migration-flow "배포 환경" 절). develop DB에는 바로 적용한다. 운영 DB는 적용할 마이그레이션 목록을 보여 주고 사용자가 동의한 뒤 적용한다. 새 코드는 새 컬럼을 쓰므로 순서가 바뀌면 배포 직후 오류가 난다. 예외로, 열·테이블을 지우는 마이그레이션은 새 코드를 먼저 배포하고 그다음 적용한다(migration-flow "파괴적 변경").
3. `pnpm vercel:deploy <대상>`을 실행한다. 빌드 로그는 stderr로 나온다. Vercel 배포 검사(Neon 통합의 브랜치 만들기 등)만 실패하면 CLI가 `checks_failed`로 끝나도 develop은 빌드 완료(READY)를 기다려 경고하고 이어 가고, production은 exit 2로 멈춘다. 이때 production 배포는 이미 만들어졌으니 출력대로 운영 주소가 그 배포로 옮겨졌는지 보고, 옮겨졌으면 출력의 `vercel rollback`으로 되돌린 뒤 출력의 `vercel api`로 어느 검사인지 보고 고친다. exit 2면 `vercel inspect <배포 URL> --logs`로 원인을 본다. 흔한 원인은 환경변수 형식(varlock 검사), 타입 오류(`commands.typecheck`로 로컬에서 재현), 2026-10-01 이후 Vercel 프로젝트의 Node.js 20.x(Project Settings에서 24.x로 바꾼다)다.
4. **확인**: 고정 주소에서 `/api/auth/get-session`이 200인지 본다.
   - develop: Preview에는 Vercel 배포 보호가 걸려 있어 일반 `curl`은 Vercel 로그인으로 보내는 302를 받는다. `access-protected-vercel-deployment`에 따라 `vercel curl https://<고정 주소>/api/auth/get-session -- -s -o /dev/null -w '%{http_code}'`로 확인한다. 전체 URL을 넘겨야 한다(`--deployment <고정 주소>`로 주면 보호를 넘지 못한다). 화면은 Vercel에 로그인한 브라우저로 본다.
   - production: `curl -s -o /dev/null -w '%{http_code}' https://<도메인>/api/auth/get-session`. 가입이나 글쓰기처럼 운영 데이터를 만드는 확인은 하지 않는다.
5. **보고**: 대상, 커밋, 릴리스(버전, 노트 파일, GitHub Release 주소. production만), 배포 URL, 주소, DB 적용 결과(대상 DB와 마이그레이션 수), 확인 결과, 스크립트가 출력한 되돌리기 명령.

## 되돌리기
- production: 스크립트가 출력한 `vercel rollback <이전 배포 URL>`. Hobby 플랜은 직전 production 배포로만 되돌릴 수 있다. 되돌린 뒤에는 새 production 배포가 운영 주소를 자동으로 가져가지 않으므로, 고친 배포를 `vercel promote <배포 URL>`로 올린다(스크립트가 주소가 옮겨지지 않았다고 경고한다).
- develop: `vercel alias set <이전 배포 URL> <고정 주소>`.
- production을 되돌려도 릴리스(태그, 노트, GitHub Release)는 지우지 않는다. 고친 코드는 새 patch 릴리스로 배포한다.
- DB 마이그레이션은 되돌리지 않는다. 앱만 되돌려도 동작하도록 파괴적 변경은 더하기와 지우기로 나눈다.
- 되돌리기도 배포다. 사용자가 요청할 때만 한다.
- git 연결(push마다 자동 배포)은 사용자가 요청할 때만 한다. 기본 브랜치 push가 곧 production 배포가 되어 릴리스 검사와 "DB 먼저"를 거치지 않는다. 켜기 전에 [references/setup.md](references/setup.md) "git 연결"을 읽고 알린다.
