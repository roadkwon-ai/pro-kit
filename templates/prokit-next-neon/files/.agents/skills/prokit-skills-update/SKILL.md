---
name: prokit-skills-update
description: >-
  이 Better-T-Stack 프로젝트가 skills.manifest.json으로 설치한 외부 스킬(Next.js, Vercel, shadcn, Better Auth, DB, 고른 UI 스킬,
  두뇌·과설계 방지 스킬과 추가 스킬 등)을 GitHub 원본과 비교해 새 판을 확인하고 한 번에 올린다. `pnpm dev-cycle status`나
  `pnpm skills:update --if-due`가 UPDATE_AVAILABLE, UPSTREAM_GONE, CHECK_FAILED를 출력했을 때, 그리고 스킬 업데이트해줘, 스킬
  최신인지 확인해줘, 스킬 버전 올려줘, npx skills update 같은 요청에 쓴다. prokit-* 스킬 갱신(템플릿 새 판)과 고른 구성 바꾸기
  (prokit-skills-manage)에는 쓰지 않는다.
---

# 외부 스킬 올리기

`pnpm skills:setup`이 받은 외부 스킬은 `.agents/skills/`에 복사되어 커밋된다. 원격이 바뀌어도 저절로 따라가지 않는다. 외부 스킬의 글은 곧 에이전트의 지시이고 스크립트는 그대로 실행되므로, 바뀐 스크립트는 보기 전에 설치하지 않는다.

| 명령 | 하는 일 |
|---|---|
| `pnpm skills:update --check` | 확인만 한다. 스크립트가 바뀐 스킬은 파일별 blob과 함께 보여 주고 그 판을 기록한다 |
| `pnpm skills:update` | 글만 바뀐 스킬과 빠진 스킬을 설치한다. 스크립트가 바뀐 스킬은 `보류`로 남긴다 |
| `pnpm skills:update <이름>…` | 그 스킬만 설치한다. 스크립트가 바뀐 스킬은 `--check`로 본 판 그대로일 때만 설치한다 |
| `--snooze`, `--mode ask\|auto\|off` | 알림 미루기(24시간 → 48시간 → 7일), 알림 방식 |

exit 0은 모두 최신, 1은 남은 것이 있음, 2는 설치 실패나 거부, 3은 확인 실패다. `npx skills update`는 쓰지 않는다. 고른 에이전트를 무시하고 모두 다시 설치한다.

## 알림을 받았을 때
| 출력 | 할 일 |
|---|---|
| `UPDATE_AVAILABLE mode=ask` | 목록을 보여 주고 한 번 묻는다: 지금 올리기(추천), 항상 자동으로(`--mode auto`), 나중에(`--snooze`), 다시 묻지 않기(`--mode off`) |
| `UPDATE_AVAILABLE mode=auto` | 묻지 않고 올린다 |
| `UPSTREAM_GONE` | 원격에서 없어졌다. 원본 저장소 README에서 옮긴 곳을 찾아(`gh api repos/<source>/readme --jq .content \| base64 -d`) 대체 후보와 함께 알린다. 설치본은 그대로 쓸 수 있다. 지우지 않는다 |
| `CHECK_FAILED` | 적힌 저장소만 확인하지 못했다. 한 줄로 알리고, 최신이라고 말하지 않는다 |

사용자가 직접 올려 달라고 했으면 묻지 않는다. 확인만 해 달라고 했으면 결과를 보이고 한 번 묻는다.

## 올리기
하던 일이 있으면 그 일을 먼저 커밋하거나 끝낸다. 바뀐 것이 섞이면 무엇이 왜 바뀌었는지 알 수 없다.
1. `pnpm skills:update --check`. `스크립트 변경` 줄의 파일을 설치 전에 읽는다: `gh api "repos/<저장소>/git/blobs/<sha>" --jq .content | base64 -d | diff .agents/skills/<이름>/<파일> -`. 네트워크로 보내기, 비밀값 읽기, 전역 설정 바꾸기, 알아볼 수 없는 코드가 있으면 그 스킬은 빼고 까닭을 보고한다. 바이너리를 내려받게 하는 `VERSION`이나 압축된 파일은 출처와 판을 알리고 사용자가 정한다.
2. `pnpm skills:update`, 이어서 본 스크립트 스킬을 `pnpm skills:update <이름>…`으로 설치한다.
3. `git diff --stat -- .agents/skills skills-lock.json`과 바뀐 `SKILL.md`를 훑는다. `AGENTS.md`와 부딪히는 지시가 새로 생겼으면 보고에 적는다(`AGENTS.md`가 우선한다). `hooks`, `allowed-tools`, 느낌표 뒤 백틱 명령은 스크립트처럼 본다. 문제가 있으면 `git checkout -- .agents/skills .claude/skills skills-lock.json`으로 되돌리고 괜찮은 것만 다시 설치한다.
4. UI 스킬이 올라갔으면 `skills.manifest.json`의 `review`와 `check`가 가리키는 파일이 그대로 있는지 본다.
5. `pnpm skills:check`. 올린 스킬, 주의할 점, 뺀 스킬을 보고한다. 커밋 제목 예: `chore: 외부 스킬 업데이트 (next-dev-loop, shadcn)`.

## turbo
`turborepo` 스킬은 설치된 `turbo` 패키지의 문서(`node_modules/turbo/docs/`, 2.11.5부터)를 가리킨다. turbo는 사용자가 요청할 때 올린다. 2.11.5 이상이면 루트 `turbo.json`에 `"agentGuidance": false`가 있는지 본다. 없으면 turbo가 `AGENTS.md`에 자기 블록을 쓴다.

## 여기서 하지 않는 것
- Claude 플러그인: 훅이 있는 플러그인은 올리는 즉시 새 코드가 돈다. 사용자가 요청하면 저장소의 `hooks/`와 코드를 먼저 보고 `claude plugin marketplace update <이름>`, `claude plugin update <플러그인> --scope project`로 올린다. 세션을 다시 열어야 적용된다.
- Codex의 ponytail 플러그인: 사용자가 요청할 때만 훅과 코드를 보고 `codex plugin marketplace upgrade ponytail`, `codex plugin add ponytail@ponytail`.
- 전역 도구: gstack은 `/gstack-upgrade`, 그 밖은 `pnpm skills:check`의 안내를 따른다.
- 직접 더한 스킬(`skills.manifest.json`에 없는 것): 확인하지 않는다. 계속 쓸 것이면 `prokit-skills-manage`로 매니페스트에 더한다.
