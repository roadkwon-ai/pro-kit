# `.dev-cycle.json` 설정 읽기

> 한눈에: `.dev-cycle.json`은 프로젝트 루트에 있는 설정 파일이에요. 고른 두뇌와 스킬, 확인에 쓰는 명령, 프로젝트가 더한 확인이 들어 있어요. 설치기와 명령이 채우고, 대부분은 기본값이라 적혀 있지 않아요.

## 언제 보나요

- 확인에 쓰는 명령을 바꾸거나 더하고 싶을 때
- 폴더 구조가 기본과 달라 바뀐 코드를 잘못 나눌 때
- 어떤 두뇌와 UI 스킬을 골랐는지 볼 때

바꾸고 싶으면 에이전트에게 말해요. 예를 들면 `안 쓰는 코드를 찾는 확인을 check에 더해줘`예요.

## 키 한눈에 보기

| 키 | 뜻 | 예시 |
|---|---|---|
| `brain` | 기획과 계획을 이끄는 두뇌. 여럿이면 배열이고 첫 값이 주 두뇌예요 | `"none"`, `["openspec", "superpowers"]` |
| `simplicity` | 과설계 방지 스킬 | `"none"`, `"ponytail"` |
| `uiSkill` | UI 스킬. 여럿이면 첫 값이 주 UI 스킬이에요 | `"impeccable"`, `"none"` |
| `defaultBranch` | 릴리스와 운영 배포를 하는 기본 브랜치 | `"main"` |
| `commands` | 확인에 쓰는 명령(아래) | `{ "test": "pnpm test" }` |
| `checks` | 프로젝트가 더한 확인(아래) | `[]` |
| `areas` | 폴더를 나누는 규칙(아래). 기본 구조면 적지 않아요 | `{ "server": "^server/" }` |
| `eyes` | 다른 에이전트를 부르는 줄 수. 기본값을 쓰면 적지 않아요 | `{ "review": 50 }` |
| `app` | 웹 앱의 폴더(`dir`), 주소(`url`), 띄우는 명령(`dev`). 스스로 찾지 못할 때만 적어요. 포트를 바꾸면 주소와 명령을 함께 고쳐요 | `{ "url": "http://localhost:3100", "dev": "pnpm dev:web --port 3100" }` |
| `migrations` | 마이그레이션 폴더. 기본 구조면 적지 않아요 | `"db/migrations"` | <!-- edition:pro -->
| `projectType` | 프로젝트 유형. 기존 프로젝트를 들였을 때 적혀요 | `"early"`, `"operating"`, `"migration"` | <!-- edition:pro -->
| `adopt` | 하네스만 설치한 프로젝트 표시 | `true` | <!-- edition:pro -->
| `legacy.path` | 전환 프로젝트에서 읽기만 하는 기존 코드 경로 | `"../old-php"` | <!-- edition:pro -->

두뇌, 과설계 방지, UI 스킬은 손으로 고치지 않고 `두뇌 바꿔줘`처럼 말해요. 설치와 정리를 함께 해야 해서예요([두뇌와 선택 스킬](../skills/brains.md)).

## `commands`: 확인에 쓰는 명령

설치기가 프로젝트의 `package.json`을 보고 찾아 적어요.

| 키 | 하는 일 | 예 |
|---|---|---|
| `typecheck` | 타입 검사 | `pnpm check-types` |
| `lint` | 파일을 고치지 않는 린트 | `pnpm exec biome check .` |
| `build` | 빌드 | `pnpm build` |
| `test` | 테스트. 처음에는 없고, 테스트를 처음 들일 때 적어요 | `pnpm test` |
| `dbGenerate` | 마이그레이션 만들기 | `pnpm --filter @my-app/db db:generate` | <!-- edition:pro -->
| `dbMigrate` | 마이그레이션 적용 | `pnpm --filter @my-app/db db:migrate` | <!-- edition:pro -->

**없는 키는 돌리지 않아요.** 돌리지 않은 확인을 통과했다고 하지 않아요. 하나도 없으면 `check`가 멈추고, 서버 코드를 바꿨는데 `test`가 없으면 알려 줘요.

## `checks`: 확인 더하기

되풀이되는 지적을 기계가 잡게 만들 때 써요. 명령이 실패하면 `check`도 실패해요.

```json
{ "name": "안 쓰는 코드", "run": "pnpm dlx knip", "when": "all" }
```

- `when`은 언제 돌릴지예요. `ui`, `server`, `db`, `all` 가운데 하나예요.
- `run` 안의 `{files}`는 바뀐 파일, `{url}`은 바뀐 화면 주소로 바뀌어요.

## `areas`: 폴더 나누기

`check`는 바뀐 파일이 화면인지 서버인지<!-- edition:pro --> DB인지<!-- /edition --> 경로로 나눠요. 기본값은 템플릿의 구조예요. 폴더가 다르면 그 부분만 정규식으로 적어요.

| 키 | 기본으로 보는 곳 |
|---|---|
| `ui` | `apps/web/src/`, `packages/ui/` |
| `server` | `packages/api/`, `packages/auth/`, 라우트 핸들러와 서버 액션 | <!-- edition:pro -->
| `db` | `packages/db/` | <!-- edition:pro -->
| `auth` | 로그인과 권한에 닿는 파일 | <!-- edition:pro -->

> [!WARNING]
> 확인을 덜 받으려고 이 값을 바꾸지 않아요. 바뀐 코드를 잘못 나누면 필요한 눈을 부르지 않게 돼요.

## `eyes`: 부르는 기준

다른 에이전트를 부르는 줄 수예요. 기본은 `review` <!-- v:devCycle.eyes.review -->30<!-- /v -->, `look` <!-- v:devCycle.eyes.look -->30<!-- /v -->, `design` <!-- v:devCycle.eyes.design -->80<!-- /v -->이에요. 줄 수와 상관없이 위험한 줄은 늘 봐요([바뀐 코드가 깊이를 정해요](../concepts/dev-cycle.md#바뀐-코드가-깊이를-정해요)).

## 설치기와 이 파일

- 설치기가 첫 복사 뒤 프로젝트 값으로 채우는 파일이라 `--diff`에 나오지 않아요.
- 다시 설치해도 이미 있는 값은 그대로 둬요.
- 새 판으로 올리면(`--upgrade`) 옛 키를 새 키로 옮기고, 없어진 키를 지워요([기존 프로젝트에 갱신 반영](../templates/update-existing.md)).

## 관련 문서

- [기계 확인과 사용자 확인](../concepts/audit-and-confirm.md)
- [고쳐도 되는 파일](what-to-edit.md)
- [설치된 프로젝트의 폴더 구조](project-structure.md)
