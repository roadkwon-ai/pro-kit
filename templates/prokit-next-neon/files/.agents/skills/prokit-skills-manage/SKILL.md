---
name: prokit-skills-manage
description: >-
  이 Better-T-Stack 프로젝트(또는 하네스만 설치한 Next.js 프로젝트)에서 고른 스킬 구성을 진행 중에 바꿀 때 쓴다. 두뇌(여럿 가능:
  superpowers, agent-skills, pstack, gstack, oh-my, mattpocock, openspec, spec-kit, compound-engineering), 과설계 방지 스킬(ponytail,
  caveman, karpathy), UI 스킬(여럿 가능: impeccable, hallmark), mattpocock 추가 스킬, 선택 묶음(i-have-adhd, ops, motion, mobile, ui-sdk,
  화면 디자인 보조 taste·landing·tastemaker·web-design-engineer·awwwards·animation·visual-critique·ui-design과 그 추천 조합)을 바꾸거나
  더하거나 뺀다. "두뇌 바꿔줘", "openspec도 같이 쓰고 싶어", "superpowers 빼줘", "UI 스킬을 hallmark로", "tdd 스킬 추가해줘", "taste 지워줘",
  "랜딩 조합으로 해줘", "스킬 구성 바꿔줘" 같은 요청에 쓴다. 이미 고른 스킬을 최신판으로 올리는 일은 prokit-skills-update가 맡는다. 이번
  세션에서만 잠시 끄는 일("stop ponytail", "normal mode")에는 쓰지 않는다. 그것은 그 스킬의 끄기 명령이다.
---

# 스킬 구성 바꾸기

고르는 기준과 선택지 설명은 [두뇌와 선택 스킬](../prokit-dev-cycle/references/brains.md)이 정본이다.

## 1. 지금 구성 보기
`pnpm skills:check`의 `두뇌:`, `과설계 방지:`, `UI 스킬:`, `mattpocock 추가:`, `선택 스킬:` 줄을 사용자에게 보여 준다.

## 2. 명령 고르기
| 요청 | 명령 |
|---|---|
| 두뇌 바꾸기, 더하기, 빼기 | `pnpm skills:setup --brain <남길 목록 전체>`. 첫 값이 주 두뇌다. 모두 빼면 `none` |
| 과설계 방지 바꾸기, 빼기 | `--simplicity <이름>`, 빼면 `none` |
| UI 스킬 바꾸기, 더하기, 빼기 | `--ui-skill <목록>`. 첫 값이 주 UI 스킬이다. 모두 빼면 `none` |
| 추가 스킬, 선택 묶음 더하기 | `--matt <스킬>[,<스킬>]`, `--optional <묶음>[,<묶음>]` |
| 추가 스킬, 선택 묶음 빼기 | `--drop <이름>[,<이름>]`, 모두 빼면 `--drop all` |
| 디자인 보조 조합("랜딩 조합으로") | 정본 표의 명령. 조합에 없는 지금 보조는 남길지 물어 `--drop`으로 뺀다 |
| 처음 상태로 | `--brain none --simplicity none --drop all` |

한 번에 여러 항목을 바꿔도 된다. 사용자가 정하지 못했으면 정본의 "추천하는 법"으로 하나를 권하고 까닭 한 줄과 함께 묻는다. 필수 스킬(`domain-modeling`, `grilling`, `grill-with-docs`)과 공식 스킬은 지우지 않는다.

## 3. 바꾸기
1. 전역 도구를 설치하는 것이면(gstack은 Bun, openspec은 npm 전역 CLI, oh-my는 Codex를 쓸 때 OMX CLI) 먼저 알리고 동의를 받는다. spec-kit은 설치할 때 uv가 필요하다.
2. 명령을 실행하고 `정리:`, `남김:`, `제거:`, `경고:`, `실패:` 줄을 그대로 보여 준다. exit 2면 출력을 보고하고 멈춘다.
3. `pnpm skills:check`가 exit 0인지, `git status --short`에 스킬과 설정 파일만 보이는지 확인한다. 앱 코드가 바뀌었으면 멈추고 보고한다.
4. 두뇌를 바꿨으면 이전 두뇌가 만든 문서(`openspec/`, `specs/`, `docs/solutions/`, `docs/superpowers/` 등)와 진행 중인 계획의 경로를 보고에 적는다. 지우지 않고, 처음부터 다시 묻지 않고 이어 간다. UI 스킬을 바꿔도 `PRODUCT.md`, `DESIGN.md`, `docs/briefs/`를 그대로 쓰고 디자인을 다시 고르지 않는다.
5. 하던 일이 있으면 그대로 이어 간다. 커밋은 따로 하는 쪽을 권한다. 제목 예: `chore: 두뇌를 openspec으로 바꿈`.
6. Claude Code는 사용자가 `/reload-plugins`를 입력하거나 새 세션을 열어야 바뀐 플러그인과 훅이 보인다고 알린다. 그 전까지는 `.dev-cycle.json`을 따른다. Codex는 새 세션을 연다.

`npx skills add`, `npx skills remove`, `claude plugin install`을 직접 실행하지 않는다. 설치기가 출처와 기록을 함께 맞춘다. 전역 설치본은 지우지 않는다. 다른 프로젝트가 쓸 수 있다.

## 목록에 없는 스킬 더하기
원본 저장소와 라이선스를 확인하고 `skills.manifest.json`에 이웃 항목의 꼴로 더한 뒤 위의 명령으로 설치한다.
- 두뇌(`brains`)와 UI 스킬(`uiSkills`), 묶음(`optional`): `description`(선택지 설명 한 줄), `skills`(`source`, 이름, `agents`)나 `claude.plugins`, 필요하면 `global`.
- 두뇌는 [brains.md](../prokit-dev-cycle/references/brains.md) "단계마다 쓰는 스킬" 표에 한 줄을 더한다.
- UI 스킬은 `prokit-ui/references/<이름>-map.md`에 이웃 지도처럼 쓴다. 디자이너가 볼 평가 기준 파일이 있으면 `review`에, 명령으로 도는 검사가 있으면 `check`에 적는다(`{ "name", "run", "needs" }`. `{url}`은 화면 주소, `{files}`는 바뀐 파일로 바뀐다).
- 화면 디자인 보조는 `guide`에 안내 파일(`prokit-ui/references/addon-<묶음>.md`)을 두고, 디자이너가 함께 읽을 것이면 `"review": true`를 둔다.
- 작업 파일을 만드는 스킬이면 그 폴더를 `.gitignore`와 `biome.json`의 `files.includes`(`!**/.<폴더>`)에 더한다.
