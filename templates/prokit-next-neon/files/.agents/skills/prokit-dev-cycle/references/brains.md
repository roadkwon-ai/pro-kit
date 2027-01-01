# 두뇌와 선택 스킬

어떻게 생각하고 계획할지를 맡는 스킬을 고르는 자료다. 새 프로젝트를 만들 때(pro-kit의 `prokit-init`)와 바꿀 때(`prokit-skills-manage`) 쓴다. 무엇을 골라도 만들고 확인하는 루프(`check`, 남의 눈, `close`)는 그대로다. 고른 것은 `.dev-cycle.json`에 남고, 설치 목록의 정본은 `skills.manifest.json`이다.

| 구분 | 고르는 수 | 기본 | 명령 |
|---|---|---|---|
| 두뇌 | 0개 이상, 하나를 권한다 | `none` | `pnpm skills:setup --brain <이름>[,<이름>]` |
| 과설계 방지 | 0개나 1개 | `none` | `--simplicity <이름>` |
| UI 스킬 | 0개 이상, 하나를 권한다 | `impeccable` | `--ui-skill <이름>[,<이름>]` |
| mattpocock 추가 스킬 | 0개 이상 | 없음 | `--matt <스킬>[,<스킬>]` |
| 응답 방식, 화면 디자인 보조, 그 밖의 묶음 | 0개 이상 | 없음 | `--optional <묶음>[,<묶음>]`, 빼기는 `--drop <이름>` |

## 두뇌
기획, 계획, 막혔을 때의 방법을 이끈다. 구현, 리뷰, 확인, 커밋, 배포는 프로킷의 루프가 한다.

| 이름 | 선택지 설명 | 이럴 때 권한다 | 쓸 수 있는 도구 |
|---|---|---|---|
| `none` | 지금 에이전트가 프로킷에 든 방법으로 진행해요. 가장 가벼워요 | 요구가 분명하다. 화면만 만든다. 팩으로 시작한다 | 모두 |
| `agent-skills` | 아이디어 다듬기와 인터뷰부터 스펙, 작업 나누기까지 단계마다 스킬이 있어요 | PRD가 없어 기획부터 한다. 보안·성능 기준이 중요한 운영 서비스다 | 모두 |
| `gstack` | 무엇을 만들지부터 따져 묻는 제품 판단이 강해요. 전역 설치(Bun)가 필요해요 | 누구의 문제인지, 만들 가치가 있는지부터 검토하고 싶다 | Claude Code, Codex |
| `superpowers` | 설계 합의 → 계획 → 테스트 먼저를 강하게 거는 규율형이에요 | 정확성과 데이터 무결성이 중요한 기능이 많다 | 모두 |
| `mattpocock` | 질문으로 생각을 끌어내고 필요한 기법만 더해요 | 용어와 규칙이 흐리고 사람이 정할 것이 많다. 개발자가 진행을 쥐고 싶다 | 모두 |
| `compound-engineering` | 계획에 힘을 싣고, 배운 것을 `docs/solutions/`에 쌓아요 | 오래 운영하며 같은 문제를 되풀이하고 싶지 않다 | 모두 |
| `pstack` | 일에 맞는 플레이북을 골라 코드를 적게 쓰고 실행 증거로 봐요 | 복잡한 상태, 동시성, 성능처럼 기술적으로 깊다 | Claude Code |
| `openspec` | 변경마다 제안과 설계를 먼저 합의하고 스펙으로 남겨요. 전역 CLI가 필요해요 | 이미 있는 프로젝트에 변경 단위로 합의와 기록을 남긴다 | 모두 |
| `spec-kit` | 원칙 → 스펙 → 계획 → 작업 목록을 문서로 꼼꼼히 밟아요. 설치할 때 uv가 필요해요 | 규제나 계약 때문에 단계마다 문서가 있어야 한다 | 모두 |
| `oh-my` | 깊은 인터뷰와 합의 계획을 줘요. Codex는 전역 CLI가 필요해요 | 여러 세션에 걸친 아주 큰 범위다 | Claude Code(OMC), Codex(OMX) |

- 고르는 기준은 "지금 가장 모자란 것 하나"다. PRD가 없고 무엇을 만들지 흐리면 `agent-skills`, 만들 가치부터 따지고 싶으면 `gstack`을 권한다. 신호가 약하면 `none`이다.
- 여럿을 고르면 첫 값이 주 두뇌다. 단계마다 아래 표에서 스킬이 있는 첫 두뇌를 쓴다. 진행 순서를 강제하는 두뇌(`superpowers`, `gstack`, `oh-my`)는 둘 이상 고르지 않는다.
- 지원하지 않는 도구로 열면 그 세션은 `none`처럼 한다.

### 단계마다 쓰는 스킬
Claude Code 플러그인 두뇌는 Skill 도구로 앞에 플러그인 이름을 붙여 부른다(`agent-skills:interview-me`, `superpowers:brainstorming`, `compound-engineering:ce-plan`, `oh-my-claudecode:deep-interview`). 그 밖의 도구는 `.agents/skills`의 같은 이름이다.

| 두뇌 | 기획(요구 → PRD) | 계획(설계 → Task) | 막혔을 때 |
|---|---|---|---|
| `none` | `grilling`과 [plan.md](plan.md) 1절 | [plan.md](plan.md) 2\~3절 | `SKILL.md` "막혔을 때" |
| `agent-skills` | `idea-refine`(아이디어가 흐릴 때), `interview-me` → `spec-driven-development` | `planning-and-task-breakdown`, 계약은 `api-and-interface-design` | `debugging-and-error-recovery` |
| `gstack` | `office-hours`, 범위는 `plan-ceo-review` | `plan-eng-review`, 화면은 `plan-design-review`. 작업 나누기는 plan.md 3절 | `investigate` |
| `superpowers` | `brainstorming` | `writing-plans` | `systematic-debugging` |
| `mattpocock` | `grilling`, 사용자가 `/grill-with-docs` | 고른 추가 스킬(`codebase-design`, `prototype`, `research`) | `diagnosing-bugs`(골랐으면) |
| `compound-engineering` | `ce-ideate`, `ce-brainstorm` | `ce-plan`, `ce-doc-review` | `ce-debug` |
| `pstack` | `in-your-own-words`와 `grilling` | `poteto-mode`의 Feature와 Multi-phase plan, `architect` | `poteto-mode`의 Bug fix와 Perf |
| `openspec` | `openspec-explore` → `openspec-propose` | 같은 변경의 `design.md`와 `tasks.md` | 없음(`none`처럼) |
| `spec-kit` | `speckit-constitution`(한 번) → `speckit-specify` → `speckit-clarify` | `speckit-plan` → `speckit-tasks` → `speckit-analyze` | 없음(`none`처럼) |
| `oh-my` | `deep-interview` | `omc-plan`, 합의가 필요하면 `ralplan`(Codex는 `plan`, `ralplan`) | `trace`(Codex는 `analyze`) |

두뇌의 스킬이 아래를 하려 하면 하지 않는다.
- 자기 구현 루프, 하위 에이전트 개발, 병렬 작업 모드로 넘어가기(`subagent-driven-development`, `executing-plans`, `build`, `ce-work`, `openspec-apply-change`, `speckit-implement`, `ralph`, `team`, `autopilot`). 계획에서 멈추고 Task 루프로 간다.
- 커밋, push, PR, worktree와 브랜치 만들기, 배포. 마무리는 `prokit-dev-cycle`이 한다.
- `AGENTS.md`, `CLAUDE.md`, 전역 설정 고치기, 원격 통계와 온보딩 질문.
- `tasks/plan.md`나 `tasks/todo.md`에 자기 꼴로 쓰기. 계획 문서는 `docs/plans/`, Task 표는 plan.md 3절의 꼴이다.

두뇌마다 알아 둘 것: `pstack`은 대부분 사용자 호출 전용이라 Skill 도구가 거부한다. 플러그인 설치본의 `SKILL.md`를 읽어 따른다(`claude plugin list --json`의 `installPath`). `gstack`이 `~/.gstack/`에 쓴 문서는 `docs/`로 옮긴다. `openspec`은 끝난 변경을 닫을 때 `openspec-archive-change`로 보관한다. `compound-engineering`은 닫기 전에 `ce-compound`로 배운 것을 남긴다. `oh-my`의 모드가 켜졌으면 `cancel`로 끈다.

## 과설계 방지
요청하지 않은 기능과 추상화를 막는다. 하나만 쓴다.

| 이름 | 선택지 설명 | 이럴 때 권한다 |
|---|---|---|
| `ponytail` (추천) | 늘 켜지는 미니멀 모드로 가장 작게 만들어요. "stop ponytail"로 꺼요 | 보통은 이것이다 |
| `caveman` | 작업마다 간결한 틀을 쓰고 `/caveman`으로 답도 줄여요 | 토큰과 비용을 줄이고 싶다. 늘 켜지는 훅이 싫다 |
| `karpathy` | 코딩 전 생각, 단순함, 정밀 수정, 검증 목표. 네 원칙 지침 하나예요 | 짧은 지침 하나만 원한다 |
| `none` | 따로 설치하지 않아요. `AGENTS.md`의 규칙으로 해요 | 외부 스킬을 줄이고 싶다 |

## UI 스킬
`prokit-ui`의 디자인 단계에서 쓴다. 고르지 않은 것은 지운다.

| 이름 | 선택지 설명 | 이럴 때 권한다 |
|---|---|---|
| `impeccable` (추천) | 기획 질문부터 브리프, 비평, 다듬기까지 화면 작업 전체를 맡고, 화면을 여는 자동 검사가 있어요 | 로그인 뒤 앱 화면이 많다. 보통은 이것이다 |
| `hallmark` | 테마를 한 번 정하고 AI가 만든 티를 막으며 새 화면을 더해요 | 공개 웹 페이지가 주 화면이거나, MVP로 시작해 하나씩 늘린다 |
| `none` | Anthropic의 frontend-design과 게슈탈트 지침으로 해요 | 외부 스킬을 줄이고 싶다 |

여럿을 고르면 첫 값이 주 UI 스킬이고, 나머지는 사용자가 그 화면에 지목했을 때만 쓴다.

## 응답 방식
`i-have-adhd`(추천): 다음 행동 먼저, 번호 단계, 다음 할 일 하나로 짧게 답해요. 사용자가 `/i-have-adhd`로 켤 때만 움직이고 "stop adhd mode"로 꺼요. 길고 자세한 설명을 원하면 설치하지 않는다.

## 화면 디자인 보조
주 UI 스킬에 더하는 묶음이다. 한 화면에 방향 보조는 하나만 쓴다. 모두 설치하지 않는다. 읽을 목록이 길어지고 규칙이 엇갈린다.

| 묶음 | 종류 | 선택지 설명 | 준비물 |
|---|---|---|---|
| `landing` | 방향 | 가입·구매·신청 하나를 이끄는 랜딩의 구조와 문구 | |
| `tastemaker` | 방향 | 레퍼런스 이미지에서 색과 값을 뽑아 고정 | `python3` |
| `taste` | 방향 | 갤러리에서 뽑은 방향과 브라우저 검사 | Chrome |
| `web-design-engineer` | 원칙 | "Linear처럼" 같은 스타일 레시피와 채점 | |
| `awwwards` | 원칙 | 스크롤과 모션이 중심인 쇼케이스 | |
| `animation` | 모션 | 움직임의 곡선, 시간, 중단까지 정하기 | |
| `visual-critique` | 검수 | 화면을 일곱 눈으로 비평 | |
| `ui-design` | 검수 | 간격, 타입, 그리드, 색 체계 | |

| 조합 | 이럴 때 | 명령 |
|---|---|---|
| 기본 | MVP로 시작해 화면을 하나씩 더한다 | `--optional visual-critique` |
| 랜딩 | 행동 하나를 이끄는 랜딩이 주 화면이다 | `--optional landing,animation,visual-critique` |
| 레퍼런스 | 이미지나 좋아하는 사이트를 주고 "이런 느낌"을 원한다 | `--optional tastemaker,visual-critique` |
| 쇼케이스 | 브랜드, 포트폴리오, 행사. 몰입감을 원한다 | `--optional awwwards,animation,visual-critique` |
| 앱 정돈 | 로그인 뒤 화면이 많고 흔들리지 않게 하고 싶다 | `--optional ui-design,web-design-engineer` |

신호가 약하면 UI 스킬이 `hallmark`일 때 기본 조합, 그 밖이면 설치하지 않는다. `impeccable`이면 비평이 겹치므로 `visual-critique`는 빼도 된다.

## 그 밖의 묶음
필요해진 때에 더한다. 처음부터 권하지 않는다.

| 묶음 | 선택지 설명 | 이럴 때 권한다 |
|---|---|---|
| `ops` | 배포한 서비스의 비용과 성능을 점검해요 | 운영 중이고 비용이나 느린 경로를 줄이고 싶다 |
| `motion` | 화면이 바뀔 때 이어지는 움직임을 만들어요 | 목록에서 상세로 이어지는 전환이 중요하다 |
| `ui-sdk` | 트리, 토큰 입력, 재정렬 드래그처럼 `packages/ui`에 없는 상호작용을 만들어요(베타) | 그런 부품이 꼭 필요하다 |
| `mobile` | React Native와 Expo 앱 지침이에요. 이 템플릿은 웹 앱만 만들어요 | 모바일 앱을 따로 만든다 |

## mattpocock 스킬
`domain-modeling`, `grilling`, `grill-with-docs`는 늘 설치한다. 나머지는 신호가 있을 때만 더한다. "사용자" 호출 스킬은 대신 실행하지 않고 명령을 제안한다.

| 스킬 | 호출 | 하는 일 | 신호 |
|---|---|---|---|
| `tdd` | 모델 | 테스트를 먼저 쓰고 만들어요 | 계산, 상태 전이, 권한, 금액 규칙이 많다 |
| `diagnosing-bugs` | 모델 | 어려운 버그를 재현부터 진단해요 | 외부 연동이 많다. 가져온 코드가 있다 |
| `codebase-design` | 모델 | 모듈 경계와 인터페이스를 설계해요 | 공용 모듈 설계가 범위에 있다 |
| `prototype` | 모델 | 버리는 시안으로 상태와 화면을 먼저 봐요 | 상호작용이 새롭다. 느낌을 보고 정하고 싶다 |
| `research` | 모델 | 외부 API와 규정을 조사해 문서로 남겨요 | 낯선 외부 서비스나 법규가 있다 |
| `improve-codebase-architecture` | 사용자 | 구조 개선 후보를 뽑아요 | 가져온 기존 코드가 크다 |
| `wizard` | 모델 | 사람이 할 외부 설정을 안내해요 | OAuth, 결제 키, DNS 설정이 여럿이다 |
| `to-questionnaire` | 사용자 | 다른 결정권자에게 줄 질문지를 만들어요 | 고객이나 법무가 정할 것이 있다 |
| `handoff` | 사용자 | 인계 문서를 만들어요 | 여러 사람이 이어 받는다 |
| `teach`, `wait-what` | 사용자 | 배우면서 만들고, 다시 설명해요 | 학습이 목적이다 |
| `writing-for-agents` | 모델 | 에이전트 규칙과 스킬을 쓰는 걸 도와요 | 프로젝트 전용 스킬을 만든다 |
| `code-review` | 모델 | 스펙에 비춰 한 번 더 봐요 | 인수 조건이 길고 엄격하다 |
| `pr` | 모델 | PR 본문을 써요 | 팀이 PR로 병합한다 |

두뇌가 같은 일을 맡으면 추천에서 뺀다(`tdd`와 `superpowers`, `diagnosing-bugs`와 `agent-skills`처럼). 표에 없는 스킬은 이슈 트래커나 자체 루프를 전제해 설치하지 않는다.

## 추천하는 법
근거는 PRD, 첫 요청, 프리셋 팩, 기존 프로젝트면 분석 결과다. PRD가 없으면 지금 아는 것(무엇을 만들지 한두 문장)으로 하고, 모르는 항목은 기본값을 권한다.
1. 두뇌 하나, 과설계 방지, UI 스킬, 응답 방식을 고르고 까닭을 한 줄씩 붙인다.
2. 추가 스킬과 디자인 보조는 신호가 있는 것만 고른다.
3. 선택지는 모두 보여 주고 권하는 것에 ` (추천)`을 붙여 앞에 둔다. 고르는 것은 사용자다. 맡기면 추천대로 한다.
