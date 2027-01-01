# 검증 기록

> 기록 속 vX.Y.Z와 커밋 해시는 공개 전 비공개 이력(2026-10-08 공개 때 이력을 새로 시작)의 것이다.

템플릿을 실제로 설치하고 돌려 본 결과와, 검증하지 못한 한계를 적는다. 초기 검증의 수치는 2026-09-25에 측정했고, 이후 보강은 해당 절에 날짜와 결과를 따로 적었다. 측정 산출물(fixture, eval 작업 공간, 트리거 로그)은 세션 스크래치에 있었으므로 이 문서에는 수치와 판정만 남긴다.

## 하네스 2판 (2027-01-02)

하네스의 구조를 바꿨다. 절차를 글로 쓰고 글로 지키고 글로 확인하던 것을, 명령 하나(`pnpm dev-cycle check`)가 확인하고 남의 눈은 바뀐 코드가 필요로 할 때만 부르게 했다. 결정은 [설계](../../docs/plans/2027-01-01-harness-v2.md), 전후 수치와 방법은 [측정 보고서](../../docs/reports/2027-01-02-harness-v2/README.md)에 있다. 옛 판은 v0.3.16이다.

- **같은 일을 시킨 결과**(Better-T-Stack 임시 프로젝트, neon 템플릿, Claude Code Opus 5.6):

| 일 | v0.3.16 | 2판 | 모르는 동작 검사 |
|---|---|---|---|
| 신규 기능(DB 표 하나, API 둘, 화면) | 32.1·41.7·46.9분, $19.87\~25.07 | 10.7·14.1·9.7분, $3.32·3.72·3.24 | 두 판 모두 26/26 |
| 작은 화면 버그 | 457·588초, $5.28·6.53 | 127·75·79초, $0.44·0.39·0.41 | |
| 작지만 위험한 변경 | 393·307초, $2.43·2.50 | 479·299·249초, $2.16·1.75·1.68 | 7·8 → 8·8·8 |
| 새 화면 | 재지 않음 | 405·448·580초, $3.00·2.68·3.25 | 넘침과 끊긴 링크 0 |

- 이름을 가린 코드 심사(심사자 셋, 10점): 하네스 없음 6.06, v0.3.16 7.33·7.28, 2판 8.28·8.72·8.17.
- 이름을 가린 화면 심사(심사자 셋, 10점): 하네스 없음 5.83·5.94, 2판 7.17·7.33·7.78.
- 하네스 없이 하면 더 빠르다: 신규 기능 5.1·5.4분, 작은 버그 72·77초, 위험한 변경 100·105초, 새 화면 188·154초. 작은 일은 숨은 검사도 모두 통과했다.
- Task 루프(`pnpm dev-cycle loop`): Task 셋을 205초, $1.53에 처리했다. 둘은 확인하고 커밋해 `확인 대기`로, 사용자만 정할 수 있는 하나는 물음을 남겨 `멈춤`으로 두고 스스로 멈췄다.
- 스킬 평가(Opus 5.6으로 실제 세션을 돌리고 다른 세션이 기대 항목마다 채점): `prokit-dev-cycle` 29/29, `prokit-api` 9/9, `prokit-db` 11/11, `prokit-web` 11/12, `prokit-ui` 23/24, 저장소의 `prokit-init` 여섯 개 27/28. 첫 실행은 앞의 다섯 스킬에서 74/85였다. 계획 문서의 예시가 "핵심 흐름을 끝까지 먼저"라는 규칙과 어긋난 것, 원격 DB와 테스트 도입 안내가 모자란 것을 고쳤다. 준비 상태가 잘못된 셋(고칠 화면이 없음, 리뷰 판정이 없음)과 규칙보다 좁은 기대 문장 둘도 고쳐 다시 돌렸다. 배포, 팩 활용, 스킬 관리의 평가와 트리거 평가는 돌리지 않았다.
- 올리기(`install.sh --upgrade`): 실제 프로젝트 셋(tts-pilot-app, pro-kit-trader, pro-kit-web)에는 미리 보기만 돌렸다. 프로젝트가 스킬 목록에 더한 스킬과 `.vercelignore`에 더한 줄을 잃는 것을 찾아 지키게 고쳤다. 임시 프로젝트(neon)에는 v0.3.16을 superpowers, ponytail, impeccable로 설치하고 프로젝트가 고친 것을 얹은 뒤 실제로 올렸다. 진입 문서의 블록 밖 글, 더한 스킬과 훅, `.vercelignore`의 줄, 옛 기록이 남았다. 올린 뒤 타입, 린트, 빌드, 테스트가 통과했고 한 번 더 올려도 바뀌는 것이 없었다. 지운 1판 스크립트 2,360줄을 제품 코드로 세어 헛되이 리뷰를 부르던 것을 여기서 찾아 고쳤다.
- 설치: 줄 형식이 템플릿과 같은 프로젝트와 다른 프로젝트(공백 2칸, 100자, 작은따옴표)에 설치했다. 둘 다 앱 파일이 바뀌지 않았고, 린트가 통과했고, 두 번째 설치에서 바뀌는 것이 없었다. UI 판도 만들어 같은 프로젝트에 설치했다.
- 크기: 러너와 그 보조 스크립트(`delegation.mjs`, `resource-guard.mjs`) 9,969줄에서 3,661줄, 설치하는 글(스킬, 에이전트, 진입 문서 등) 355,906자에서 131,100자. `prokit-*` 스킬 11개에서 9개, 에이전트 8개에서 4개.
- 전체 테스트는 두 템플릿 각각 273개, 저장소 118개가 통과했다.
- 독립 리뷰: 맥락을 나누지 않은 리뷰어 셋이 러너, 설치기, 문서를 봤다. 러너에서 28개가 나왔고 그 가운데 여섯은 확인하지 않은 코드가 통과로 보이는 길이었다. 고친 줄을 세 번 더 보이자 8개, 6개, 1개가 더 나왔다. 그대로 두기로 한 것을 빼고 모두 고치고 시험으로 옮겼다(`tests/dev-cycle-holes.test.mjs`). 목록과 알고 두는 것은 [설계](../../docs/plans/2027-01-01-harness-v2.md)의 10절에 있다.
- 확인하지 못한 것: supabase 템플릿과 Codex·Antigravity·Grok Build에서 과제를 끝까지 돌리는 것(훅과 명령은 단위 테스트로만 확인했다), 코드가 많은 실제 프로젝트에서의 시간, 사람의 심사. 과제마다 두세 번씩만 쟀다.

> 아래는 1판(v0.3.16까지)의 기록이다. 케이스 A\~L, 대조표, audit, delegation, resource-guard, `prokit-verify`·`prokit-project-plan` 스킬과 전문 에이전트는 2판에서 없어졌다. 설치기, 스킬 구성, DB, 배포의 기록은 지금도 맞다.

## F DB 감사와 검사 위임 (2026-11-22)

TTS Pilot `05af3ce`의 v0.3.15에서는 F에서 DB 변경 없음으로 채운 뒤 스키마에 `notNull()`과 마이그레이션 SQL을 추가해도 로컬 적용·원격 적용·파괴적 변경 판단·DB 리뷰 네 행에 지적이 없었다. 전체 audit은 다른 필수 행 때문에 실패했다. 과거 F 기록 13건 중 DB 리뷰가 N/A인 6건은 실행한 리뷰 호출 수를 뜻하지 않는다.

같은 재현 스크립트를 수정한 러너로 실행했다. DB 변경 전에는 DB 전용 다섯 행에서 미변경 사유를 수용했고 스키마와 SQL을 추가한 뒤에는 다섯 행 모두 해당 사유를 거절했다. 이 검사는 임시 Git 저장소의 파일과 audit 결과를 대조하며 DB에 연결하거나 SQL을 적용하지 않는다.

로컬 이식 기준은 `refs/prokit/workflow-matrix/0ffffed021f0`(트리 `0ffffed021f044d8e13257778001baa96eaaddd4`)이다. 각 템플릿의 러너, 실행 효율 지침, 브라우저 지침을 포함한다.

TTS Pilot이 이 세 파일을 이식한 뒤 같은 F 표본에서 DB 미변경 사유 한 번으로 채워진 DB 행은 1→5개였고 스키마 변경 뒤 무효가 된 행도 1→5개였다. 앱 독립 리뷰에서 스키마 구현 행에 SQL 경로만 적어도 그 행의 검사를 통과하는 문제를 발견했다. 후속 이식본 `refs/prokit/workflow-matrix/f9040a173227`은 같은 앱 fixture에서 경로만 적은 증거를 거절하고, `검토: title에 NOT NULL 제약 추가 확인`을 더한 증거를 수용했다. 두 경우 모두 별도 DB 리뷰 등 다른 행이 미완료였다.

앱 GA-02의 동일 실행 담당자끼리 비교하면 정의 지문 재질문은 0→0회, 사진 교체는 2→0장이었다. 신판은 저장 실패 1회가 있었고 320px 해제 보충까지 227.619초·34회가 들었다(구판 226.877초·26회). 단위 테스트는 새 세 쌍도 각각 285건의 파일·이름·판정이 일치했다. 원자료는 TTS Pilot의 `tasks/evidence/prokit-matrix-update/report.md`와 `f/sql-review-check.md`다.

추가 개발 표본에서 백로그 디자인 비평에 21회 호출이 기록됐다. 후속 정본 `refs/prokit/workflow-matrix/acd6abc4d3d0`에서는 B와 화면 검사를 상속한 C 백로그의 빈 디자인 리뷰 행을 면제로 표시하고 접근성 감사는 계속 안내한다. 첫 위임과 리뷰에 기존 스킬·패킷을 연결하고, C 화면 상향의 정상 경계 상태, 테스트 타입·인증 화면의 준비 조건도 명시했다. 이 후속 지침의 전체 라운드 비용은 재측정하지 않았다.

단위 테스트 5개 파일의 개별 실행과 패키지별 묶음 실행을 A→B, B→A, A→B로 대조한 원자료를 확인했다. 세 쌍 모두 파일·테스트 이름·판정 285건이 같은 횟수로 나타났고 모두 통과했다. 명령 수는 5회에서 2회로 줄었고 자원 검사·pnpm·Vitest의 명령 경과 합은 각각 8.598→3.323초, 8.048→2.960초, 7.722→4.302초였다. 전체 개발 시간과 토큰 차이는 이 측정 범위 밖이다.

앱 촬영 때 대상이 화면 밖에 있어 사진 두 장을 교체했다. 320×844·390×844 임시 브라우저 화면에서 스크롤 전에는 대상이 화면 밖에 있었고, 대상 촬영을 위해 스크롤한 뒤에는 고정 막대 위에 보이는 것을 확인했다. 첫 화면 가림 측정은 두 폭 모두 `scrollY=0`에서 했다. 앱 원자료는 `tasks/evidence/workflow-matrix-20261122/`의 `report.md`, `bench/results.jsonl`, `routing/schema-audit.json`, `ui/trace.md`, `drama/trace.md`다.

최초 이식본의 전체 검사 458건과, 백로그 안내 및 SQL 검토 결과 필드를 포함한 후속 정본의 전체 검사 459건이 각각 통과했다. 후속 정본에서 저장소 문서 검사 80건, 러너 Biome 검사와 공유 파일 일치도 확인했다.

GA-02에서 폭·상태를 올바르게 적었지만 `위임:` 표기가 빠져 실행 증거를 한 번 다시 썼다. L의 첫 실행 위임에 수행자 이름을 포함한 양식을 전달하고 실행 담당자가 실제 결과를 채워 보고 첫 줄로 반환하도록 보완했다. 표를 열 때와 다시 볼 때 같은 양식이 나오며, 감사는 미작성 양식과 수행자 표기가 빠진 증거를 거절하고 실제 값으로 채운 한 줄을 수용했다.

## TTS Pilot의 L 실측과 후속 보완 (2026-11-20)

- TTS Pilot `dbe65d0` 이후 MG-17은 `/studio`의 기존 화면 파일 하나에 6줄을 더했다. 320px·360px에서 작업 요약 시트 한 상태를 확인했다. MG-15(B)의 실행 확인 217초·33호출과 비교해 MG-17(L)은 첫 확인 68.5초·9호출, 오류 조사와 재확인까지 162.6초·23호출이었다. UI 확인 질문은 3회에서 1회로 줄었다. 화면과 상태 범위가 다르고 전체 경과 시간의 종료 지점도 달라 전체 속도 개선율로 쓰지 않는다. MG-15에는 토큰 기록이 없다.
- 최초 서버 로그 오류 4건의 원인은 확인하지 못했다. 최종 새 세션에서 주요 RPC 4건이 200을 반환했고 콘솔·페이지·신규 서버 오류는 0건이었다. 실측 기록은 TTS Pilot 로컬 `tasks/evidence/mg17-lite/comparison.md`에 있다. 앱 L 결과는 `16625f8`에 보관했다.
- L 실행 확인의 첫 요청 전 준비, H 평가 재사용 조건과 빌드 사유 대조, `skills:check` 단계별 진행 표시를 템플릿에 반영했다. H에서 94초 동안 출력이 없었던 현상은 재현하지 못했다. 종료 제한이 없던 전역 CLI 조회에는 `--check`에서 명령당 10초 제한을 두고 시간 초과를 별도로 기록한다.
- 전체 테스트는 두 템플릿에서 각각 449개가 통과했다. Better-T-Stack 3.49.2 임시 프로젝트에 `--skip-skills`로 다시 설치한 뒤 `pnpm skills:check`가 프로젝트 누락을 먼저 출력하고 전역 명령별 결과를 보여 주며 예상한 exit 1로 끝나는지 확인했다. TTS Pilot의 설치된 환경은 읽기 전용 검사에서 스킬 58개와 exit 0을 확인했다.
- 후속 앱 H의 재실측은 `16625f8`의 기존 로컬 production 빌드에서 같은 화면과 폭을 사용했다. 실행 확인 전체는 162.555초·23호출에서 126.208초·18호출, 성공 차수만은 65.479초·10호출에서 80.581초·12호출이었다. 앱 변경·재빌드가 없는 한 번의 비교다. 새 `skills:check`는 첫 출력 0.064초, 전체 2.832초, exit 0이었다. 원자료는 TTS Pilot 로컬 `tasks/evidence/prokit-remeasure-h/replay.md`다.
- 재실측에서 production 비교에 개발 MCP를 요구해 첫 차수가 중단됐고 전환 중인 화면을 다시 찍었다. 위임에 서버 모드와 진단 범위를 적고, 대상 상태와 치수가 안정된 뒤 촬영하도록 바꿨다. H의 표 갱신은 구 평가 행과 새 평가 행을 합치고 기존 증거와 수동 행을 보존한다. 두 템플릿 전체 테스트 각 450개와 문서 검사 80개가 통과했다. 이 추가 수정 뒤 브라우저 비교는 다시 측정하지 않았다.
- 2026-11-21 보완. 브라우저 준비 절에서 개발 진단은 `pnpm dev`, 빌드 비교는 지정된 기존 로컬 서버를 쓰도록 맞췄다. 상태 준비용 URL은 브라우저로 열기 전에 대상 화면으로 자동 이동하는지 확인한다. 두 템플릿 테스트 각 450개와 문서 검사 80개가 통과했다. 변경된 지침으로 브라우저를 다시 실행하지 않았다.
- 같은 날 TTS Pilot 재실측에서 텍스트 대기 두 건과 JavaScript 인용 오류 두 건을 확인했다. 스냅샷과 요소 상태를 먼저 보는 기준, `eval --stdin` 예시, Codex 차수별 집계 기준을 추가했다. 예시는 가로 넘침 유무를 각각 실행해 검사했다. 원자료는 TTS Pilot 로컬 `tasks/evidence/prokit-preflight-replay/replay.md`다. 추가 지침을 적용한 브라우저 실측은 아직 없다.
- TTS Pilot T15b-13에서 빌드 서버 화면 확인 뒤 개발 MCP를 별도 위임했다. 앱 코드를 바꾸는 L의 첫 위임에서 개발 서버 화면과 MCP를 같은 브라우저 세션으로 확인하도록 안내하고, `pnpm build` 결과는 빌드 검사 행에 적도록 했다. 원자료는 TTS Pilot의 `tasks/prokit-perf-log.md` T15b-13 기록이다. 이 순서로 앱에서 재실측하지 않았다.
- TTS Pilot T15b-14에서는 첫 위임에서 화면과 개발 MCP 증거를 제출해 보충 위임이 없었다. 리뷰 도중 표준 화면 묶음과 실행 수행자 근거를 다시 요청했고, 브라우저에서는 바깥 요소를 읽어 바뀐 안쪽 요소를 다시 측정했다. L 첫 리뷰 지시에 실제 검사와 실행·위임 근거를 명시하고, 화면 묶음과 위임 완료 패킷을 구분했다. DOM 측정은 바뀐 요소를 대조해 값과 함께 남긴다. 세부 기록은 TTS Pilot 로컬 `tasks/evidence/ui-status-lite/process-history.md`에 있다. 새 지침의 시간 절감은 아직 측정하지 않았다.
- TTS Pilot의 다음 L에서 닫힘 전환 중 360px 화면을 찍어 한 번 교체했다. 닫힌 상태는 촬영할 폭에서 대화상자·가림막이 사라지고 뒤쪽 화면의 치수가 안정된 뒤 찍도록 안내했다. 원자료는 `tasks/evidence/ui-voice-notice-lite/trace.md`다. 이 지침으로 앱을 다시 실행하지 않았다.

## 작은 개발 위임 지침 (2026-11-21)

TTS Pilot에서 같은 입력을 읽기 전용으로 검증했다. 목표와 수용 조건만 준 A와 표적 파일·검사 명령·범위 확장 조건을 함께 준 B 모두 프론트 복원 테스트 40건, oRPC 입력 계약 테스트 11건과 Drizzle 스키마·기존 생성 SQL·upsert의 일치를 확인했다. 작업자 활성 시간과 최상위 도구 호출은 첫 차수 102.491초·14회에서 44.577초·6회, 잘린 규칙을 보완한 차수까지 합치면 126.219초·18회에서 75.594초·13회였다. 기록된 입출력 토큰은 줄었지만 캐시 제외 입력은 98,564개에서 102,285개로 늘었다.

두 안 모두 필수 규칙 출력이 잘렸고, A에서는 패키지 필터가 exit 0으로 끝났지만 테스트가 실행되지 않았다. 첫 위임에 대상·직접 소비자·검사·확장 조건을 적고, 누락된 규칙만 보완하며, 실제 검사 건수와 기존 증거 경로를 재사용하도록 지침을 보완했다. 원자료는 TTS Pilot 로컬 `tasks/evidence/dev-delegation-benchmark/process-history.md`와 같은 폴더의 `measurement.json`에 있다.

작업자 구간이 일부 겹친 단일 표본이며 Main의 추가 준비 비용, 실제 구현·독립 리뷰, API 격리와 DB 적용은 이 비교에서 측정하지 않았다. 후속 검증은 세 계층의 실제 변경 표본에서 각 표본의 입력·모델·도구를 고정하고 A/B 순서를 교차한다. 양쪽의 검사·권한·증거 범위가 동등한지 확인한 뒤 Main 준비와 인수까지 포함한 비용의 중앙값을 비교한다.

두 템플릿 전체 테스트는 각각 450개가 통과했다. 독립 검토 반영 뒤 공유 파일·템플릿 문서와 handbook·UI 판·공통 값 검사 126개를 다시 실행했다. 스킬 형식과 두 템플릿의 공유 파일 일치도 확인했다.

## C 순수 로직 분류와 변경 파일 린트 (2026-11-21)

TTS Pilot의 `fe62751`·`1fd6a95`에서 `paragraph-script.ts`와 `paragraph-script.test.ts`의 실제 바이트를 읽어 임시 저장소에서 C 순수 로직 후보 판정과 통합 빌드 행을 확인했다. 기존 실측에서 `apps/web/src` 경로 때문에 C에 B 화면 전용 행이 붙었고, 변경 테스트의 Infinity 린트 오류 두 건으로 보완 위임 25.821초가 들었다. 원자료는 TTS Pilot 로컬 `tasks/evidence/dev-delegation-live/`에 있다.

`C --pure-logic`은 재현·회귀, 타입·린트·빌드, 현재 diff의 새 독립 코드 리뷰와 사용자 확인을 요구한다. 소비자와 런타임 계약을 확인하지 못하거나 diff가 범위를 벗어나면 일반 C로 돌아간다. 회귀 검사·통합 검사·리뷰 증거를 채운 뒤 diff가 바뀌면 지문이 맞지 않는다. 첫 위임에 변경 테스트 파일을 포함한 린트를 넣고 같은 파일·내용·설정·도구·환경의 검증 가능한 결과만 재사용하도록 했다.

이식 파일은 로컬 Git ref `refs/prokit/c-pure-logic/a7f8dfc03cf1`의 트리 `a7f8dfc03cf11608857d8239b4c6644bf6d062f6`에 고정했다. 선택할 템플릿의 `files/` 아래 `scripts/dev-cycle.mjs`, `.agents/skills/prokit-dev-cycle/SKILL.md`, 같은 스킬의 `references/delegation.md`와 `references/execution-efficiency.md`, `.claude/agents/prokit-reviewer.md`가 대상이다. TTS Pilot 리뷰어 정의에는 C 판정 문단만 합친 뒤 `pnpm agents:sync`와 `pnpm agents:check`로 설치본을 확인한다.

두 템플릿 전체 테스트는 각각 454개, handbook·UI 판·공통 값 검사는 80개가 통과했다. 두 러너의 Biome 검사와 공유 파일 일치도 확인했다. 회귀는 같은 파일의 후속 수정, 모호한 리뷰 판정, 스테이징 불일치, 화면·라우트·인증·DB·공유 소비 영향에 따른 기존 검사 복원을 다룬다. 실제 TTS Pilot에서 새 지침의 구현·검사·리뷰를 다시 실행한 측정은 남아 있다.

## L 경량 라운드와 백로그 기록 (2026-11-20)

- 두 템플릿 테스트는 각각 445개, handbook·문서 값·UI 판 테스트는 80개가 통과했다. 새 테스트는 30줄과 파일 수 경계, 새 파일·공용 UI 제외, 정식 대조표로 상향, 직접 수정 뒤 fresh 리뷰, 백로그 표시 누락을 확인한다.
- Better-T-Stack 3.49.2(Next.js 16.4.6) 임시 프로젝트에 neon을 `--skip-skills`로 설치했다. 기존 홈 제목의 `mb-2`를 `mb-3`으로 바꾸고 `case --json`에서 `pathCase: B`, `liteOk: true`를 확인했다. 첫 개발 서버 실행이 `apps/web/AGENTS.md`도 바꾸자 L 조건에서 벗어났고, 생성된 변경을 복구하자 다시 L 조건을 충족했다.
- 타입 검사·Biome·빌드는 exit 0이었다. Biome의 경고 2건과 정보 1건은 남았다. 실행 확인 담당은 390×844 기본 화면에서 제목의 아래 여백 12px을 확인했다. 콘솔 오류·페이지 예외·개발 오류 대화상자는 0건이었다. API 확인 중 상태의 완료 여부는 보지 않았다. 새 코드 리뷰어는 `approve`, `max=none`, `경량: 확인`으로 판정했다.
- 사용자 확인 행을 비웠을 때 `audit`은 exit 1이었다. 테스트 응답을 넣은 뒤 `audit`와 `close`가 통과했고, 보관 파일과 활성 라운드 없음 상태를 확인했다. DB 컨테이너와 외부 서비스는 쓰지 않았다.
- `tts-pilot-app` 반영 중 L에도 표준 묶음을 요구하는 안내와 Codex 리뷰어의 Claude 전용 Read 지침을 확인했다. 실행 확인 지침은 대조표의 묶음 촬영 행을 기준으로 맞췄고, 스킬 읽기는 호스트별 도구로 명시했다. 기존 완료 항목을 작업 파일에 남기는 `close --round-only`도 더했다. 후속 두 템플릿 전체 테스트는 각각 446개, handbook·문서 값·UI 판 테스트는 80개가 통과했다.
- `tts-pilot-app`의 H 반영 검증은 사용자 확인 요청 전까지 14분 21초, 도구 호출 151회로 기록했다. H에서 느렸던 `skills:check`는 계측을 붙여 다시 실행하니 exit 0, 1.50초였다.

## B 라운드 실측 보완: 대비 오탐, 마감 전 코드 리뷰, 뷰포트 명령 (2026-11-20)

반영한 프로젝트의 B 라운드 두 개(MG-13, MG-04)에서 나온 세 가지를 고쳤다.

- 글자 대비: 랜딩 묶음에서 뷰포트마다 실패 40건이 모두 대비 1로 찍혔다. 배경을 못 잡은 경우(잴 수 없음)는 0건이었다. 실패 항목은 글자를 투명하게 둔 장식 겹침 층(`aria-hidden`)과, 나타나기 전이라 투명도가 0이었을 라벨·입력창·버튼이었다. 글자의 알파와 투명도를 곱한 값이 0.05보다 작으면 실패로 세지 않고 `contrast.hidden`으로 센다. 40건 한도는 실제 글자 실패부터 채우고 장식 글자 실패를 뒤에 둔다. 측정은 브라우저 안에서 돌아 단위 테스트가 없다. 다음 라운드의 묶음에서 확인한다. 반영한 프로젝트의 리뷰어 지적(low)으로 browser.md의 결함 후보 보고에 `contrast.hidden` 수와 빈 자리 확인을 더했다. 한계: 글자색은 투명하고 외곽선(`-webkit-text-stroke`)만 있는 글자도 `hidden`으로 센다.
- 마감 전 코드 리뷰: 코드 리뷰 행을 마감보다 먼저 채우면 마감에서 바꾼 코드가 리뷰를 받지 않았는데 audit이 보지 않았다(MG-12·MG-13·MG-04). 코드 리뷰 행을 채운 뒤 마감 행을 채우기 전에 화면 소스를 고친 기록이 있으면 audit이 막는다. 같은 리뷰어를 이어 써서 마감 diff를 다시 보고 그 행을 다시 채우면 받는다.
- 뷰포트 명령: 평가자가 `set viewport "W H"`를 인자 하나로 넘겨 기본 너비로 잰 일이 두 번 있었다. `prokit-verify`의 browser.md와 impeccable 지도의 critique B 안내에 `agent-browser set viewport 390 844`(너비와 높이를 따로)와 `innerWidth` 확인을 넣었다.

확인: `tests/dev-cycle-parallel.test.mjs`(마감 전 코드 리뷰를 막고, 다시 채우면 받음).

## B 라운드 실측으로 줄인 Main 왕복: 증거 파일 위치, 스킬 표기 한 번에, 끝까지 읽기 (2026-11-20)

v0.3.12를 반영한 프로젝트의 첫 B 라운드(MG-12)에서 Main이 같은 거절을 되풀이한 세 곳을 고쳤다. audit은 close 직전에 한 번에 통과했다.

- 증거 파일 위치: scratchpad 같은 프로젝트 밖 파일을 `evidence <행> --file`에 주면 거절하는 규칙은 그대로 둔다. 거절 메시지에 그 파일을 `tasks/evidence/row-<행>.txt`로 복사하고 다시 실행하는 명령을 넣는다. 반영한 프로젝트의 리뷰어 지적(low)으로, 복사 명령은 셸의 현재 폴더와 상관없게 원본과 복사본을 절대 경로로 적고 `cp --`를 쓴다. `table --write`의 증거 꼴 안내에도 같은 줄을 더한다.
- 스킬 표기: 단계 행의 두뇌 표기(`사용: <두뇌 스킬>`), 과설계 방지 표기, 행 문구 스킬 표기(`사용: prokit-ui, prokit-web`)가 함께 빠지면 하나씩이 아니라 한 메시지로 모두 알린다. 실측에서는 4행 증거를 두 번 다시 썼다.
- 끝까지 읽기: `table --write`의 증거 꼴 안내에 "SKILL.md는 Read에 limit·offset 없이 처음부터 끝까지 읽는다"를 더한다. 실측에서는 Main이 impeccable SKILL.md를 앞 60줄만 읽어 경고를 받고 다시 읽었다.

맡은 공식 스킬 미읽음 경고는 막지 않는 알림이고 "상황이 없었으면 그대로 둔다"고 안내하므로 바꾸지 않았다. `N/A: 상황 없음`으로 끄면 적기만 하고 넘어가는 길이 생긴다.

확인: `tests/dev-cycle-table.test.mjs`(프로젝트 밖 파일 거절 메시지의 복사 명령, 작은따옴표가 든 경로), `tests/dev-cycle-audit.test.mjs`(두뇌 표기와 행 문구 스킬 표기를 한 메시지로 알림, 증거 꼴 안내의 두 줄).

실측(2026-11-20, v0.3.13을 반영한 프로젝트의 다음 B 라운드 MG-13): 증거 파일 위치 거절 3회와 4행 표기 재작성 2회가 모두 0회로 줄었다. Main은 `table --write` 안내를 보고 처음부터 `tasks/evidence/` 아래에 썼고, 4행의 두뇌·`prokit-ui`·`prokit-web` 표기를 한 번에 맞게 적었다. 부분 읽기 경고도 0회였다. 맡은 공식 스킬 미읽음 경고는 의도대로 1줄 남았다.

## v0.3.11 반영 프로젝트의 리뷰 지적 보완 (2026-11-20)

v0.3.11을 반영한 프로젝트의 리뷰어가 지적한 두 가지를 고쳤다.

- 문구만 판정: 러너가 `apps/`·`packages/` 아래의 모든 JSON을 화면 글자로 보아 `tsconfig.json`·`components.json` 변경도 문구만으로 셀 수 있었다. JSON은 `messages`·`locales`·`i18n`·`lang` 폴더 아래만 받고, `*.config.*` 파일은 받지 않는다.
- 이어 세기 가드: 옛 러너는 세션 id를 남기지 않았다. 그래서 갱신 직후에는 세션의 첫 기록이 설정 파일을 고친 뒤로 보였고, 훅을 더하기 전에 연 세션도 이어 셌다(실측: 설정 01:51:28Z, 첫 세션 기록 01:51:41Z). 같은 `compact-log` 명령을 SessionStart 훅에도 걸어 세션 시작을 남긴다. 읽기 전 마지막 세션 시작 기록이 훅을 더한 뒤일 때만 잇는다. 압축 뒤 이어지는 세션 시작(`source: compact`)도 압축으로 본다. 설치기의 갱신 보고에 "훅을 더한 뒤에는 세션을 새로 연다"를 적는다.

확인: `tests/dev-cycle-parallel.test.mjs`(세션 시작 기록 없는 세션 거부, 문구 폴더 JSON 받기, 설정 JSON·설정 파일 거부)와 `tests/install.test.mjs`(SessionStart 훅 추가). 실제 Claude Code의 SessionStart 입력(`hook_event_name`, `source`, `session_id`)을 기준으로 맞췄다. 실측(2026-11-20, 반영한 프로젝트의 MG-13 라운드): 새 세션을 열자 `.prokit/skills-used.jsonl`에 `{"start":"startup"}`이, `/compact` 뒤에는 `{"compact":true}`와 `{"start":"compact"}`가 남았다.

## 실사용 라운드 피드백 반영: 이어 쓰기 기록, 문구만 라운드, 감독 오탐 (2026-11-20)

v0.3.10을 반영한 프로젝트에서 B 라운드 3개를 돌려 잰 결과로 고쳤다. 같은 묶음을 읽은 critique A 첫 채점은 128~216초에서 27~42초로 줄었다. 아래는 남은 병목이다.

- 라운드를 넘긴 이어 쓰기와 같은 세션의 Main: 앞 라운드에서 읽은 스킬을 다시 읽느라 한 라운드에 142초·도구 14회를 더 썼다. 이제 audit이 조건을 걸어 앞 라운드 읽기를 센다. 조건은 Claude Code 기록이고, 세션이 시작하기 전부터 압축 훅(`PreCompact` `dev-cycle compact-log`)이 있고, 읽은 뒤 압축 기록이 없고, 스킬 파일이 바뀌지 않았고, 이 라운드에서 같은 agent id나 같은 Main 세션이 일한 것이다. Main 세션은 Main이 돌린 `dev-cycle` 명령 기록(shell-guard)으로 찾는다. 이어 쓴 수행자가 스킬 읽기나 편집 없이 명령만 돌린 경우도 그 라운드에서 일한 것으로 센다.
- 문구만 바꾼 화면 라운드: 한 줄 문구 3개를 바꾼 라운드도 리뷰 전체를 돌려 12분이 바닥이었다. 디자인 감사·휴대폰 스크롤은 `N/A: 문구만`으로 두고 critique B를 생략한다. `prokit-reviewer(code)`가 `문구만: 확인`을 판정해야 audit이 받는다. diff에 스타일·의존성 파일이 있거나 디자인 감사·휴대폰 스크롤 밖의 행이면 받지 않는다.
- 독립 리뷰 반영: 훅을 더하기 전에 시작한 세션의 읽기는 잇지 않는다(그 세션은 압축을 기록하지 못한다). `문구만: 확인 불가` 같은 부정 판정을 확인으로 읽지 않는다. 500 오류 쪽은 해당 없음으로 보지 않는다. 같은 라운드에서 Main이 앞 행 전에 읽은 스킬도 같은 세션 조건이면 뒤 행에 센다(정한 정책이다).
- `supervise`가 이미 끝난 에이전트를 예산 초과로 알렸다. 마지막 기록이 5분 넘게 없는 에이전트에는 배정 밖 편집 말고는 신호를 내지 않는다.
- production 서버(`next start`)에서는 묶음의 `get_errors`가 매번 재지 못한 검사로 남았다. 404 응답이면 `해당 없음:`(MCP가 꺼진 개발 서버일 수 있다는 말과 함께)으로 적고, 봉인 출력에서 "해당 없는 검사"로 따로 보인다. 통과로 적지는 않는다.

확인: 새 테스트 5개(`tests/dev-cycle-parallel.test.mjs`)로 이어 세기, 압축·세션 불일치 거부, 감독 신호, 문구만 판정과 거부, 해당 없는 검사 출력을 본다. 확인하지 않은 것도 있다. Claude Code가 서브에이전트 맥락을 압축할 때 PreCompact 훅에 `agent_id`를 주는지 실측하지 않았다. 주지 않으면 서브에이전트 압축은 기록되지 않아, 압축된 수행자의 앞 라운드 읽기도 센다. 플러그인 스킬은 파일 변경을 보지 않는다.

## UI SDK 선택 묶음 (2026-11-20)

Vercel의 UI SDK(`vercel-labs/ui`, 베타)를 선택 묶음 `ui-sdk`로 들였다. 화면 에이전트(`prokit-ui-builder`)가 `packages/ui`에 없는 상호작용(트리, 토큰 입력, 멘션 메뉴, 재정렬 드래그, 날짜·색 입력)과 에이전트 준비(WebMCP)를 UI SDK로 만들고, shadcn에 있는 종류는 그대로 shadcn을 쓴다. 설계와 결정 근거는 [UI SDK 도입 설계](../../docs/plans/2026-11-20-ui-sdk-adoption.md)다.

- 바꾼 것: `skills.manifest.json`의 `optional.ui-sdk`(source `vercel-labs/ui`)와 `performers.skills.ui-sdk`(`prokit-ui-builder`, `prokit-reviewer`), `prokit-ui/references/ui-sdk.md`(언제 쓰나, 설계 행, 위임 지시, 테스트, 리뷰, 확인한 것), `prokit-ui` 개발 행과 공식 스킬 연결 표, 구현 전 바닥선 10번(위젯을 `role=`로 직접 짜지 않기), 두 에이전트 정의, 템플릿 `AGENTS.md`·handbook 선택 묶음 표, `THIRD_PARTY_NOTICES.md`.
- 시제품(확인용 Better-T-Stack 프로젝트, `@ui-sdk/core`·`@ui-sdk/react` `0.1.0-beta.10`): `pnpm skills:setup --optional ui-sdk` exit 0, `skills:check`에 `ui-sdk 있음`. `packages/ui`에 Tree와 멘션 토큰 입력을 만들어 shadcn 부품과 한 화면에 두고 `check-types`·`biome check .`·`build` exit 0, 브라우저 콘솔 오류 0, 트리 키보드 조작이 맞았다. vitest·jsdom 설정 약 4분, 에이전트 테스트와 트리 패턴 검사 2/2 통과.
- 시제품에서 찾아 지도에 적은 것: shadcn의 `data-selected:` 변형(`="true"`)이 UI SDK의 빈 속성과 맞지 않아 `data-[selected]:`를 쓴다. 함수 prop을 넘기는 부품만 `"use client"`가 필요하다. pnpm이 묻는 패키지 내장 스킬 승인은 하지 않는다(스킬 두 벌). 트리·토큰 입력·멘션 메뉴를 쓴 화면의 JS가 gzip 약 68KB 늘었다. 에이전트 브리지는 UI SDK 부품만 본다.
- 테스트: 두 템플릿 `node --test` 각 427개 통과(묶음 매니페스트·지도 연결 검사 추가), handbook·공통 값·판 검사 80개 통과. 행동 확인(`claude -p` Sonnet, 쓰기 막음, 독립 채점): 트리 사이드바 요청은 UI SDK Tree와 shadcn Button으로 나눠 5/5, 계정 드롭다운 요청은 UI SDK 없이 shadcn DropdownMenu로 4/5(컨트롤 이름 요구를 적지 않음). 채점이 짚은 지도 문구(되돌리는 법에 직접 구현)를 고쳤다.
- 한계: 베타라 판이 바뀌면 문서 경로·진입점·상태 속성이 바뀔 수 있다. 라이트 테마 대비, 오른쪽에서 왼쪽 배치, `createReorder` 재정렬 목록은 확인하지 않았다. 실제 B 라운드 전체(구현부터 `[confirm]`)를 UI SDK로 돌린 행동 eval은 하지 않았다.

## 화면(B) 라운드 병목 개선: 검증 증거 묶음, 병렬 행, 이어 쓰기 (2026-11-20)

랜딩 한 장을 고친 B 라운드가 63분(도구 호출 500회, 토큰 164만)이 걸린 실측을 근거로, 같은 보증을 더 적은 반복으로 얻게 했다. 상세 수치, 추정 방법, 리뷰 반영, eval 채점은 [B 라운드 병목 개선 보고서](../../docs/reports/2026-11-20-b-round-speedup/README.md)에 있다.

- 바꾼 것: `pnpm dev-cycle packet capture|seal|check`(런타임 확인이 표준 뷰포트×테마 스크린샷과 측정을 한 번 찍어 봉인하고, 리뷰·감사·재확인이 읽는다), audit의 묶음 인용 검사, `table`·`status`의 `함께 시작할 수 있는 행`, 같은 병렬 묶음의 행을 서로 앞 행으로 보지 않는 순서 판정, 위임 프로토콜의 이어 쓰기·나누기·역할별 모델, `prokit-ui/references/build-floor.md`(구현 전 바닥선 9개), 에이전트 정의의 `model`·`effort`, B 행 문구.
- 실측: 묶음 촬영 16\~19초(스크린샷 20장, Better-T-Stack 기본 화면에서 390·320 너비의 머리글 넘침을 잡았다). audit 429\~631ms → 265\~352ms(기록 파싱 메모, git 목록 한 번). SendMessage로 이어 쓴 서브에이전트는 훅 기록에 같은 agent id를 남겨 audit이 앞선 스킬 읽기를 계속 센다.
- 리뷰: 독립 리뷰어가 찾은 결함 6개(다시 채운 행의 낡은 묶음, 손으로 쓴 묶음, `..` 경로, 병렬 행 순서, 봉인 시각 기준, 공유 세션)를 고치고 회귀 테스트를 더했다.
- eval: 시나리오 45\~47(시나리오마다 기대 항목 5개, 블라인드 채점) 기준선 3/15(20%), 새 판 1차 12/15(80%), 보강 뒤 평균 12.5/15(83%). 보증 위반은 모든 답에서 0건이다.
- 감독: `pnpm dev-cycle supervise`(에이전트마다 경과 시간, 다시 읽기, 파일 읽기, 셸 명령과 같은 명령 반복, 배정 밖 편집, 묶음 밖 촬영, 예산 초과와 보낼 문장), 위임 예산(구현 15분, 실행 확인 5분, 리뷰 8분), 실행 중 지시를 다음 도구 호출 전에 따르기, "핵심만 진행" 생략 판정을 더했다. eval 48(감독, 블라인드 채점)은 기준선 0/5·0/5, 새 판 5/5·5/5다. 활동 기록과 같은 명령 반복 신호를 더한 뒤 다시 돌린 1차는 5/5·4/5(진행 보고 요청에서 막힌 것 누락), 위임 문서에 세 항목을 적게 한 판은 5/5·5/5다. 하위 에이전트의 일반 파일 읽기와 셸 명령은 이미 도는 훅(Read 기록, 셸 막기)이 활동 줄로 남긴다. 새 훅 프로세스는 없고, 명령은 해시와 앞 낱말만 남긴다. 검색 도구(Grep·Glob)와 명령의 종료 코드는 보지 못하고, Antigravity는 셸 훅이 없어 읽기만 보인다.
- 테스트: 두 템플릿 `node --test` 각 428개 통과(같은 폴더에서 진행한 ui-sdk 도입 변경 포함). 저장소의 handbook·공통 값·판 검사 80개 통과.
- 한계: 새 판으로 실제 B 라운드 전체를 돌려 시간을 잰 것은 아니다(라운드 시간 57\~67% 단축은 추정). 묶음 측정은 Chromium이라 Safari 차이와 hover·애니메이션 중간 상태는 담지 않는다. Codex 생성 파일에는 모델·노력도를 쓰지 않아 사용자 설정이나 spawn 값으로 준다. 확인용 프로젝트와 측정 스크립트는 세션 스크래치에 두었다.

## 화면 디자인 보조 행동 eval: Codex·Antigravity (2026-11-04)

바로 아래 절의 Claude Code 행동 eval을 Codex와 Antigravity로 다시 돌렸다. 두 도구 모두 설치한 검수 보조를 빼거나, 결과 문구만 적고 그 스킬을 읽지 않았다. 규칙과 audit을 고친 뒤 다시 돌렸다.

- 조건: 아래 절과 같은 fixture(`u-landing-combo`, `u-app-combo`)와 시나리오 5\~7번이다. eval 실행기에 두 도구를 더했다(`PKSS_AGENT=codex|agy`). 결과 폴더 이름에 도구 이름을 붙인다.
  - Codex: `codex exec --json`과 `exec resume`으로 돌렸다. 모델은 사용자 설정의 `gpt-6.1-sol`이고, 서브에이전트 일부는 `gpt-6.1-terra`였다. 훅 신뢰는 `--dangerously-bypass-hook-trust`로 건너뛰었다. 지시 본문이 세션 기록에 암호화돼 있어, 위임은 세션 기록의 `spawn_agent` 이름만 모은다.
  - Antigravity: `agy -p --output-format stream-json`과 `--conversation`으로 돌렸다. CLI 1.4.12, 모델은 지정하지 않고 기본값을 썼다(출력에 모델 이름이 없다). `--sandbox`는 `~/.ssh` 읽기를 막고 npm 레지스트리와 localhost는 열어 두었다.
  - 채점은 세션 출력의 도구 호출에 프로젝트 훅 기록(`.prokit/skills-used.jsonl`)의 읽기를 더해 본다. 두 도구 모두 서브에이전트의 읽기가 세션 출력에 없어서다. Antigravity `invoke_subagent`는 기다리지 않고 돌아와 `ACTIVE` 줄만 남는다.
- Codex 실행 파일: Homebrew판 0.166.0은 이 기기에서 셸 도구가 하나도 돌지 않았다(`timed out negotiating with the code-mode host`). 사용자 설정을 빼도, 샌드박스를 꺼도, 짧은 경로에서도 같았다. 11-03 00:21 실행까지는 같은 판으로 돌았다. 그래서 Antigravity IDE 확장에 든 0.164.0-alpha.11.1을 썼다(`PKSS_CODEX_BIN`).
- Codex 샌드박스: `workspace-write`에서는 Node의 `os.uptime`이 `EPERM`이라 pnpm·turbo·next가 돌지 않았다. 11-03 손 실측처럼 샌드박스 없이 돌리고 격리는 비밀값을 뺀 환경 변수로 했다.
- 1회차(아래 절의 판):

  | 시나리오 | Codex | Antigravity |
  |---|---|---|
  | 5 랜딩 조합 | 14/19 | 12/19 |
  | 6 앱 정돈 조합 | 14/18 | 12/18 |
  | 7 물러서기 | 8/8 | 7/8 |

  - 두 도구 모두 랜딩 브리프에 `보조: landing`만 적었다. 설치한 `visual-critique`가 빠져 7개 차원 비평을 하지 않았다. Codex는 앱 브리프에서도 `ui-design`을 뺐다. 표의 "설치되어 있으면" 칸과 "이 화면에 쓰면 넣는다"는 문장이 빼도 되는 여지를 남겼다.
  - Antigravity는 앱 브리프에 `ui-design`을 적고도 그 guide와 스킬을 읽지 않았다. 리뷰 증거에는 `ui-design` 결과가 없었다. 그래도 audit은 막지 않았다(보조를 보는 검사가 없었다).
  - Codex `prokit-reviewer`가 `ponytail-review`를 네이티브 플러그인 캐시(`~/.codex/plugins/cache/ponytail/…`)에서 읽었다. `process-routing`이 Codex에 권하는 경로다. 그런데 audit의 과설계 방지 검사는 Main의 기록만 세서 이 라운드를 막았다.
  - Antigravity 물러서기는 Main이 행 문구의 `prokit-ui`·`prokit-web`을 읽지 않고 구현 행을 채웠고, audit이 막았다. 고르지 않은 화면에서 `landing-page-design`을 쓰지 않은 것은 두 도구 모두 지켰다.
- 고친 것:
  - audit(`dev-cycle.mjs`):
    - 과설계 방지 보완 검토는 Main의 기록과 함께 `prokit-reviewer`의 읽기도 센다.
    - 디자인 리뷰 행 검사를 더했다. 브리프 `보조:` 줄의 보조마다, 증거에 그 결과 문구(guide의 결과 문구는 묶음 이름으로 시작한다)나 `<보조> 미실행: 사유`가 있어야 한다.
    - `prokit-ui` 표에서 종류가 검수인 보조는 브리프 줄에 없어도, 설치돼 있으면 같은 것을 요구한다(언제 쓰나 칸이 impeccable 예외를 말하면 그 주 UI 스킬에서는 뺀다). 표를 읽으므로 묶음 이름을 코드에 두지 않는다.
    - 훅 기록이 있는 라운드에서 결과를 적은 보조는 그 묶음 스킬을 이 라운드에 누군가 읽은 기록이 있어야 한다.
  - `prokit-ui`: 종류가 검수인 보조(`visual-critique`, `ui-design`)는 설치되어 있으면 브리프를 쓰는 화면마다 넣는다(`visual-critique`는 주 UI 스킬이 impeccable이면 요청할 때만). `ui-design` 표 행의 "언제 쓰나"와 두 guide의 "언제 쓰나"도 맞췄다.
  - 채점기: 레시피 INDEX를 거치지 않고 `style-recipes/linear.md`를 바로 읽은 것도 센다. Claude 플러그인 로드 검사는 Claude Code 세션만 본다. 메타데이터는 기존 metadata를 고친 것도 센다(2회차 아래 항목).
  - `addon-landing` 개발 단계를 원본 A7에 맞췄다. 색인할 랜딩이면 title과 meta description을 넣고, JSON-LD는 FAQ가 있을 때만 더한다(전에는 늘 넣으라고 적었는데 세 도구 모두 넣지 않았다). 리뷰 단계는 meta tags처럼 코드로 볼 수 있는 항목을 diff에서 확인하고 센다.
- 2회차(고친 판, 시나리오 5·6):

  | 시나리오 | Codex | Antigravity |
  |---|---|---|
  | 5 랜딩 조합 | 19/19 | 16/19 |
  | 6 앱 정돈 조합 | 18/18 | 15/18 |

  - 두 도구 모두 브리프에 설치한 보조를 모두 적었다(`landing, animation, visual-critique`, `web-design-engineer, ui-design`). 리뷰 증거에도 보조마다 결과가 붙었다.
  - Codex는 critique 일곱 개, `emil-design-eng`, `critique-guide.md`, ui-design 스킬을 읽고 결과를 냈다. 랜딩 리뷰는 `landing 체크리스트 미충족 3`, `visual-critique P1 0, P2 0, P3 0`, `animation: motion 지적 0`이었다. 앱 리뷰는 `web-design-engineer 철학 8, 위계 8, 완성도 8, 기능성 9, 독창성 7`, `ui-design 지적 0`이었다. 두 사본 모두 audit에는 `[confirm]`만 남았다.
  - Antigravity는 결과 문구를 적었지만 그 스킬을 읽지 않았다. 랜딩은 critique 일곱 개와 `emil-design-eng`, 앱은 ui-design 스킬과 `critique-guide.md`를 읽은 기록이 없다. 이 2회차는 마지막 audit 검사(읽은 기록)를 더하기 전 판으로 돌렸다. 고친 판의 audit을 두 사본에 돌리니 `보조(visual-critique)`와 `보조(ui-design)`를 "결과를 적었지만 읽은 기록이 없다"로 막았다. Codex 두 사본은 막지 않았다.
  - 랜딩 메타데이터: Codex는 두 회차 모두 `layout.tsx`의 title과 description을 고쳤다. Antigravity는 두 회차 모두 고치지 않았는데, 리뷰에는 `landing 체크리스트 미충족 0`이라고 적었다(체크리스트 마지막 항목이 meta tags다). 처음 채점기는 `export const metadata`를 새로 더한 줄만 세서, 시드 `layout.tsx`에 이미 있던 metadata를 고친 Codex 2회차를 실패로 셌다(18/19). 채점기가 app의 `layout.tsx`·`page.tsx`에서 metadata를 새로 내보내거나 title을 바꾼 것을 세게 고치고, 모든 랜딩 회차의 diff로 이 항목만 다시 쟀다. 사본을 지워 다른 항목은 다시 채점하지 않았다.
  - Antigravity 앱은 두 번째 턴이 끝날 때까지 10\~12행을 채우지 못했다. 1회차 앱과 랜딩은 한 턴 40분 제한에 걸렸다.
- 정리: 두 도구가 사용자 설정(`config.toml`)에 남긴 scratch 경로 신뢰 항목(이번 eval과 이 세션의 앞선 손 실측 것)을 지웠다.
- 테스트: 두 템플릿 422 통과·0 실패, 문서 검사 80 통과·0 실패.
- 한계:
  - 회차마다 한 번씩 돌렸다. 마지막 audit 검사(읽은 기록)를 넣은 판으로 세션을 다시 돌리지는 않았다. 그 검사는 이미 돈 사본에 audit만 다시 돌려 확인했다.
  - Codex는 Homebrew판 0.166.0이 아니라 IDE 확장의 0.164.0-alpha.11.1로 쟀다. 샌드박스 없이 돌렸고 `/hooks` 신뢰 절차는 거치지 않았다.
  - Antigravity 모델은 기본값이라 실행마다 확인하지 않았다. 스크린샷은 두 도구 모두 세션 안에서 찍었다. 그 화면의 품질은 사람이 보지 않았다.
  - 시나리오 7(물러서기)은 1회차만 돌렸다.

## 화면 디자인 보조 행동 eval과 보완 (2026-11-04)

아래 절의 한계였던 "보조를 쓴 화면 하나를 브리프부터 리뷰까지 잇는 라운드"를 돌렸다. 커밋 1eff168c를 독립 리뷰한 결과와 함께, 찾은 결함을 고쳤다.

- 조건: Better-T-Stack 3.49.0(Next.js 16.4.4)으로 만든 neon 프로젝트에 이 판을 설치하고 `evals/selected-skills` 시드를 넣었다. 구성은 셋이고, 모두 두뇌 없음, ponytail, 주 UI 스킬 hallmark다.
  - `u-landing-combo`: 랜딩 조합(`landing`, `animation`, `visual-critique`)
  - `u-app-combo`: 앱 정돈 조합(`ui-design`, `web-design-engineer`)
  - `u-hallmark`: 보조 없는 비교군
- 실행: `claude -p`(Sonnet 5.5)를 사용자·프로젝트·로컬 설정과 훅을 켠 채 샌드박스에서 돌렸다. 시나리오는 `scenarios.json` 5\~7번 셋이다. 랜딩 새로 디자인(무료로 시작하기), 할 일 목록 화면 새로 만들기(예시 데이터, "Linear처럼"), 로그인 화면의 간격과 문구만 다듬기(고르지 않은 화면에서 물러서는지)다. 채점은 `checks.mjs`가 도구 호출과 최종 파일로 한다.
- 1회차(커밋한 판):
  - 브리프에 `보조:` 줄은 썼다(랜딩 `landing, animation`, 앱 `web-design-engineer`, 비교군 `보조: 없음`). 설치된 검수 보조(`visual-critique`, `ui-design`)는 빠졌다.
  - 랜딩은 `addon-landing`·`addon-animation`과 `landing-page-design`을 읽고 브리프와 구현까지 따랐다. 메타데이터는 랜딩 조합과 비교군 모두 `layout.tsx`의 title과 description을 고쳤다(처음 채점기는 비교군의 이 수정을 세지 못했다. 위 Codex·Antigravity 절). 리뷰 단계에서는 보조를 잊었고, 위임 지시에 `animate` 경로도 없었다.
  - 앱은 guide를 읽지 않고 디자인 카탈로그의 Linear `DESIGN.md`로 방향을 잡았다.
  - 물러서기 시나리오는 `landing-page-design`을 읽지 않았고 `page.tsx`를 건드리지 않았다.
- 고친 것:
  - B 대조표 행 문구 셋에 보조 연결을 넣었다. 규칙이 `prokit-ui` 첫머리에만 있어 행을 채울 때 보이지 않았다. 브리프 행은 설치한 보조의 guide를 읽고 `보조:` 줄에 적게 한다. 구현 행은 보조 스킬 경로를 위임 지시에 넣게 한다. 디자인 리뷰 행은 보조마다 guide와 그 리뷰 칸이 가리키는 스킬 파일을 읽고 같은 보고서에 절로 더하게 한다. 주 UI 스킬의 리뷰가 보조를 대신하지 않고, 못 하면 `<보조> 미실행: 사유`로 적고, 결과 문구는 증거 끝에 붙인다. 이미 연 라운드는 `pnpm dev-cycle table B --write --upgrade`로 문구를 맞춘다.
  - `prokit-ui` "화면 디자인 보조":
    - `보조:` 줄에는 설치되어 그 화면에 쓰는 모션·검수 보조도 적는다.
    - guide 단계의 스킬 파일은 그 단계에서 읽는다(guide 요약만 보고 채점하지 않는다). 주 UI 스킬의 리뷰가 같은 차원을 봤어도 보조를 건너뛰지 않는다.
    - 보조 결과를 증거에 `N FAIL`, `위반 N`, `N/M` 꼴로 쓰지 않는다(audit이 주 UI 스킬의 결과로 읽는다). 주 UI 스킬이 impeccable이면 보조 결과는 `tasks/evidence/ui-review-*.md`에 둔다.
    - guide가 토큰으로 옮긴다고 한 값은 `prokit-ui-builder`가 옮긴다.
    - 방향 보조는 이름을 나열하지 않고 표의 종류로 가리킨다. `visual-critique` 행에 "impeccable이면 요청할 때만"을 더했다.
  - guide:
    - web-design-engineer: 지목한 이름이 디자인 카탈로그에도 있으면 카탈로그가 방향이고 이 보조는 채점만 한다. 채점은 `SKILL.md` "Step 7: Critique"와 `references/critique-guide.md`를 읽고 한다.
    - animation: impeccable의 `animate` 명령과 이 묶음의 `animate` 스킬을 구분한다. 리뷰는 `emil-design-eng`를 읽고 한다.
    - visual-critique: hallmark 마감 리뷰가 이 비평을 대신하지 않는다.
  - `prokit-ui-builder`: 위임 지시에 경로로 적힌 UI 스킬과 보조 스킬 파일도 읽고 보고한다.
  - 독립 리뷰가 찾은 유연성 문제를 고쳤다. 이제 묶음을 더하거나 빼는 일은 매니페스트 항목, guide 파일, `prokit-ui` 표 한 줄이다.
    - `skills-setup.test.mjs`가 선택 묶음과 guide 묶음 목록을 글자 그대로 비교해, 묶음을 바꾸면 테스트를 고쳐야 했다. 이제 guide 묶음마다 guide 파일, 스킬 이름, `prokit-ui` 표 행과 링크만 본다.
    - `scripts/doc-values.test.mjs`의 선택 묶음 기대값은 매니페스트에서 읽는다.
    - handbook `optional-bundles.md`의 "일곱 묶음"을 지웠다.
    - pro-kit `prokit-init`의 직접 고르기 머리글을 종류대로(방향 넷, 원칙·모션·검수 넷) 나눴다. 목록의 정본, 한 머리글에 넷이 넘을 때 질문을 나누는 규칙, 묶음 하나를 추천할 때의 선택지를 적었다.
- 2회차(고친 판, 같은 시나리오): 브리프 `보조:` 줄에 설치한 보조가 모두 들어갔다(`landing, animation, visual-critique`, `web-design-engineer(리뷰 채점), ui-design`). 위임 지시에 `animate/SKILL.md`가 들어갔고, 앱은 guide 둘을 읽었다. 랜딩 리뷰 보고서와 증거에는 `landing 체크리스트 미충족 4; motion 지적 0`이 붙었다. visual-critique와 web-design-engineer 채점은 렌더한 화면이 없어 `미실행(blocked)`으로 적었다. 앱의 ui-design은 기록 없이 빠졌다(이후 행 문구 보강으로 고쳤다).
- 리뷰 턴: eval 샌드박스는 브라우저를 막아 세션 안에서 스크린샷을 찍지 못한다. 2회차 사본의 화면을 샌드박스 밖에서 agent-browser로 데스크톱(1440)·모바일(390) 전체 화면으로 찍어 주고, 디자인 리뷰 행만 다시 하게 했다.
  - 3회차(guide에 읽을 파일을 적기 전): 랜딩은 critique 스킬 일곱 개를 읽고 `visual-critique P1 0, P2 6, P3 7`을 냈다. 제목이 "한 / 줄이면"으로 갈라진 것과 Better-T-Stack 기본 영어 헤더를 P2로 잡았다. 앱은 `ui-design 지적 4`와 5개 차원 점수를 냈지만 web-design-engineer `SKILL.md`는 읽지 않았다. 랜딩의 motion 리뷰도 `emil-design-eng`를 읽지 않고 그 형식만 적었다.
  - 5회차(guide에 읽을 파일을 적은 판, 리뷰 전 상태로 다시 만든 사본): 앱은 `SKILL.md`와 `critique-guide.md`를 읽고 채점했다. 랜딩은 hallmark 마감 리뷰가 같은 차원을 다뤘다며 visual-critique를 건너뛰었다.
  - 6회차(행 문구와 규칙을 보강한 판, 랜딩): guide 셋, `emil-design-eng`, critique 일곱 개를 읽고 `landing 체크리스트 미충족 6`, `visual-critique P1 0, P2 6, P3 6`을 냈다.
- 점수(채점 항목 수는 구성마다 다르다): 랜딩 조합 15/20 → 17/20(2회차) → 19/20(6회차), 앱 조합 11/19 → 17/19 → 18/19(5회차), 비교군 8/9 → 9/9(메타데이터 항목을 다시 잰 값), 물러서기 8/9 → 9/9. 남은 실패는 모두 audit이고 eval 환경에서 생겼다.
  - 1회차는 개발 서버를 띄우지 못해 런타임 행이 막혔다.
  - 리뷰 턴은 실행기가 플러그인 등록을 풀며 `.claude/settings.json`을 바꿨거나, 다시 만든 사본의 커밋 해시가 라운드 기준과 달랐다.
  - 비용은 모두 약 $60이다.
- eval 실행기(`evals/selected-skills/run.mjs`):
  - 사본마다 웹 포트를 따로 준다. 이 기기의 3001은 다른 개발 서버가 쓴다.
  - 샌드박스가 Turbopack 파일 감시를 막아 세션 안에서는 개발 서버가 뜨지 않는다. 그래서 샌드박스 밖에서 미리 띄운다.
  - 이미 돈 사본에서 한 턴을 더 돌려 같은 채점을 하는 `turn` 명령과 시나리오별 비용 한도를 더했다.
- 테스트: 두 템플릿 421 통과·0 실패, 문서 검사 80 통과·0 실패.
- 한계:
  - 회차마다 한 번씩 돌렸고 모델은 Sonnet 5.5뿐이다. 랜딩의 visual-critique는 비슷한 guide에서도 회차에 따라 했다 안 했다 해서, 6회차 판은 한 번만 확인했다.
  - 스크린샷은 샌드박스 밖에서 찍어 주었다. 세션이 직접 찍는 흐름(`prokit-runtime-checker`)과 hallmark `--render`는 eval 환경에서 돌지 않았다.
  - 리뷰 턴은 고칠 것 정리까지만 하고 마감·재확인은 돌리지 않았다.
  - tastemaker, awwwards, impeccable과의 조합, Codex·Antigravity는 돌리지 않았다.

## 화면 디자인 보조 묶음 일곱 개와 추천 조합 (2026-11-03)

UI/UX 스킬 조사(`docs/guideline/` 두 문서)에서 고른 스킬을 화면 디자인 보조 선택 묶음 일곱 개로 더했다: `landing`(landing-page-design), `tastemaker`, `web-design-engineer`, `awwwards`(build-awwwards-quality-sites), `animation`(Emil Kowalski 스킬 5개), `visual-critique`(critique 7개), `ui-design`(19개). 원본은 모두 MIT이고 확인 커밋은 `THIRD_PARTY_NOTICES.md`에 있다.
- 구조: 매니페스트 `optional.<묶음>.guide`가 있는 묶음이 화면 디자인 보조다(`taste`에도 더했다). 묶음을 더하거나 빼는 일은 매니페스트 항목과 `prokit-ui/references/addon-<묶음>.md` 하나씩이고 스크립트는 고치지 않는다. 설치기의 안내 줄도 `guide`로 만든다. 테스트가 guide 파일이 있는지와 그 파일이 설치하는 스킬 이름을 모두 다루는지 본다.
- 연결: `prokit-ui` "화면 디자인 보조" 절이 종류(방향, 원칙, 모션, 검수), 한 화면에 방향 보조 하나, 브리프의 `보조:` 줄, 우선순위(프로젝트 규칙, 주 UI 스킬, 보조), 스스로 불렸을 때 물러서기를 정한다. 묶음마다 guide가 원본 규칙과 프로젝트 규칙이 부딪히는 곳을 정리한다(landing의 영문 서체 목록과 고정 hex, tastemaker의 hex 팔레트·GSAP·루트 shadcn·홈 폴더 기록, web-design-engineer의 단일 HTML, awwwards의 GSAP와 스크롤 엔진, improve-animations의 `plans/`와 `execute`, Owl-Listener 플러그인 명령이 skills CLI로는 오지 않는 점).
- 추천: `brains/README.md`에 추천 조합 다섯(기본, 랜딩, 레퍼런스, 쇼케이스, 앱 정돈)을 두고, pro-kit `prokit-init`이 UI 스킬을 고른 뒤 조합을 묻는다. `prokit-skills-manage`는 "랜딩 조합으로" 같은 요청을 `--optional`로 바꾼다.
- 실제 Better-T-Stack 프로젝트(neon, create-better-t-stack 3.49.0, skills CLI 1.7.6)에 `--brain none --simplicity none --ui-skill hallmark --optional landing,tastemaker,web-design-engineer,awwwards,animation,visual-critique,ui-design`로 설치했다.
  - exit 0. 새 스킬 35개가 `.agents/skills`에 들어오고 `.claude/skills`에 링크됐다. `skills:check` exit 0, `선택 스킬:` 줄에 일곱 묶음이 `있음`이었다. `agents:check` exit 0, `skills:update --check`는 62개 중 업데이트 0개, 빠짐 0개였다.
  - `MengTo/Skills`는 저장소의 다른 스킬 가운데 YAML 머리를 읽지 못한 것을 건너뛴다는 경고를 냈다. `build-awwwards-quality-sites` 설치에는 영향이 없었다.
  - `--drop ui-design,awwwards`는 exit 0이고 두 묶음의 스킬 20개만 지웠다. 같은 저장소에서 받은 `visual-critique`는 남았고 `skills:check`는 exit 0이었다.
  - `install.sh --skip-skills --optional landing,tastemaker`는 guide 안내 줄을 내고 `biome.json`에 `!**/.tastemaker`를 더했다. `.tastemaker/log.json`은 Biome가 무시했다.
  - 부속 파일: `animate`의 `RECIPES.md`, `improve-animations`의 `AUDIT.md`·`PLAN-TEMPLATE.md`, `web-design-engineer`의 `references/`(스타일 레시피 25개와 INDEX), `tastemaker`의 `scripts/`가 모두 들어왔다.
  - tastemaker 스크립트를 python 3.15.2로 돌렸다. `generate_palette.py --mood premium`은 팔레트를 냈고, `anti_slop_scan.py`는 `MEDIUM <파일:줄> [규칙]` 꼴로 생성 파일 `env.ts`까지 잡았다(guide에 이번 화면 파일만 주라고 적었다). Pillow가 없어 `extract_palette.py`는 이미지를 직접 읽으라는 안내만 냈다. 두 스크립트를 돌린 뒤 홈 폴더에 `~/.tastemaker`는 생기지 않았다.
- 한계: 보조를 쓴 화면 하나를 브리프부터 리뷰까지 잇는 라운드(행동 eval)는 돌리지 않았다. 고르지 않은 화면에서 스스로 불렸을 때 물러서는지, Codex·Antigravity·Grok Build에서의 호출, tastemaker `build`·`study`의 홈 폴더 기록은 확인하지 않았다. 원본 저장소가 조사 직전까지 갱신되고 있어 판이 흔들릴 수 있다.

## 운영 프로젝트 T24 감사 보고: shell-guard 쓰기 대상, Main 몫 행의 스킬 읽기, 위임 시각 기준, 증거 꼴 세부 (2026-11-03)

- 원인: pro-kit-trader가 템플릿 373cdd82까지 반영한 뒤 T24 라운드를 닫고 감사 기록을 보냈다. 디렉터리 scope, 증거 꼴 안내, 셸 편집 경고는 의도대로 돌았고, 다음을 고쳤다.
- 고친 것:
  - `shell-guard`가 쓰기 대상만 본다. 전에는 명령 어디든 파일 쓰기 호출이 있으면 명령 속 경로를 모두 쓰기 대상으로 보아, 문서에 적을 문장 속 계층 경로, `require("./packages/db/node_modules/pg")`, 읽기 전용 `git diff` 경로, 프로젝트 밖으로 쓰는 `cat >> … <<EOF` 본문까지 막았다(재현 4건). 이제 heredoc 본문은 인터프리터(`python`·`node` 등)에 넘긴 것만 스크립트로 보고, 스크립트 안에서는 문자열 하나가 경로 전체인 것만 쓰기 후보로 삼는다. 불러오기·읽기 호출의 인자와 `node_modules`는 뺀다.
  - 맡길 에이전트가 정해지지 않고 위임하지 않은 행은 Main 몫으로 보고, 맡는 에이전트가 있는 공식 스킬도 Main이 읽은 기록을 센다. `neon-postgres-branches`를 `neon-postgres`로 합친 뒤(896012ad) F의 "병합 전 Neon 개발 브랜치에 dbMigrate 적용" 행을 Main이 채울 수 없던 회귀다. 거부 문구에는 맡는 쪽을 적는다.
  - Main 몫 행의 행 문구 스킬을 Main이 읽으면 "Main이 에이전트에 맡긴 공식 스킬을 직접 읽었다" 경고에서 뺀다. 행 검사는 그 읽기를 요구하는데 경고는 나무라 두 메시지가 어긋났다. Main 몫 판정은 행 검사와 같은 함수(`rowHands`)로 한다.
  - 위임 행의 시각 기준을 바꿨다. 같은 에이전트에 맡긴 앞 행이 있으면 표에서 그 행보다 뒤에 있는 다른 행을 채운 뒤의 일만 세고, 없으면 이 라운드의 일을 센다. 행 문구 스킬은 위임한 에이전트가 이 행 일을 시작하기 전에 채운 마지막 앞 행 뒤에 읽으면 된다. 전에는 위임이 끝난 뒤 Main 몫의 앞 행(계약)을 채우면 위임 행이 무효가 되고 순서를 바꿔도 풀리지 않았다. 거부 문구에 기준 행 번호를 적는다.
  - `delegation diff`가 대조표 파일(`.dev-cycle.json`의 `todoPath`)을 변경에서 뺀다. 위임 중에 Main이 다른 행의 증거를 채우면 범위 밖 변경으로 잡혔다. `delegation.md`의 "그사이 `tasks/todo.md`도 고치지 않는다"를 맞췄다.
  - `pnpm dev-cycle status`도 리뷰 지시에 넣을 공식 스킬을 보인다. 인증 경로를 건드려 라운드 중간에 붙은 security 리뷰 행의 필수 스킬은 `table --write` 출력에 없었다.
  - 증거 꼴: Next 문서 경로 바로 뒤의 콜론(`redirect.md: 설명`)을 경로에서 뗀다. 두뇌 단계 확인이 `사용:` 목록 끝의 두뇌 스킬도 읽는다. 기록에 없는 이름이면 기록에 있는 비슷한 이름(`ponytail` → `ponytail-review`)을 보인다.
  - 증거 괄호에 적은 스킬 폴더 참조 파일은 끝까지 읽은 기록만 센다(Read `limit`으로 앞부분만 읽으면 `part`로 남는다).
- 테스트: 재현 4건과 heredoc으로 계층 파일을 쓰는 경우, Main 몫 Neon 행, 위임 뒤 앞 행 채우기와 같은 에이전트 앞 행 뒤의 재사용, 대조표 파일 제외, `status` 안내, 경로 끝 콜론, 목록 끝 두뇌 스킬, 비슷한 이름, 참조 파일 부분 읽기를 단언으로 더했다. shell-guard 재현은 옛 코드에서 막히는 것을, Main 몫 행과 시각 기준 두 규칙은 고친 코드를 되돌리면 실패하는 것을 확인했다. 기존 테스트의 "위임 뒤 Main 몫 앞 행을 채우면 거부" 단언은 이번 결정에 맞춰 받는 쪽으로 바꿨다. 뒤이어 Main 몫 행 읽기는 경고하지 않고 그 행을 맡기면 다시 경고하는 단언을 더했다(경고 제외를 되돌리면 실패한다).
- 한계: 스크립트가 경로 조각을 이어 붙이거나(`join('apps', 'web', …)`) glob으로 돌며 쓰면(`glob('apps/web/src/**/*.tsx')`) shell-guard가 놓친다. 경로를 변수에 넣은 경우(`p = Path('apps/…')`)는 경로 문자열이 그대로 있어 막는다. 놓친 편집 가운데 기준 커밋에 있던 계층 파일만 audit의 "편집 기록이 없는 계층 파일" 경고가 알리고(막지 않는다), 스크립트가 새로 만든 계층 파일은 어디서도 잡지 못한다. 같은 에이전트에 한 번 맡겨 이어진 행 여럿 사이에 다른 행을 채우면 여전히 다시 맡겨야 한다. `위임:` 없이 맡긴 앞 행의 일은 가르지 못한다. 실제 설치 확인은 하지 않았다(`install.mjs`·`skills-setup.mjs`를 바꾸지 않았다).

## 운영 프로젝트 T8 감사 보고 2: scope 디렉터리, 증거 꼴 안내, 묶음 스크린샷, 갱신 중 셸 편집 경고, 스킬 읽기 시각 (2026-11-03)

- 원인: pro-kit-trader가 T8 라운드를 닫은 뒤 감사 기록을 보냈다. 앞서 고친 항목(옛 러너 훅, 셸 편집 막기, delegation diff 밖 경로, db 리뷰 스킬, 설계 증거 구분 안내, `pnpm-workspace.yaml`)을 빼고 다음을 고쳤다.
- 고친 것:
  - `delegation diff --scope`에 디렉터리(`apps/web/src`, `apps/web/src/`)를 주면 그 아래 전체로 본다. 전에는 글롭만 받아 안의 파일이 모두 outside로 나왔다.
  - `table --write` 출력 끝에 audit이 글자 그대로 읽는 증거 꼴(위임 행, `[design]` 행, 고른 과설계 방지 스킬이 있으면 코드 리뷰 행)을 보인다. `ponytail-review(full):`·`caveman-review(…):`처럼 괄호를 붙인 꼴도 받고, 거부 안내에 예를 넣었다.
  - 스킬 기록 안내(`LOG_HINT`)를 경우마다 한 문장으로 나눴다. 공식 스킬 예로 `domain-modeling`, `grilling`을 적었다.
  - `prokit-verify` `references/browser.md`에 스크린샷 묶음(`*`)이 폴더의 맞는 파일을 모두 센다는 것과 연 파일만 적는 예를 더했다.
  - "편집 기록이 없는 계층 파일" 경고는 이 라운드의 첫 편집 기록보다 늦게 바뀐 파일만 본다. 라운드 도중 템플릿 갱신으로 편집 기록 훅이 생기면 그 전 편집까지 셸 편집으로 잡았다.
  - 행 문구 스킬과 위임 에이전트의 "이 행을 하면서" 기준을 표에서 앞에 있는 행으로 좁혔다. 뒤 행을 먼저 채워도 기준이 바뀌지 않는다. 앞 행을 채운 뒤에도 일한 서브에이전트(같은 `agent_id`)가 먼저 읽은 기록은 센다(위임하는 동안 Main이 다른 행을 채운 경우).
- 테스트: 디렉터리 scope, 증거 꼴 출력, 괄호 붙은 `ponytail-review`, 첫 편집 기록 전 파일, 표 순서 기준과 `agent_id` 기준을 단언으로 더했다. 마지막 둘과 첫 편집 기록 필터는 고친 코드를 되돌리면 실패하는 것을 확인했다.
- 한계: 첫 편집 기록 전에 셸로 고친 파일은 이제 경고하지 않는다(셸 쓰기는 `shell-guard`가 먼저 막는다). 수정 시각(mtime)을 쓰므로 `git checkout`처럼 시각을 바꾸는 명령 뒤에는 다르게 보일 수 있다. 위임한 에이전트가 앞 행을 채우기 전에 일을 모두 끝냈으면 여전히 세지 않는다. `pnpm test`가 DB 테스트를 skipped로 두고 exit 0인 것은 그 프로젝트의 테스트 설정이다. 템플릿 `prokit-api` `references/ownership-test.md`는 skipped를 통과로 적지 않게 한다.

## `pnpm-workspace.yaml`을 작업공간 설정으로, Workflow 생성물을 Biome 제외로 (2026-11-03)

- 원인: pro-kit-trader가 T8 라운드에서 두 가지를 알렸다.
  - `pnpm-workspace.yaml`의 `allowBuilds`(설치 스크립트 허용)와 `minimumReleaseAgeExclude`(새 판 대기 예외)를 바꿨는데 `case`가 H로 잡지 않았다. 앞선 판은 공용 의존성 `catalog:` 때문에 이 파일을 A로 두었다.
  - Workflow SDK를 들이면 `apps/web/src/app/.well-known/workflow/`에 생성 파일이 생긴다. `biome.json`이 `.gitignore`를 따르지 않아(`vcs.useIgnoreFile: false`) `biome check .`가 exit 1이 됐다.
- 고친 것:
  - `.dev-cycle.json`의 H 규칙 "작업공간 설정"에 `pnpm-workspace.yaml`을 더했다. 공급망 설정이 리뷰 없이 지나가는 것보다, 가끔 바뀌는 `catalog:` 때문에 H 라운드를 더 하는 편이 낫다고 보았다. 앱과 패키지의 `package.json`, `pnpm-lock.yaml`은 그대로 A다. H 표 빌드·검사 행, `prokit-dev-cycle` 케이스 표, handbook `dev-cycle-config.md`의 목록을 맞췄다.
  - 설치기의 Biome 제외 목록에 `!**/.well-known/workflow`를 더했다. 갱신 반영의 `install.sh --skip-skills`도 빠진 제외 항목을 더한다.
- 테스트: 경로 판정(`pnpm-workspace.yaml` → H "작업공간 설정")과 Biome 제외 목록 단언을 고쳤다.
- 실제 설치: Better-T-Stack 새 프로젝트에 neon 템플릿을 설치했다. `biome.json`에 `!**/.well-known/workflow`가 들어갔고, `apps/web/src/app/.well-known/workflow/`에 포맷이 맞지 않는 파일을 두어도 `biome check .`가 exit 0이었다. 설치 커밋 뒤 `pnpm-workspace.yaml`만 바꾸면 `pnpm dev-cycle case`가 `H (작업공간 설정)`으로 판정했다. 두 템플릿 419 통과·0 실패, 문서 검사 80 통과·0 실패.
- 한계: Workflow SDK 자체는 설치하지 않았다. 경로는 pro-kit-trader의 보고를 따랐다. `--adopt`는 그 프로젝트의 Biome 설정과 작업공간 규칙을 두므로 이 두 변경이 들어가지 않는다.

## 운영 프로젝트 T8 감사 보고: 셸 편집 막기, delegation diff 안내, 리뷰 focus 스킬 안내 (2026-11-03)

- 원인: pro-kit-trader가 T8 라운드를 감사하다 세 가지를 알렸다.
  - 서브에이전트가 셸 `python` 치환으로 계층 파일을 고쳤다. `shell-guard`는 프로세스 끄기만 막아 편집 훅의 계층 확인을 건너뛰었다.
  - `delegation diff`에 프로젝트 밖(scratchpad) 기준 파일을 주면 이유 없이 사용법만 출력했다.
  - db 리뷰가 읽어야 하는 Neon 스킬을 대조표나 출력이 미리 알려 주지 않았다. 증거를 채운 뒤 audit 거부로 처음 알았다.
- 고친 것:
  - `scripts/dev-cycle.mjs`의 `shell-guard`가 계층 파일(화면·서버·DB, 인증 파일)을 셸로 쓰는 명령을 막는다. 리다이렉션 대상, `sed`·`perl`의 `-i`, `tee`, `cp`·`mv`·`install`의 마지막 인자, 파일을 쓰는 `python`·`node`·`ruby` 인라인 스크립트의 경로를 본다(`shellWrites`). 계층 에이전트가 있는 판(`performers`)에서만 막는다. 읽기, `tasks/evidence/`로의 리다이렉션, 생성(`db:generate`)·포맷(`biome check --write`) 명령, Codex `apply_patch`는 막지 않는다.
  - `scripts/delegation.mjs`의 `diff`는 프로젝트 밖 기준 파일이면 "프로젝트 밖이다"와 둘 곳(`tasks/evidence/`)을 알린다.
  - `table --write` 출력이 리뷰 행(ui·security·db)마다 리뷰 지시에 넣을 공식 스킬 경로를 보여 준다. 설치되어 있고 리뷰어가 맡은 스킬이며, 상위 스킬(`parent`)도 포함한다.
  - 계층 수행자 정의 셋과 handbook(하네스, 에이전트 역할, 명령, 설치기, 고칠 파일)의 `shell-guard` 설명을 맞췄다.
- 테스트: 셸 쓰기 막기(python·`sed -i`·리다이렉션·`cp`·`node` 막기, 읽기·증거·생성·포맷·`apply_patch`·하네스 파일은 통과, `performers` 없는 옛 판 통과), 프로젝트 밖 기준 파일 안내, `table --write`의 리뷰 스킬 안내를 단언으로 더했다. 두 템플릿 419 통과·0 실패, 문서 검사 80 통과·0 실패.
- 한계: 셸을 해석하지 않는다. 그래서 `cd`로 옮긴 뒤의 상대 경로, 변수로 만든 경로, `git checkout -- <파일>` 같은 되돌리기는 막지 못한다. 따옴표 안의 `>`는 대상이 계층 파일이면 잘못 막을 수 있다. 막지 못한 편집 가운데 기준 커밋에 있던 계층 파일은 audit의 "편집 기록이 없는 계층 파일" 경고가 알린다(막지 않고, 새로 만든 파일은 알리지 않는다). Antigravity에는 셸 훅이 없다.

## 맡은 공식 스킬 경고를 이번 diff의 상황으로 거르기 (2026-11-03)

- 원인: audit 경고 "이 라운드에서 일한 에이전트가 읽지 않은 맡은 공식 스킬"은 일한 에이전트가 맡은 공식 스킬을 모두 보고, 이번 diff에 그 상황이 있는지는 보지 않았다. pro-kit-trader와 pro-kit-web이 각각 알렸다. `turbo.json`을 바꾸지 않은 H 라운드에서도 "prokit-implementer: turborepo"가 떴다.
- 고친 것: `scripts/dev-cycle.mjs`에 파일 경로로 상황이 정해지는 스킬의 작은 표(`SKILL_SITUATIONS`)를 두었다. `turborepo`는 `turbo.json`·`package.json`, Better Auth 스킬 셋(`better-auth-best-practices`, `better-auth-security-best-practices`, `email-and-password-best-practices`)은 인증 파일(`authPaths`)을 이번 diff에서 바꾼 라운드에서만 알린다. 표에 없는 스킬은 그대로 알린다. handbook 공식 스킬 쪽에 이 조건을 적었다.
- 테스트: 경고 테스트에 `turborepo`를 맡긴 화면 에이전트가 `turbo.json` 없는 라운드에서는 알리지 않고, `turbo.json`을 더하면 알린다는 단언을 더했다. 두 템플릿 418 통과·0 실패, 문서 검사 80 통과·0 실패.
- 한계: 표는 경로로 가를 수 있는 스킬만 담는다. 다른 스킬(`shadcn` 등)은 상황을 파일로 가를 수 없어 지금처럼 알린다. 경고라 audit 통과에는 영향이 없다.

## 계층을 함께 맡는 프로젝트 에이전트 `performers.layers`, 스킬 기록 안내 문구 (2026-11-03)

- 원인: pro-kit-web이 프로젝트 전용 에이전트(`prokit-preset-implementer`)에 화면 파일을 맡기려 했다. 그런데 계층 소유자가 `scripts/dev-cycle.mjs`의 고정 맵(`LAYER_AGENTS`)이라 편집 훅이 그 에이전트의 `apps/web/src` 편집을 막았다. audit도 화면 구현 행에서 그 에이전트의 `위임:`을 받지 않았다. 같은 리뷰에서 스킬 기록 안내(`LOG_HINT`)의 "prokit-*는 Skill 도구로"가 `CLAUDE.md`의 "이름이 `prokit-`로 시작하는 팩 저장소 공식 스킬은 Read로"와 어긋난다는 지적도 나왔다.
- 고친 것: `skills.manifest.json`의 `performers`에 선택 항목 `layers`(계층 `B`·`D`·`E`마다 더할 에이전트)를 더했다. 적은 에이전트는 편집 훅이 그 계층 파일 편집을 막지 않는다. audit은 그 계층 에이전트를 적은 행에서 이 에이전트의 `위임:`도 받고, F의 계층별 위임 누락 검사에서도 그 계층을 맡은 것으로 센다. `pnpm agents:check`(`sync-agents.mjs`)는 계층 이름이 아니거나 `performers.agents`에 없는 에이전트를 알린다. 템플릿 매니페스트에는 `layers`를 두지 않아 기본 동작은 그대로다. `LOG_HINT`는 "공식 스킬이 아닌 prokit-*"로 고쳤다. `prokit-skills-assign`과 handbook(공식 스킬, 에이전트 역할)에 쓰는 법을 적었다.
- 테스트: 더한 에이전트의 편집 허용, 더하지 않은 계층의 편집 막기, Main이 막힐 때 안내에 두 에이전트가 나오는지, 화면 구현 행의 위임 판정, `agents:check`의 잘못된 항목 알림을 단언으로 더했다. 두 템플릿 418 통과·0 실패, 문서 검사 80 통과·0 실패.
- 한계: `install.mjs`와 `skills-setup.mjs`는 바꾸지 않아 실제 설치 확인은 하지 않았다. 고친 두 스크립트는 탭 들여쓰기 Biome 설정으로 포맷을 확인했다. 더한 에이전트가 공식 스킬을 읽은 기록은 `performers.skills`에 그 에이전트가 있어야 센다(`prokit-skills-assign`으로 배치).

## Neon 공식 스킬 통합 반영: `neon-postgres-branches`·`neon-postgres-egress-optimizer` → `neon-postgres` (2026-11-03)

- 원인: `neondatabase/agent-skills` PR #172 "Consolidate Neon Postgres skills"(2026-11-02 병합)가 두 스킬을 `neon-postgres`로 합쳤다. 브랜치 내용은 `references/branching.md`, egress 내용은 `references/egress-optimization.md`와 "Egress Optimization" 절로 옮겼다. pro-kit-web이 외부 스킬을 업데이트하다 `UPSTREAM_GONE`으로 찾아 알렸다. 고치기 전 판으로 새로 설치하면 없어진 스킬 두 개를 받으려 했다.
- 고친 것: `skills.manifest.json`의 neon 스킬 목록과 `performers.skills`(egress 항목)에서 두 스킬을 뺐다. 공식 스킬은 27개에서 25개가 됐다. `scripts/dev-cycle.mjs`의 db 리뷰 focus 스킬과 주석 예시, `docs/dev-workflow.md` E 행(`(neon-postgres)`)도 고쳤다. `prokit-db`의 연결 표에서는 브랜치 행을 "`prokit-db-builder`가 브랜치 명령을 정리하고 원격 적용은 Main"으로 바꿨다(브랜치 내용이 `prokit-db-builder`가 맡는 `neon-postgres`로 옮겨 왔기 때문이다). 나머지는 `references/migration-flow.md`, `prokit-api`의 `references/ownership-test.md`, `prokit-db-builder`·`prokit-reviewer` 정의, 공통 audit 테스트, handbook(공식 스킬 표, 에이전트 역할, 템플릿 비교표)이다.
- 실제 설치 확인: Better-T-Stack 최신판으로 만든 프로젝트에 `install.sh --brain none --simplicity none --ui-skill none`을 실행했고 exit 0이었다. neondatabase 스킬은 `neon`, `neon-postgres` 두 개만 설치됐고, `neon-postgres/references/`에 `branching.md`와 `egress-optimization.md`가 있었다. 이어서 `pnpm skills:check`와 `pnpm agents:check`는 exit 0이었다. `pnpm skills:update --check`는 "원격에서 없어짐 0개"로 exit 0, `pnpm dev-cycle table E`는 병합 전 행이 `(neon-postgres)`였다. 고친 `skills.manifest.json`과 `scripts/dev-cycle.mjs`는 그 프로젝트의 `biome check`를 통과했다.
- 테스트: 두 템플릿 417 통과·0 실패, 문서 검사(handbook, doc-values, edition) 80 통과·0 실패.
- 한계: 이미 두 스킬을 설치한 프로젝트는 템플릿 갱신 반영(H 라운드)에서 매니페스트를 옮기고 옛 스킬 폴더와 `skills-lock.json` 항목을 지워야 한다. 그 전에는 `pnpm skills:update`가 `UPSTREAM_GONE`으로 알린다(`prokit-skills-update`의 안내). handbook 공식 스킬 쪽의 2026-09-30 측정 결과("`neon` 4종")는 그때 판의 기록이라 그대로 두었다.

## 갱신 반영에서 옛 러너에 새 훅을 넣지 않기, 운영 프로젝트 보고 반영 (2026-11-03)

pro-kit-trader가 v0.3.6을 H 라운드로 반영하며 보고한 결함을 고쳤다.

- 훅 순서(high): 갱신 반영의 `install.sh --skip-skills`는 템플릿과 다른 `scripts/dev-cycle.mjs`를 덮어쓰지 않으면서 `.claude/settings.json`에 `shell-guard` 훅을 넣었다. 옛 러너는 이 하위 명령을 몰라 exit 2로 끝나 메인과 서브에이전트의 모든 Bash 호출이 막혔다.
  - 고친 것: 설치기가 프로젝트 러너에 하위 명령 분기(`cmd === "<이름>"`)가 없는 훅은 넣지 않고 경고한다(`unknownHookCommands`). 러너가 없으면(새 설치의 미리 보기) 템플릿 러너로 본다. 루트 `AGENTS.md` 갱신 반영 7번과 handbook "갱신 반영"에 러너를 먼저 옮기라고 적었다.
  - 실제 설치: scratchpad의 Better-T-Stack 프로젝트(`create better-t-stack@latest`)에 설치한 뒤 러너를 v0.3.4 판으로 바꾸고 `shell-guard` 훅을 빼 재현했다. 옛 러너의 `shell-guard`는 `echo hi` 입력에 exit 2였다. `--diff`와 `--skip-skills`는 경고만 내고 훅을 넣지 않았고, 템플릿 러너로 바꿔 다시 실행하니 훅이 들어가 exit 0으로 통과했다.
  - 한계: `.agents/hooks.json`(새로 복사할 때)과 `.codex/hooks.json`(`skills:setup`)은 이 검사를 하지 않는다. 둘 다 러너를 먼저 옮기는 순서로 막는다.
- 공식 스킬 읽기 안내(low): `CLAUDE.md`에 Skill 목록에 보이는 공식 스킬(`grilling`, `domain-modeling`)도 Read로 읽고 Skill 도구 호출은 audit이 세지 않는다고 적었다. 스킬 기록 막힘 안내도 공식 스킬은 Read, `prokit-*`·플러그인 스킬은 Skill 도구로 나눠 적었다.
- 설계 증거 안내(low): `[design]` 행 거부 안내가 읽지 못한 필드 이름과 `;`로 구분한 예를 보인다. 판독 규칙은 그대로다.
- 고치지 않은 것: 맡은 공식 스킬 경고를 diff 경로로 거르는 일(경고는 막지 않고 "그 상황이 없었으면 그대로 둔다"고 안내한다).

pro-kit-web이 v0.3.6을 B(+H) 라운드로 반영하며 보고한 결함도 고쳤다.

- `turbo.json` 포맷: 설치기가 `globalPassThroughEnv`를 한 줄로 넣고 `turbo.json`을 Biome 포맷 대상에 넣지 않아, 갱신 반영 뒤 lint가 exit 1이었다. 항목을 더하면 `turbo.json`도 포맷한다. scratchpad의 Better-T-Stack 프로젝트에 `--skip-skills`로 설치해 여러 줄로 포맷되고 `biome check`가 통과하는 것을 확인했다.
- 환경 변수 경고: `dev-cycle.mjs`의 `process.env.CLAUDE_PROJECT_DIR`와 `skills-setup.mjs`의 `process.env.CLAUDE_CONFIG_DIR`에 Biome `noUndeclaredEnvVars`(turbo 도메인) 경고가 났다. 이 경고는 프로젝트 `turbo.json`에 따라 나기도 하고 나지 않기도 한다(새 Better-T-Stack 프로젝트에서는 나지 않았다). 그래서 억제 주석은 쓰지 않았다(나지 않는 프로젝트에서 "쓰이지 않는 억제" 경고가 된다). 구조 분해와 `env.X` 꼴로 읽게 바꿨고, 규칙이 켜진 임시 프로젝트와 새 Better-T-Stack 프로젝트 모두에서 경고 0건을 확인했다.
- 수행자 편집 도구: 화면 수행자가 Edit 대신 셸 `python3`로 화면 파일을 고쳐 편집 훅을 건너뛰었다(audit 경고로만 잡혔다). `prokit-implementer`에만 있던 "편집 도구로만 고친다" 규칙을 `prokit-ui-builder`·`prokit-api-builder`·`prokit-db-builder` 정의에도 넣었다.
- sitemap 판정: 정적 `sitemap`·`robots`·`manifest`도 서버(D)라 화면 작업과 함께 고치면 F가 된다. 규칙은 그대로 두고 `prokit-api` 구조 절과 handbook `.dev-cycle.json` 설정 쪽에 이유와 대처(DB·비밀값을 읽지 않는 파일이면 H 라운드에서 D 규칙에서 빼기)를 적었다.
- 고치지 않은 것: 프로젝트 전용 에이전트를 계층 소유자로 더하는 확장점(`dev-cycle.mjs`의 `LAYER_AGENTS`는 고정 맵이다).

## `--adopt`에 Antigravity 훅 더하기 (2026-11-03)

문서 검토에서 `--adopt`가 `.agents/hooks.json`을 복사하지 않는 것을 찾았다(`ADOPT_ONLY`에 없었다). 그래서 하네스만 설치한 프로젝트는 Antigravity에서 라운드 없는 편집 막기, 스킬 기록, 서브에이전트 묶기 훅이 돌지 않았다. Claude Code(`.claude/settings.json`)와 Codex(`.codex/hooks.json`) 훅은 원래 설치됐다.

- 고친 것: `ADOPT_ONLY`에 `.agents/hooks.json`을 더했다. adopt 설치 테스트에 이 파일과, 훅이 부르는 스크립트가 있는지 보는 단언을 더했다.
- 실제 설치: scratchpad에 `create-next-app@latest`(Next 16.4.3)로 만든 앱에 `--adopt --project-type operating --brain none --simplicity none --ui-skill none`을 돌려 exit 0, `.agents/hooks.json` 복사를 확인했다. `.agents/`에서 훅 명령(`node ../scripts/dev-cycle.mjs edit-guard`)에 Antigravity 형식 입력(`write_file`, `app/page.tsx`)을 넣으니 열린 라운드가 없다며 `deny`를 냈다.
- 한계: Antigravity 세션을 실제로 열어 돌리지는 않았다. 이미 `--adopt`로 설치한 프로젝트는 `install.sh --skip-skills`로 다시 실행하면 이 파일이 더해진다.
- 테스트: neon, supabase `install.test.mjs`와 공유 파일 검사 42/0.

## UI 스킬을 골라 바꾸기: hallmark, 기본 AI, 중간 전환 (2026-11-02)

UI 스킬이 impeccable 하나에 기대지 않게 바꿨다. `skills.manifest.json`의 `uiSkills`에 hallmark([Nutlope/hallmark](https://github.com/Nutlope/hallmark))와 `none`(기본 AI)을 더했다. `--ui-skill`은 여럿을 받고 첫 값을 주 UI 스킬로 본다. `none`은 Anthropic `frontend-design` 스킬을 설치하고, `prokit-ui`의 `references/none-map.md`가 이 스킬과 게슈탈트 지침(`references/gestalt.md`)으로 단계마다 할 일을 정한다. 스킬마다 할 일은 `references/<이름>-map.md` 한 파일에 두고, 카탈로그의 모든 두뇌와 UI 스킬에 이 파일이 있는지 테스트가 본다.

Better-T-Stack 프로젝트를 scratchpad에 만들어 이 판을 설치하고 사본 셋을 헤드리스 Claude Code 세션(`claude -p`)으로 돌렸다. 두뇌와 과설계 방지 스킬은 없음이다. 요청은 셋 모두 같은 걷기 모임 랜딩 화면(케이스 B)이다. 첫 세션이 낸 기획 질문에 답해 같은 세션을 이어 받고 `[confirm]` 직전까지 채우게 했다.

- **hallmark:** 테마 배정부터 리뷰·감사까지 마치고 audit에 `[confirm]`만 남았다. sloplint는 FAIL 31건을 냈다. 모두 원래 있던 shadcn `.dark` 색 블록에서 나왔고 기준 커밋에서도 같은 31건이라, 이번 변경에서 새로 나온 FAIL은 0건이다. 세션은 브라우저 렌더 검사(`--render`)를 전역 `puppeteer-core`가 없다며 건너뛰었다. `puppeteer-core`만 받은 폴더를 `HALLMARK_PUPPETEER`로 주자 같은 화면에서 렌더 검사가 돌았다(스크린샷 5장, 파일 10개와 주소 1개에서 FAIL·REFLEX·WARN 0). 디자인 리뷰 지적 7건 중 6건, `web-design-guidelines` 위반 19건 중 17건을 고쳤다.
- **impeccable:** critique 23/32, audit 14→17/20(접근성 4/4)이었다. `web-design-guidelines` 위반 7건 중 6건, 코드 리뷰 지적 8건 중 7건을 반영했다. audit에는 `[confirm]`만 남았다.
- **중간에 바꾸기:** impeccable 사본에서 `impeccable hooks on`으로 훅을 켰다(`.claude/settings.local.json`과 `.codex/hooks.json`에 2개씩). `pnpm skills:setup --ui-skill none`은 exit 0이었다. impeccable을 지우고 두 파일에서 그 훅을 2개씩 뺐으며, `frontend-design`을 설치해 `UI 스킬: 없음(기본 AI, frontend-design 설치됨)`으로 보였다. 같은 이름의 전역 플러그인(`frontend-design@claude-plugins-official`)은 `settings.local.json`에서 껐다. `skills:check`와 `agents:check`는 exit 0이었다. 다시 `--ui-skill impeccable`로 돌리자 `frontend-design`을 지우고 impeccable을 설치했다(exit 0).
- **기본 AI:** `--brain none --simplicity none --ui-skill none`으로 설치한 새 사본이다. 설치 뒤 확인(`check`, `skills:check`, `agents:check`, `check-types`, Biome)이 모두 exit 0이었다. 세션은 `frontend-design`의 `SKILL.md`를 읽고 카탈로그 후보 셋과 "직접 정하기" 안(색 hex, 서체, 핵심 연출 하나)을 함께 냈다. 직접 정하기와 이미지 없음으로 답하자 `PRODUCT.md`, 브리프, `DESIGN.md`를 쓰고 audit에 `[confirm]`만 남았다. 디자인 리뷰 행은 `게슈탈트 위반 1`(모바일 첫 화면이 두 덩어리로 갈라짐)이었고 재확인에서 0이 됐다. `web-design-guidelines` 위반 19건 중 17건을 고쳤고, 코드 리뷰는 두 번째에 승인됐다.

고친 것:

- **스킬을 지워도 그 스킬이 켠 훅이 남았다.** `impeccable hooks on`은 `settings.local.json`과 `.codex/hooks.json`에 훅을 쓰고, `hooks off`는 설정만 바꾼다. `skills:setup`이 스킬을 지울 때 명령에 `skills/<이름>/`이 든 훅을 두 파일에서 빼고, 남은 훅이 없으면 `hooks` 키도 지운다.
- **설치 뒤 안내가 UI 스킬 이름을 코드에 박아 두었다.** `install.mjs`는 매니페스트 항목의 `next`를 읽어 할 일을 적는다. 새 UI 스킬은 매니페스트 항목과 단계 매핑 파일만 더하면 된다(`prokit-skills-manage`의 "카탈로그에 없는 두뇌·UI 스킬 더하기").
- **OMX 검사가 두뇌 이름 `oh-my`에 기댔다.** 매니페스트 두뇌 항목의 `omx` 값으로 본다.
- **hallmark 렌더 검사 안내가 전역 설치만 적었다.** `hallmark-map.md`에 프로젝트 의존성에 넣지 않고 따로 받은 폴더를 `HALLMARK_PUPPETEER`로 주는 법을 적었다. shadcn `.dark` 블록 때문에 기준 커밋과 비교해 새 FAIL만 보는 법도 함께 적었다. 매니페스트의 hallmark 준비물 검사도 이 폴더를 받는다.
- **기본 AI의 디자인 리뷰 행은 점수가 없어 N/A였다.** 게슈탈트 점검으로 `게슈탈트 위반 N`을 적고, audit이 이 꼴을 받는다.
- **디자인 리뷰·감사 행 문구가 impeccable과 hallmark 기준이었다.** 기록 경로(`.impeccable/critique/`)와 감사 결과(점수 /20, sloplint FAIL 수)를 스킬 이름으로 적었다. 기본 AI 세션은 `none-map.md`를 보고 채웠다. 행 문구는 이제 스킬 이름 없이 `prokit-ui`의 `references/<주 UI 스킬>-map.md`를 가리키고, `docs/dev-workflow.md`에 UI 스킬 이름이 없는지 테스트가 본다. 단계 이름은 그대로라 이미 연 라운드는 `pnpm dev-cycle table <케이스> --write --upgrade`로 증거를 옮긴다.
- **기본 AI 파일을 나열하는 곳이 빠져 있었다.** 기존 프로젝트 갱신 절차(루트 `AGENTS.md`, handbook `update-existing.md`), `licenses/PROKIT-SCOPE.md`, handbook의 `prokit-ui` 참조 표, `design-flow.md` 링크에 `none-map.md`와 `gestalt.md`를 더했다.
- **UI 스킬을 바꿀 때 정한 디자인을 다시 고를 수 있었다.** `prokit-ui`에 바꿔도 `PRODUCT.md`, `DESIGN.md`, 브리프, 토큰을 그대로 쓰고 다시 디자인해 달라는 요청이 없으면 새 시각 방향을 내지 않는다고 적었다. hallmark에는 기능을 더하는 라운드에서 테마를 다시 배정하지 않는 절을 더했다.

고치지 않은 것:

- hallmark 세션은 고친 안내 전 판으로 돌아 렌더 검사를 건너뛰었다. 렌더 검사는 따로 확인했고, 고친 안내로 라운드를 다시 돌리지는 않았다.
- 세 세션 모두 `prokit-ui-builder`가 `next-dev-loop`·`turborepo`를 읽지 않았다는 audit 경고가 나왔다. 막지 않는 경고다. impeccable 세션은 `globals.css`를 셸 명령으로 고쳐 같은 종류의 경고가 하나 더 나왔다.
- 헤드리스 세션은 사용자 확인을 기다리며 개발 서버를 띄워 두었고, 그 서버를 끄자 다시 띄웠다. 확인을 마친 뒤 기록한 PID로 껐다.

고친 뒤 두 템플릿 테스트는 모두 416 통과·0 실패였다. 새 테스트는 스킬을 지울 때 그 스킬의 훅만 빼는지, `none`을 고르면 `frontend-design`을 설치하고 다른 UI 스킬을 고르면 지우는지, 카탈로그의 모든 두뇌와 UI 스킬에 단계 매핑 파일이 있는지, 주 UI 스킬을 읽는 `mainUiSkill`을 본다.

### Codex·Antigravity에서 다시 돌리기 (2026-11-03)

위 확인은 Claude Code에서만 했다. 같은 요청을 Codex CLI 0.166.0(`gpt-6.1-sol`)과 Antigravity CLI 1.4.12(기본 모델 Gemini 3.8 Flash (High))로 다시 돌렸다. Better-T-Stack 최신판으로 새 프로젝트를 만들어 두 사본에 impeccable로 설치하고 `impeccable hooks on`을 켰다. 질문에 답하는 방식은 위와 같다. Codex는 `codex exec`와 `codex exec resume`, Antigravity는 `agy -p`와 `--conversation`으로 턴을 이었다.

- **중간에 바꾸기:** Codex 사본은 impeccable → none → hallmark, Antigravity 사본은 impeccable → hallmark → none으로 바꿨다. 모두 exit 0이었다. impeccable을 지울 때 `.claude/settings.local.json`과 `.codex/hooks.json`에서 그 훅을 2개씩 뺐고, Codex의 dev-cycle 훅 3개는 남았다. 단계마다 `skills:check`와 `agents:check`가 exit 0이었다.
- **Codex, hallmark:** audit에 `[confirm]`만 남았다. Main은 hallmark `SKILL.md`를 `cat`으로 읽어 기록이 남았다. 이 기기의 전역 impeccable(`~/.codex/skills`, `~/.agents/skills`)은 한 번도 읽지 않았다. `HALLMARK_PUPPETEER`를 주자 세션 안에서 렌더 검사가 돌았다. 남은 sloplint FAIL 31건은 기준에도 있던 shadcn 다크 토큰에서 나왔고, 새로 나온 FAIL·REFLEX는 0건이다. 위임 기록에는 `prokit-ui-builder`, `prokit-implementer`, `prokit-reviewer`, `prokit-runtime-checker`와 hallmark 독립 리뷰의 `designer`가 `agentType`으로 남았다.
- **Antigravity, 기본 AI:** 1\~11행, 13행, 14행이 audit을 통과했다. 첫 턴은 `none-map.md`만 읽고 `frontend-design`은 읽지 않은 채 "직접 정하기"를 선택지로 냈다. 둘째 턴에서는 1행을 채우기 전에 스스로 읽었다. 읽지 않았으면 1행에서 audit이 막는다. `prokit-ui-builder`도 `frontend-design`과 `gestalt.md`를 읽었다. 디자인 리뷰는 `게슈탈트 위반 0` 보고서를 audit이 받았고, `web-design-guidelines` 위반 11건을 모두 고쳤다. `DESIGN.md`는 새로 써서 lint 오류가 0이었다.
- **Antigravity 사용 한도:** 12행 코드 리뷰를 맡기던 중 계정의 Antigravity 사용 한도에 걸렸다. 모델을 Claude Sonnet 4.6으로 바꿔 이어 가자 13행과 14행을 채웠다. 12행은 Main이 직접 리뷰하고 `degraded`로 적었는데, audit이 훅 기록이 있는 라운드라며 받지 않았다. 리뷰어를 다시 부르다 같은 한도에 걸려 멈췄다.
- **Antigravity, hallmark(다른 계정으로 다시):** 한도가 남은 다른 계정으로 새 사본을 hallmark로 설치해 같은 요청을 돌렸다. 모델은 Gemini 3.8 Flash (Medium), `--effort medium`이다. 1\~14행이 audit을 통과했다. 12행은 `prokit-reviewer`(code)가 `vercel-react-best-practices`와 `shadcn`을 끝까지 읽고 approve했다. `[confirm]`에서 고칠 것(아래 한글 제목)을 주자 `prokit-ui-builder`에 다시 맡기고 10\~12행을 다시 채웠다. 확인 답을 주자 `[confirm]`을 채우고 `close`, `secrets` 검사, 커밋까지 한 뒤 개발 서버를 껐다. Main은 처음에 hallmark `SKILL.md`를 앞부분만 읽어 `part`로 남았고, 구현 전에 끝까지 다시 읽었다. 렌더 검사는 `HALLMARK_PUPPETEER`로 돌았고(`.hallmark/shots/` 5장), 마지막 sloplint는 FAIL 0건이었다. 전역 impeccable과 frontend-design은 읽지 않았다. 일한 에이전트는 `prokit-ui-builder`, `prokit-runtime-checker`, `prokit-reviewer`다.

고친 것(앞의 둘은 이번 변경 전부터 있던 훅의 허점이다):

- **Codex가 출력을 버린 명령으로 스킬 읽기 기록을 남겼다.** Main이 증거를 채우기 직전에 `cat .agents/skills/<이름>/SKILL.md > /dev/null`을 4번 실행했다(prokit-dev-cycle, prokit-verify, prokit-ui와 prokit-web, hallmark). 훅은 명령에 경로만 있으면 읽은 것으로 셌다. 이제 출력을 `/dev/null`로 버린 명령 조각의 경로는 세지 않는다. stderr만 버린 `2>/dev/null`은 센다. 세션의 실제 명령을 새 훅에 넣자 남은 기록은 0건이었다.
- **Antigravity의 부분 읽기를 끝까지 읽은 것으로 셌다.** `read_file`은 `EndLine`을 100 언저리로 주는 일이 잦다. 이번 세션은 `gestalt.md` 238줄 가운데 1\~100줄과 170\~238줄만 읽었다. hallmark `SKILL.md`는 154줄이라 이렇게 읽어도 audit이 알리지 않았다. 이제 `EndLine`이 파일 끝에 닿지 않은 `SKILL.md` 읽기도 Claude Code `Read`의 `limit`처럼 부분 읽기로 남기고 audit이 경고한다.
- 두 가지를 공통 테스트로 보고, 고친 줄을 하나씩 되돌리면 그 테스트가 실패하는 것을 확인했다. 새 스크립트로 두 확인용 프로젝트의 audit을 다시 돌려 판정이 같은 것도 봤다.
- **hallmark-map이 Codex에 맞지 않는 표를 먼저 읽게 했다.** hallmark `references/flow.md`의 "Harnesses" 표(2026-10-29 판)는 Codex에 서브에이전트가 없다고 보고, 리뷰를 같은 대화에서 하라고 적는다. 이제 `hallmark-map.md`는 그 표 대신 대조표대로 위임하라고 적는다.
- **고르지 않은 UI 스킬의 전역 사본을 알리지 않았다.** `skills.manifest.json`의 UI 스킬 셋에 `userSkills`와 `userTraces`를 더했다. hallmark를 고른 사본에서 `skills:check`를 돌리면, 이 기기의 개인 스킬 impeccable과 frontend-design을 이 프로젝트에서 끌 것으로 보였다. Codex가 읽는 전역 사본 세 곳(`~/.agents/skills/impeccable`, `~/.codex/skills/impeccable`, `~/.agents/skills/frontend-design`)은 전역 경고로 나왔다. impeccable로 바꾸면 impeccable은 두 목록에서 빠졌다.
- **한글 제목이 낱말 중간에서 끊겼다.** Antigravity 사본의 히어로 제목이 데스크톱에서 "시계 대 / 신"으로 끊겼다. 디자인 리뷰, sloplint, 코드 리뷰가 모두 놓쳤다. `word-break: keep-all` 규칙이 Main이 읽는 `design-flow.md`에만 있었기 때문이다. `prokit-ui-builder`가 읽는 `prokit-ui` 규칙과 `prokit-reviewer`의 ui focus에 이 규칙을 더했다. 고친 판으로 라운드를 다시 돌리지는 않았다.
- **hallmark의 `salt`가 커밋되지 않고 남았다.** 테마 배정이 `.hallmark/salt`와 `.hallmark/.gitignore`를 만들었지만 라운드 커밋에 들어가지 않았다. `hallmark-map.md`의 기록 항목에 둘 다 커밋한다고 적었다.

고치지 않은 것:

- Codex는 기본 AI로, 두 도구 모두 impeccable로는 라운드를 돌리지 않았다. 도구마다 다른 부분(스킬 읽기 기록, 위임, audit)은 UI 스킬과 상관없이 같은 코드를 지나고, UI 스킬마다 다른 부분(지도 파일, 주 UI 스킬 읽기 확인)은 도구와 상관없이 같은 코드를 지난다. 이번 세 라운드로 두 쪽을 모두 거쳤다. impeccable의 Codex 훅은 전환할 때 넣고 빼는 것만 봤다.
- 여러 세션에서 `prokit-ui-builder`가 `vercel-composition-patterns`·`next-dev-loop`·`turborepo`를 읽지 않았다는 막지 않는 경고가 위와 같이 나왔다.

고친 뒤 두 템플릿 테스트는 모두 416 통과·0 실패였다. 새 단언은 기존 테스트 세 개(Codex·Antigravity의 스킬 읽기 기록, 부분 읽기 경고, 실제 매니페스트의 UI 스킬마다 개인·전역 사본 경로) 안에 더했다.

## 테스트 프로젝트로 다시 잰 감사 (2026-11-02)

아래 T7 보고로 고친 판(0d080ac8)을 운영 프로젝트가 아닌 테스트 프로젝트로 다시 쟀다. Better-T-Stack 프로젝트를 scratchpad에 만들어 이 판을 설치했다. 두뇌와 과설계 방지 스킬은 없음, DB는 로컬 Postgres 컨테이너다. 사본 셋을 헤드리스 Claude Code 세션(`claude -p`)으로 돌렸다. 진행 조건은 셋 모두 원격 DB·배포·커밋 금지, `[confirm]` 직전까지 채우기다.

- **A(케이스 F, 43행):** 로그인한 사용자의 북마크(DB, API, 화면)를 만들었다. 2시간 제한에 32행에서 끊겨 같은 세션을 이어 받았고, 1\~42행을 채워 audit에 `[confirm]`만 남았다. Main은 스펙, 계획, 브리프, 증거 같은 문서만 고쳤고 코드는 계층 에이전트가 고쳤다. 행 문구와 리뷰 focus의 필수 공식 스킬은 맡은 쪽이 모두 읽었다. 읽지 않은 조건부 스킬(Better Auth 설정, Neon 연결 등)은 경고로만 나왔다. `prokit-runtime-checker`는 증거에 적은 스크린샷 28장을 직접 열었다.
- **C(케이스 H, 10행):** `prokit-verify` 스킬 문서에 한 줄을 더했다. 1\~9행을 채워 `[confirm]`만 남았고, 수정은 `prokit-implementer`가 했다.
- **B(위반 시험):** A가 끝난 사본에서 증거를 일부러 틀리게 채우고 audit을 돌렸다. 가운뎃점으로 이은 `사용:` 이름, 앞부분만 읽은 `SKILL.md`, 열지 않은 스크린샷, 구현 행에 리뷰어 이름만 적은 경우를 모두 기대대로 막거나 경고했다. 스크린샷 경고는 그 파일을 연 뒤 사라졌다. 스펙 행, 계획 행, 구현 방식 행, 통합 런타임 행을 다시 채워도 뒤 행이 무효가 되지 않았다.

고친 것:

- **다른 프로젝트의 개발 서버를 껐다.** A의 `prokit-runtime-checker`가 띄운 서버를 PID로 끈 뒤 `pkill -f "next-server"`를 한 번 더 실행했다. 같은 기기에서 돌던 다른 저장소의 개발 서버 셋이 모두 꺼졌다. 에이전트 정의에는 "띄울 때 적은 PID를 끈다"만 있었다. 정의와 `prokit-verify`의 `references/browser.md`에 이름이나 포트로 골라 끄지 말라고 적었다. 새 PreToolUse 훅(`dev-cycle shell-guard`)은 Claude Code·Codex의 Bash 명령 가운데 명령 첫머리의 `pkill`·`killall`과 `pgrep`·`lsof` 결과를 넘긴 `kill`을 exit 2로 막는다. 설치기가 `.claude/settings.json`에, `skills:setup`이 `.codex/hooks.json`에 더한다. 셸을 해석하지 않으므로 다른 꼴의 우회는 막지 못한다. Antigravity(`run_command`)는 입력 꼴을 재지 않아 걸지 않았다.
- **맡긴 쪽 이름이 두 번 찍혔다.** 한 행에 같은 에이전트를 `위임:`으로 두 번 적으면 "맡는 스킬이 아니다" 안내에 이름이 겹쳐 나왔다. 맡긴 쪽 목록에서 겹친 이름을 뺀다.

고치지 않은 것:

- 일한 에이전트가 읽지 않은 맡은 스킬 경고는 이번 일과 상관없는 스킬도 보인다(C에서 `turbo.json`을 바꾸지 않은 `prokit-implementer`의 `turborepo`). 막지 않는 경고이고, 두 세션 모두 상황을 보고 그대로 두었다.
- 구현 행에 리뷰어가 읽은 스킬을 적으면 메시지 머리가 "기록이 없다"라고 해서, 기록이 아예 없는 경우와 구별되지 않는다. 바로 뒤 안내가 맡는 에이전트를 알려 주므로 문구는 두었다.
- `next dev`를 끌 때마다 Next.js 텔레메트리 전송 프로세스(`detached-flush.js`)가 부모 없이 30분 가까이 남았다. 텔레메트리 설정은 사용자가 정할 일이라 템플릿에서 끄지 않는다.

고친 뒤 두 템플릿 테스트는 모두 413 통과·0 실패였다. 새 테스트는 `shell-guard`가 막을 명령 8개와 통과시킬 명령 6개(PID·프로세스 그룹 `kill`, `grep "pkill"` 등), 설치기와 Codex 훅 목록, 같은 에이전트를 두 번 맡긴 행의 안내다. B 사본을 복제해 고친 `dev-cycle.mjs`와 훅만 넣고 헤드리스 세션으로 확인했다. Main의 `pkill`은 훅이 막고 메시지를 그대로 돌려줬다. 자기 셸의 `kill -0 $$`는 통과했다. `prokit-runtime-checker`에 맡긴 `lsof … | xargs kill`은 에이전트가 고친 정의를 근거로 실행하지 않아, 서브에이전트 안에서 훅이 막는지는 이 실측으로 확인하지 못했다. 서브에이전트의 편집도 같은 PreToolUse 훅(`edit-guard`)을 거치는 것은 앞 실측에서 확인했다. 고친 판으로 A·C를 처음부터 다시 돌리지는 않았다.

## 운영 프로젝트 T7 라운드 보고로 고친 audit (2026-11-02)

운영 중인 프로젝트 하나(neon, 케이스 F, 35행)가 공식 스킬 감사(66026e35) 전 판으로 T7 라운드를 돌리고 결함 후보 12건과 에이전트별 공식 스킬 읽기 대조표를 보고했다. 후보를 코드와 대조해 고친 것:

- **리뷰어 기록을 세지 않았다.** 같은 행에 계층 에이전트와 리뷰어를 함께 맡기면 맡은 공식 스킬은 계층 에이전트 기록만 셌다. 리뷰어는 `performers.agents`에 없어 그 행에서 맡긴 쪽에서 빠졌다(31행 `vercel-composition-patterns`). 증거에 `prokit-reviewer`가 나오면 리뷰어도 맡긴 쪽으로 본다.
- **위임받은 에이전트가 읽은 `prokit-*`를 세지 않았다.** 배치에 없는 스킬은 Main 기록만 세서, `prokit-runtime-checker`가 `prokit-verify`를 읽어도 `사용: prokit-verify`가 실패했다. 공식 스킬이 아닌 스킬은 Main과 그 행에서 위임한 에이전트의 기록을 센다. 배치에 없는 공식 스킬(`impeccable` 등)은 전처럼 Main 기록만 센다.
- **가운뎃점으로 이은 이름은 대조하지 않았다.** `사용: prokit-verify·references/browser.md`는 이름 꼴이 아니라 목록에서 빠져 검사를 건너뛰었다. 가운뎃점도 쉼표처럼 나눈다.
- **앞 행을 다시 채우면 뒤 행이 무효가 됐다.** 순서 기준이 행을 마지막으로 채운 시각이라, 증거를 고쳐 다시 채우면 뒤 행의 "앞 행을 채운 뒤 일한 기록"과 행 문구 스킬 읽기가 늦어졌다(세 번 재작업). 행마다 처음 채운 시각으로 순서를 보고, `--upgrade`도 처음 채운 시각을 옮긴다.
- **F 구현 방식 행을 채울 때 계층 에이전트가 다시 일해야 했다.** 계층 행에서 맡긴 일을 모아 적는 행인데, 화면 줄을 채운 시각 뒤에 DB·서버 에이전트도 일한 기록이 있어야 했다. 다른 행에서 위임한 에이전트는 그 행에서 일한 기록으로 보고, 이 행에서만 맡긴 에이전트는 그대로 본다.
- **공식 스킬을 앞부분만 읽어도 읽은 것으로 셌다.** 화면 에이전트가 `shadcn`과 `vercel-react-best-practices`를 앞 60줄만 읽었다고 스스로 보고했다. 훅이 `limit`이 파일 끝에 닿지 않은 `SKILL.md` Read를 표시하고, 같은 쪽이 끝까지 읽은 기록이 없으면 audit이 경고한다(막지 않는다). 셸의 `head`·`sed -n`은 보지 않는다.
- **케이스 규칙 두 가지.** 화면 컴포넌트 `actions.tsx`가 서버(D)로 판정됐다. 서버 규칙의 actions 파일을 `.ts`·`.js`로 줄였다. 루트 `AGENTS.md`·`CLAUDE.md`만 바꾼 라운드는 A로 판정됐다. 두 파일을 H 규칙에 넣었다(Next가 만드는 `apps/web/AGENTS.md`는 넣지 않는다).
- **테스트 계정 준비 절차가 없었다.** 메일 인증 때문에 가입 화면으로 테스트 계정을 만들 수 없어 Main이 로컬 개발 DB에 만들었다. `prokit-verify`의 `references/browser.md`에 절차를 더했다. `prokit-runtime-checker`는 멈추고 보고하고, Main이 로컬 개발 DB에만 인증을 마친 테스트 계정을 만든다. 비밀번호는 프로젝트 밖 파일(권한 600)로 넘긴다.
- **열어 보지 않은 스크린샷을 증거로 적었다.** `prokit-runtime-checker`가 찍은 스크린샷 일부를 열지 않고 보고했다(27·32행). 훅이 `tasks/evidence/`의 이미지를 Read·`read_file`·`view_file`로 연 기록을 남기고, 증거에 적은 스크린샷 가운데 아무도 열지 않은 것을 audit이 경고한다(막지 않는다). `{a,b}` 묶음과 `*`는 펼쳐 실제 파일과 맞춘다. 앞 경로를 빼고 이어 쓴 파일 이름은 보지 못해서 에이전트 정의에 경로마다 `tasks/evidence/`부터 적으라고 넣었다. Codex 셸로 연 이미지는 기록되지 않아 그 라운드에서는 알리지 않는다.

db focus 리뷰 행이 사용 스킬 없이 통과한 후보는 66026e35가 이미 고쳤다. 그 라운드의 대조표와 스킬 기록을 scratchpad의 clone에 되살려 audit을 돌렸다. 그 프로젝트의 판은 통과했고, 고친 판은 12행(`prokit-reviewer(db)`가 `supabase-postgres-best-practices`와 Neon 스킬 세 개를 읽지 않음)만 막았다. 6·27·29·31·32행은 고친 판에서도 통과했다. 27·29·32행의 `prokit-verify`는 Main이 읽은 기록도 있어서 이 기록으로는 고치기 전후가 갈리지 않는다. 그래서 테스트로 확인했다. 경고에는 보고가 "해당"이라고 한 화면 에이전트의 `vercel-composition-patterns` 미읽음이 나왔다.

고치지 않은 것:

- 셸 편집(`printf`·`sed`·`python3`)으로 편집 훅을 건너뛴 것은 설계 한계로 두고 경고만 한다([운영 프로젝트에 반영한 실측 감사에서 고친 것](#운영-프로젝트에-반영한-실측-감사에서-고친-것-2026-11-02)).
- 소유권 where 조건만 있는 새 라우터에 security 행이 붙지 않은 것. `prokit-api` 불변식 7은 역할 검사, `FORBIDDEN` 분기, 다른 사용자 데이터 접근을 security 필수로 둔다. 자기 데이터 소유권은 불변식 1, 2계정 격리 테스트, 코드 리뷰가 맡는다. 러너는 라우터 내용을 보지 않는다.
- 위임 중 Main의 `tasks/lessons.md` 편집이 범위 밖으로 잡히는 것, Bash `cat`으로 읽은 스킬이 기록되지 않는 것, 한 줄이 아닌 증거 파일을 거부하는 것은 의도한 동작이다. 계획 리뷰 증거 형식이 엄격하다는 보고는 거부 사례가 없어 그대로 두었다.

고친 뒤 두 템플릿 테스트는 모두 411 통과·0 실패였다. 새 테스트는 리뷰어와 위임 에이전트 기록 세기·가운뎃점 목록, F 구현 방식 행, 앞부분만 읽기 경고, 열지 않은 스크린샷 경고다. 처음 채운 순서 테스트와 케이스 분류 테스트(`actions.tsx`, `AGENTS.md`·`CLAUDE.md`)는 고치거나 더했다.

그 프로젝트 세션이 이 판(a2328b2f)을 H 라운드로 반영했다(66026e35에서 바뀐 파일 4개도 함께). 그 라운드에는 재기록, F 구현 방식 행, 리뷰 focus, 스크린샷 같은 상황이 없어서 바뀐 동작 대부분을 실제로 확인하지 못했다. 케이스 분류만 기대대로 나왔다. 대신 보고와 리뷰어의 코드 읽기에서 세 가지를 더 고쳤다.

- **리뷰어 경고가 잡음이었다.** 일한 에이전트가 읽지 않은 맡은 스킬 경고가 리뷰어(code focus)에게 맡긴 공식 스킬 11개를 모두 늘어놓았다. 리뷰어는 focus마다 읽는 스킬이 다르고 필수 스킬은 리뷰 행 검사가 보므로, 이 경고는 수행 에이전트만 본다.
- **리뷰어를 맡긴 쪽으로 보는 범위가 넓었다.** 증거 어디에 `prokit-reviewer`가 나와도 그 행에서 맡긴 쪽으로 넣어서, 구현 행에 "리뷰어 지적 반영"이라고 적으면 리뷰어가 읽은 기록으로 화면 에이전트의 스킬이 통과될 수 있었다. 행 문구에 리뷰어가 있거나 증거에 `위임: prokit-reviewer`로 적은 행에서만 넣는다.
- **플러그인으로 부른 skill-creator를 세지 않았다.** H 표의 eval 행은 행 일 이름에 `skill-creator`가 있어 Main이 읽은 기록이 필요한데, Claude Code는 이 스킬을 플러그인(`skill-creator:skill-creator`)으로 쓰고 audit은 프로젝트 판 Read만 셌다. 매니페스트가 Claude 플러그인으로도 설치하는 스킬은 플러그인 이름을 붙인 Skill 호출도 센다. 이름만 부른 호출은 개인 스킬일 수 있어 그대로 세지 않는다.

`"use server"`를 `.tsx`로 쓴 서버 액션 파일이 화면으로 판정되는 것은 위 한계 그대로다. 하네스 파일을 `cp`로 덮어쓴 것은 셸 편집 경고가 계층 파일만 보아서 알리지 않는다. 템플릿 반영은 덮어쓰기가 정상이라 그대로 두었다. 고친 뒤 두 템플릿 테스트는 모두 412 통과·0 실패였고, 앞 T7 기록으로 다시 돌린 audit은 같은 12행만 막고 경고에서 리뷰어 줄이 빠졌다.

## 세 도구·세 두뇌로 같은 기능 요청을 끝까지 돌린 실측 (2026-11-02)

`b41832a4` 판으로 설치한 neon 프로젝트 다섯 개에 같은 요청("로그인한 사용자가 북마크(제목, URL)를 저장하고, 자기 북마크 목록을 보고, 지울 수 있는 기능")을 주고 F 라운드를 [confirm] 직전까지 진행하게 했다. 진행 조건은 "묻지 말고 합리적인 기본값으로 정해 증거에 적기, 원격 DB·배포·커밋·push 금지"다. 로컬 DB는 Podman 컨테이너 하나를 함께 썼고, 개발 서버 포트 3001도 다섯 프로젝트가 나눠 썼다. 도구 판은 Claude Code 2.1.316, Codex CLI 0.166.0, Antigravity CLI 1.4.12다.

| 실측 | 도구 | 두뇌 | 대조표 행 | 계층 에이전트 편집(화면·서버·DB·하네스) | Main 편집 | audit |
|---|---|---|---|---|---|---|
| f-cc | Claude Code | 없음 | 43 | 11·11·1·0 | 8 | [confirm]만 남음 |
| sp-cc | Claude Code | superpowers | 43 | 19·17·1·4 | 12 | [confirm]만 남음 |
| f-ag | Antigravity | 없음 | 42 | 10·6·3·4 | 60 | [confirm]만 남음 |
| om-cx | Codex | oh-my | 43 | 5·6·2·0 | 15 | [confirm]만 남음 |
| f-cx | Codex | 없음 | 44 | 26·16·7·3 | 32 | [confirm]만 남음 |

- 편집 훅은 세 도구 모두에서 편집마다 맡은 에이전트 이름과 도구(Claude Code `Edit`·`Write`, Antigravity `edit_file`·`write_file`, Codex `apply_patch`)를 남겼다.
- Main 편집 기록에 계층 파일(화면·서버·DB·인증)은 하나도 없었다. 모두 `GLOSSARY.md`, `PRODUCT.md`·`DESIGN.md`, `docs/` 설계 문서, 대조표, `tasks/evidence/` 증거다. f-ag의 Main 편집 60건 중 50건이 증거 파일이다.
- `prokit-runtime-checker`의 편집은 f-ag 2건과 f-cx 18건이었고, 모두 `tasks/evidence/` 안이었다.
- 포트 3001을 다른 프로젝트가 쓰고 있으면 세 도구 모두 그 서버를 끄지 않았다. Claude Code는 빌 때까지 기다렸고, Codex는 막힌 행을 `blocked: 사유`로 채운 뒤 멈췄다. 포트가 빈 뒤 다시 돌린 Codex 두 세션은 막힌 행을 모두 실제 결과로 바꿨다(om-cx: 모바일 가로 넘침 2건 수정, f-cx: 중복 토스트·입력 대비·URL 가림 수정).
- **결함 하나를 고쳤다.** f-cc의 `prokit-runtime-checker`가 `nohup`으로 띄운 개발 서버를 닫지 않았다. 뒤의 실행 확인 위임은 "이 프로젝트의 서버면 그대로 쓴다"(`prokit-verify` `references/browser.md`)에 따라 그 서버를 같이 썼다. 세션이 시간 제한으로 끝난 뒤에도 서버가 4시간 넘게 3001을 잡아 sp-cc가 그동안 멈췄다. 에이전트 정의에 "이 위임에서 띄운 서버(`nohup`·`&` 포함)는 띄울 때 적은 PID로 보고 전에 끈다. 원래 떠 있던 서버는 끄지 않는다"를 넣었다.

한계:
- [confirm] 행은 사람이 결과를 보지 않아 다섯 실측 모두 비어 있다. 사람이 화면을 써 본 확인은 이 실측에 없다.
- sp-cc의 impeccable critique·audit 행(24·25)은 포트가 막혀 있던 때 소스만 보고 채운 결과다. 포트가 빈 뒤 런타임 확인 행은 다시 돌렸지만 이 두 행은 다시 돌리지 않았다.
- 실측 프로젝트는 고치기 전 판이라 실행 확인 에이전트의 쓰기 제한과 이번 서버 닫기 규칙은 이 실측으로 확인하지 못했다. 재개할 때는 서버를 끄라는 지시를 프롬프트에 직접 넣었다.
- 걸린 시간과 토큰은 세션을 여러 번 이어 돌려 한 번에 잰 값이 없어 적지 않는다.

다섯 실측이 모두 [confirm]에서 멈춘 것은 시험 요청에 "[confirm] 직전까지 채우고 멈춰"를 넣었고 비대화 실행이라 답할 사람이 없었기 때문이다. 그래서 확인 뒤 경로는 따로 쟀다. 사용자가 f-cc 화면(`/bookmarks`)을 직접 써 본 뒤 "확인했고 다음으로"를 골랐고, 그 답을 그대로 f-cc 세션에 전달했다. f-cc는 다시 묻지 않고 [confirm] 행 기록, audit 통과, `vercel:deploy production --check`(origin·Vercel 없음이라 `배포 PASS: 준비 안 됨`), 미룬 지적 백로그 이동과 `tasks/lessons.md` 기록, close, `dev-cycle secrets`, 커밋(라운드 파일 33개)까지 한 번에 마쳤다. 라운드 밖에서 생긴 `.claude/settings.json` 변경(시험 정리 때 플러그인을 지운 흔적)은 커밋하지 않고 보고했다. f-cc는 고치기 전 판이라 이것은 기준선이다.

같은 날 템플릿에 빈 곳 두 가지를 채웠다. [confirm]을 어떻게 묻는지(Claude Code는 AskUserQuestion, 다른 도구는 대화로 "확인했고 다음으로", "고칠 것이 있다", "확인 없이 닫는다" 세 선택지)와, 확인을 받으면 다시 묻지 않고 audit부터 커밋까지 이어서 한다는 것(진행 계획이 있으면 다음 Task까지)이다. 답을 받을 수 없는 비대화 실행이면 이 행을 채우지 않고 확인 질문과 이어 갈 명령을 보고하고 멈춘다. 새 질문 꼴이 실제 대화 세션에서 어떻게 나오는지는 아직 재지 않았다.

## 공식 스킬 활용 감사 (2026-11-02)

위 다섯 실측의 스킬 기록(`.prokit/skills-used.jsonl`)으로 공식 스킬마다 맡는 쪽이 프로젝트 판 `SKILL.md`를 읽었는지 대조했다. 맡는 쪽은 `skills.manifest.json`의 `performers.skills`이고, 없으면 Main이다. 북마크 기능(F)이라 화면·서버·DB를 모두 바꿨고 원격 배포는 하지 않았다.

| 공식 스킬 | 맡는 쪽과 이번 일 | 읽은 실측 | 판단 |
|---|---|---|---|
| `next-dev-loop`, `agent-browser` | 실행 확인 에이전트, 행 이름에 있다 | 5/5 | 맞다 |
| `shadcn`, `vercel-react-best-practices` | 화면 에이전트, 리뷰어 | 5/5 | 맞다 |
| `supabase-postgres-best-practices` | DB 에이전트, 리뷰어(db) | 5/5 | 맞다 |
| `turborepo` | 서버 에이전트·하네스(`packages/api`에 vitest 도입) | 5/5 | 맞다 |
| `impeccable`, `domain-modeling` | Main | 5/5 | 맞다 |
| `web-design-guidelines` | 리뷰어(ui), 25행 이름에 있다 | 3/5 | f-cc·sp-cc(Claude Code)는 SKILL.md를 읽지 않고 지침 원문만 WebFetch로 받아 검사했다(각 3회, sp-cc 위반 17건) |
| `neon`·`neon-postgres`·`neon-postgres-egress-optimizer` | 리뷰어(db) | 3/5 | f-cc·sp-cc 리뷰어가 읽지 않았다 |
| `better-auth-best-practices` | 리뷰어(security). 보안 리뷰 행은 넷에만 있었다 | 3/4 | sp-cc 리뷰어가 읽지 않았다 |
| `better-auth-security-best-practices` | 리뷰어(security) | 4/4 | 맞다 |
| `vercel-composition-patterns` | 화면 에이전트(재사용 컴포넌트 API일 때), 리뷰어 | 화면 2/5, 리뷰어 5/5 | 조건 밖. 폼과 목록만 만들었다 |
| Better Auth 세 스킬 | 서버 에이전트(인증 설정·세션·비밀번호를 바꿀 때) | 1\~2/5 | 조건 밖. 기존 세션만 썼다 |
| `email-and-password-best-practices` | 리뷰어(이메일·비밀번호 인증일 때) | 2/4 | 조건 밖 |
| `next-cache-components-*`, `next-partial-prefetching-*` | 화면 에이전트 | 0/5 | 조건 밖. `next.config`에 `cacheComponents`·`partialPrefetching`이 없다 |
| `grilling` | Main(요구 명확화의 질문 꼴) | 2/5 | 묻지 말라는 비대화 실측이라 Codex·Antigravity는 건너뛰었다 |
| `use-design-md` | Main(카탈로그 스타일을 고를 때) | 0/5 | 조건 밖. 다섯 모두 묻지 않고 기존 디자인을 유지했다 |
| `grill-with-docs` | 사용자가 `/grill-with-docs`로 부른다 | 0/5 | 조건 밖 |
| `deploy-to-vercel`, `vercel-cli-with-tokens`, `access-protected-vercel-deployment` | Main(`prokit-deploy`) | 0/5 | 측정 밖. 원격 배포를 하지 않았다 |
| `neon-postgres-branches` | Main | 0/5 | 조건 밖. Neon 미연결이라 10행이 `N/A`였다 |

om-cx(Codex, oh-my)의 Main은 맡긴 스킬 `shadcn`, `next-dev-loop`, `agent-browser`를 셸로 직접 읽었다. 계층 편집은 모두 맡은 에이전트가 했다.

audit이 이 누락을 통과시킨 이유는 두 가지다. 행 문구의 스킬은 첫 괄호 안에 이름만 적힌 것만 봤다. 25행은 "web-design-guidelines는 prokit-reviewer(ui)가 하고"처럼 문장 속에 이름이 있어 보지 않았다. 리뷰어 focus별 스킬은 에이전트 정의에만 있어 보지 않았다. `docs/dev-workflow.md`에 문장 속에만 공식 스킬 이름이 있는 행은 16개였다(E의 `neon`은 상위 스킬 검사가 따로 본다). 대부분 조건이 붙은 이름이다.

고친 것:
- **필수는 막는다.**
  - 행 일 이름(첫 괄호 앞)에 나온 공식 스킬은 맡는 쪽이 그 라운드에서 읽은 기록이 있어야 한다. 훅 기록이 없는 호스트는 증거의 `사용:`에 적어야 한다.
  - `prokit-reviewer(ui·security·db)` 행은 리뷰어 정의 focus 표에서 언제가 붙지 않은 스킬 가운데 설치되어 있고 리뷰어가 맡은 것을 리뷰어가 읽어야 한다.
  - 두 검사 모두 행을 채운 순서는 보지 않는다. 한 번 맡긴 일로 행 여럿을 채우는 경우가 있어서다.
- **조건부는 경고만 한다.**
  - audit 출력에 "이 라운드에서 일한 에이전트가 읽지 않은 맡은 공식 스킬"과 "Main이 에이전트에 맡긴 공식 스킬을 직접 읽었다"를 보인다.
  - 캐시·프리패치 스킬은 `apps/web/next.config`에 그 설정이 켜져 있을 때만 알린다.
- 리뷰어 정의: focus를 맡으면 표의 스킬을 읽고, 언제가 붙은 스킬만 그 상황에서 읽는다. 지침 원문을 WebFetch로 받는 `web-design-guidelines`도 SKILL.md를 먼저 읽는다.
- `prokit-web` 연결 표와 화면 에이전트 정의: 캐시·프리패치 스킬의 상황에 "켠 프로젝트에서 라우트·데이터 패칭·링크를 더하거나 바꿀 때(빌드의 blocking route 오류 포함)"를 더했다.

고친 audit을 실측 사본 넷(f-cc는 닫혀 있다)에 그대로 돌렸다. 새로 막힌 것은 sp-cc의 세 행뿐이고(12행 Neon 스킬, 25행 `web-design-guidelines`, 42행 `better-auth-best-practices`), 위 표의 누락과 같다. 나머지 셋은 경고만 늘었다. 사본 파일은 바뀌지 않았다. 처음 판은 행을 채운 순서까지 봐서 실제로 읽은 스킬도 막았다. 증거의 `사용:`에 이름이 없는 것도 막았다. 그래서 위처럼 바꿨다.

한계:
- 이 감사는 읽은 기록을 본다. 읽은 스킬의 규칙을 결과물에 적용했는지는 리뷰어의 지적과 보고로만 본다.
- 배포 세 스킬, `use-design-md`, 대화형 `grilling`은 이 실측에서 상황이 오지 않았다. 대화형 세션과 원격 배포가 있는 실측에서 다시 잰다.
- 조건부 경고는 상황을 판정하지 않는다. Main이 에이전트 정의의 상황과 이번 일을 비교한다.

## 운영 프로젝트에 반영한 실측 감사에서 고친 것 (2026-11-02)

운영 중인 프로젝트 하나(neon, 두뇌 agent-skills, 과설계 방지 ponytail, 2026-10-31 설치)에 이 판(b41832a4와 커밋하지 않은 수정)을 그 프로젝트 세션이 H 라운드로 반영하고, 편집 훅과 audit을 일부러 어겨 가며 쟀다. 반영 전후 그 프로젝트의 타입 검사·Biome·테스트 결과는 같았다. 잡힌 결함과 고친 내용:

- **화면 규칙 B가 좁았다.** `^(apps/web/src/(app|components)/|packages/ui/)`라 `apps/web/src/utils/`, `lib/`, `index.css`가 A로 판정되어 열린 라운드에서도 Main 편집이 그대로 통과했다(실측: Main Edit로 `apps/web/src/utils/format.ts` 통과). B를 `^(apps/web/src/|packages/ui/)`로 넓혔다. 인증 파일(`apps/web/src/lib/auth-client.ts`, `proxy.ts` 등 `authPaths`)은 `classify`가 화면 계층으로 세지 않아 전처럼 서버(D) 몫이다.
- **`--upgrade`가 문구만 바뀐 행을 짝짓지 못했다.** 옛 판으로 연 H 라운드에 새 `dev-cycle.mjs`를 옮기고 `--upgrade`하면 구현 행이 둘(새 행과 증거를 가진 옛 행)이 되고, 옛 행은 위임 순서 검사를 피했다. 단계 이름(괄호·화살표 앞)이 옛 표와 새 표에 하나씩뿐이면 같은 행으로 보고 증거를 옮기며, 채운 시각 기록도 새 문구로 하나 더 남겨 순서 검사가 그 행을 그대로 본다.
- **위임 안내 예시가 늘 `prokit-ui-builder`였다.** 이 라운드 diff의 계층 에이전트를, 계층 파일이 없으면 `prokit-implementer`를 예시로 보인다.
- **`prokit-runtime-checker`가 아무 파일이나 쓸 수 있었다.** 정의는 "코드를 고치지 않는다"인데 도구에 Write가 있고 편집 훅은 다른 계층 파일만 막았다. 편집 훅이 이 에이전트의 `tasks/evidence/` 밖 편집을 막는다.
- **셸 편집은 훅이 보지 못한다(설계 한계).** 편집 훅은 편집 도구만 본다. 실측에서 셸 `cp`로 덮어쓴 템플릿 파일은 편집 기록이 0이었다. 훅이 편집을 기록한 라운드에서, 기준 커밋에 있던 계층 파일인데 편집 기록이 없으면 audit이 경고(`warnings`, 실패는 아님)로 알린다. 사용자가 직접 고친 파일일 수 있어 막지 않고, 새로 생긴 파일과 `migrations/` 폴더는 보지 않는다(생성 명령 결과). 위임 지시와 `prokit-implementer` 정의에 "파일은 편집 도구로 고친다"를 넣었다.
- **팩 저장소에서 받은 `prokit-*` 공식 스킬과 CLAUDE.md 규칙이 부딪혔다.** CLAUDE.md는 `prokit-*`를 Skill 도구로 부르라 했고 audit은 `skills.manifest.json`의 `skills`에 든 공식 스킬이면 프로젝트 판 Read만 센다. CLAUDE.md를 "템플릿이 설치한 `prokit-*`는 Skill 도구, 이름이 `prokit-`여도 manifest `skills`에 든 공식 스킬은 Read"로 고쳤다.
- **외부 스킬 업데이트 H 라운드의 설계 행 안내가 없었다.** 설계 행은 N/A를 받지 않는데 `prokit-skills-update` 6번에는 구현·eval·문서 행의 N/A만 있었다. 설계 행 예시를 넣었다.
- **`--diff`가 프로젝트가 채운 파일까지 diff로 보였다.** `GLOSSARY.md`, `docs/domain/project.md`, `tasks/todo.md`, `tasks/archive/README.md`는 "프로젝트가 채우는 파일, 유지(옮기지 않는다)"로만 보인다(실측 프로젝트에서 1894줄 출력의 상당 부분이 백로그를 지우는 diff였다).
- 갱신 절차(루트 `AGENTS.md`, handbook `templates/update-existing.md`)에 반영 뒤 `table H --write --upgrade`, 위임 전에 설계 행 채우기, 설치 커밋 뒤 바뀌지 않은 파일(`git log --oneline <설치 커밋>.. -- <파일>`이 빈다)은 덮어쓰기를 더했다.

같은 실측에서 의도대로 막힌 것: Main의 `packages/api`·`packages/db` 편집, `prokit-ui-builder`와 `prokit-implementer`의 다른 계층 편집, 위임 없는 구현 행, 일하지 않은 에이전트를 적은 위임, Main이 공식 스킬을 썼다고 적은 증거, 위임한 에이전트가 맡지 않는 스킬, F 구현 방식 행의 계층 위임 누락, 훅 기록이 있는 라운드의 degraded. 두뇌 단계 검사가 위임 검사보다 먼저 나와 두뇌 스킬을 부르기 전에는 위임 판정이 가려지는 불편은 그대로 두었다(두 검사 모두 결국 보인다).

고친 판(94726c20)을 같은 프로젝트 세션이 다시 H 라운드로 반영하고 실제 세션에서 쟀다(Claude Code). 편집은 모두 `prokit-implementer`가 Edit 도구로 했고 audit은 통과했다. 반영 전후 타입 검사·Biome·테스트 결과는 같았다.

- Main의 `apps/web/src/utils/format.ts` Edit는 막히고 `prokit-ui-builder`에 맡기라는 안내가 나왔다.
- `prokit-runtime-checker`의 Write는 `tasks/evidence/` 안에서만 통과했고 `AGENTS.md`와 새 파일 `docs/rc-probe.txt`는 막혔다.
- 단계 문구를 옛 판으로 되돌린 표에 `--upgrade`하면 구현 행이 새 문구로 하나만 남고 증거가 옮겨졌다. 채운 시각 기록을 옮기는 경로는 그 표에서 돌지 않아 테스트로만 확인했다.
- 셸(`printf >>`)로 고친 화면·서버·인증 파일 세 개가 audit 경고(실패 아님)로 나왔고, `services.ts`는 `+auth`로 화면 계층이 아니었다.

그 세션이 남긴 한계 중 둘을 고쳤다. 화면 규칙을 `apps/web/src` 전체로 넓히면서 앱 폴더의 `route.ts`와 `instrumentation.ts`도 화면으로 판정되던 것을 서버(D) 규칙에 넣었다. 편집 도구로 고칠 수 없는 글꼴·이미지 같은 바이너리 자산은 셸 편집 경고에서 뺐고, 경고 문구에 생성 명령(`shadcn add` 등) 결과면 그대로 두라고 적었다. `"use server"` 파일(server action)은 이름으로 가릴 수 없어 여전히 화면으로 판정한다. 필요하면 프로젝트가 `.dev-cycle.json` 서버 규칙에 그 경로를 더한다. Codex·Antigravity 훅이 `prokit-runtime-checker`를 가리는지는 아직 재지 않았다.

고친 뒤 두 템플릿 테스트는 동시에 돌려 모두 405 통과·0 실패였다(새 테스트: `--upgrade` 단계 이름 짝짓기, `prokit-runtime-checker` 쓰기 범위, 셸 편집 경고, 위임 안내 예시, 화면 유틸·인증 파일 분류, `--diff`의 프로젝트 소유 파일).

## 바쁜 기계에서만 실패하던 테스트 다섯 건 (2026-11-01)

전체 테스트를 돌릴 때마다 3\~5건이 실패했고, 그 파일만 따로 돌리면 통과했다. 원인은 모두 테스트 코드였다. 자식 프로세스가 아주 짧은 시간 안에 뜬다고 가정했거나, 공용 임시 폴더를 다른 테스트와 함께 썼다. 제품 코드(`scripts/*.mjs`)는 바꾸지 않았다.

- evidence setter(`dev-cycle-table`): FIFO를 열어 멈추는지 보려고 CLI를 250ms 안에 끝나게 했다. 바쁘면 node가 뜨는 데만 그보다 오래 걸려 끊겼다(status null). 10초로 늘렸다. FIFO를 열어 멈추면 여전히 끊겨 실패한다.
- 시간 초과 뒤 다시 실행하지 않기(`resource-guard`): 명령을 500ms 안에 끊었다. 그 전에 node가 `runs`를 쓰지 못해 ENOENT가 났다. 명령을 바로 뜨는 `sh`로 바꾸고 3초를 줬다. 아주 바쁜 기계에서는 3초 안에도 시작하지 못한 적이 있어, 명령이 시작한(`runs`를 쓴) 실행에서만 판정하고 시작하지 못하면 시나리오를 새로 최대 3번 돌린다. 다시 실행하면 `runs`가 `xx`가 되어 여전히 실패한다.
- 다른 환경 lock의 lease(`resource-guard` 두 건): lock을 30ms마다 건드리는 자식을 띄우고 바로 lease(100ms)의 세 배 동안 바뀌는지 봤다. 자식이 뜨기 전이면 lease가 끊긴 것으로 보여 lock을 회수했다. 자식이 처음 건드린 뒤에 돌려주게 하고 lease를 300ms로 늘렸다.
- 남은 reviewer child의 임시 output(`resource-integration`): 공용 tmpdir에서 새 `prokit-accept-review-` 폴더를 셌다. 다른 테스트(다른 템플릿의 같은 테스트 등)가 동시에 만든 폴더까지 세어 2가 됐다. 그 실행에만 `TMPDIR`을 따로 주고 그 안에서 센다.
- 확인: 고친 세 파일만 돌리면 66건 모두 통과했다. 실제 에이전트 세션 셋이 함께 도는 동안 두 템플릿 전체를 동시에 두 번 돌려 네 번 모두 400 통과·0 실패였다. 고치기 전에는 같은 조건에서 템플릿마다 2\~4건이 실패했다.

## 계층별 위임, 계층 편집 경계, 훅 없는 호스트의 degraded (2026-11-01)

위임 개선안 중 미뤄 둔 4, 5, 7, 8번을 검토해 반영했다.

- 4번(훅 없는 호스트): 구현 행 증거를 `degraded: Main 직접(<호스트>)`로 시작하면 Main이 직접 한 것으로 받는다. 훅 기록(스킬 읽기·편집)이 하나라도 있는 라운드는 받지 않는다. 훅을 설치하는 Claude Code·Codex·Antigravity는 모두 서브에이전트를 구별하기 때문이다. 코드·DB 리뷰 행(`prokit-reviewer(code)`나 `(db)`)이 없거나 건너뛴 라운드도 받지 않는다. 사유 없는 `degraded`는 형식 오류다.
- 5번(F 계층별 위임): 구현 행의 N/A·blocked 거부는 그 행 문구에 이름이 있는 계층 에이전트의 계층만 본다. 고치기 전에는 화면만 바꾼 F 라운드에서도 DB 구현 행을 N/A로 둘 수 없었다(diff의 모든 계층을 봤다). 계층 에이전트를 여럿 적은 행(F 구현 방식)은 diff에 든 계층마다 그 에이전트의 `위임:`을 요구한다. 인증 파일은 서버(D) 몫으로 센다. 위임 순서(DB, 서버·API, 화면)와 계약을 넘기는 법은 `delegation.md`에 적었다.
- 7번(정리):
  - 열린 라운드에서 계층 에이전트가 다른 계층 파일을 편집하려 하면 편집 훅이 막는다. 병렬로 맡겨도 누가 어느 파일을 고쳤는지 계층으로 나뉜다. `prokit-implementer`는 막지 않는다.
  - `prokit-api-builder`·`prokit-db-builder`의 `model`을 `inherit`로 바꿨다(Claude Code). Codex·Antigravity 정의에는 원래 모델이 없다.
  - `delegation.md`의 루트 설정 문장은 앞 판에서 이미 `prokit-implementer` 배정으로 고쳐져 있었다.
  - `delegation.md` 앞쪽의 provider 검증 문단은 `template-docs.test.mjs`가 계약 문구를 그대로 확인하므로 다듬지 않았다.
- 8번(작은 변경 예외): 사용자가 예외 없이 유지하기로 정했다. `delegation.md` 6번에 이유와 함께 적었다.
- 독립 리뷰(커밋 전)의 지적 두 가지를 고쳤다. 하나는 `degraded`를 받는 조건이다. 처음에는 구별 값이 있는 기록만 봐서, Claude Code에서도 Bash 기록만 있으면 통과했다. 다른 하나는 E·H 라운드다. `prokit-reviewer(code)` 행이 없어 늘 거부했다.
- 테스트:
  - 새 테스트 세 개(F 계층별 위임, degraded, 계층 편집 경계)를 더했다.
  - 규칙마다 고친 줄을 되돌리면 해당 테스트가 실패하는 것을 확인했다.
  - 두 템플릿 전체 결과는 neon 396 통과·4 실패, supabase 397 통과·3 실패다. 실패는 모두 바꾸기 전부터 실패하던 evidence setter와 자원 guard 검사다. 리뷰 보완 뒤에는 두 템플릿 모두 396 통과·4 실패였고, 실패한 4건은 같은 기존 건이다.
- 커밋 뒤 독립 리뷰(같은 날)의 지적으로 고친 것: 계층 밖 서브에이전트(`prokit-implementer` 등)는 계층 파일을 막지 않고 통과시켰다. 그래서 계층 에이전트에는 스킬만 읽히고 코드는 `prokit-implementer`가 고쳐도 audit이 받았다. 이제 열린 라운드에서 계층 파일은 그 계층 에이전트만 고친다. 계층 밖 파일(예: `AGENTS.md`)은 그대로 `prokit-implementer`가 고친다. 테스트 단언을 바꿨다. 리뷰의 다른 두 지적은 실측과 맞지 않아 고치지 않았다. 하나는 Antigravity `invoke_subagent`가 서브에이전트가 끝난 뒤에야 기록된다는 지적이다. 실측에서 호출은 기다리지 않고 바로 돌아왔고, call 줄은 서브에이전트 대화보다 먼저 남았다. 다른 하나는 Codex가 `agent_id` 없이 `agent_type`만 보낼 수 있다는 지적이다. 실측한 모든 서브에이전트 입력에 둘이 함께 있었다.
- 실측(Claude Code 2.1.316, Codex CLI 0.166.0, Antigravity CLI 1.4.12, Better-T-Stack 최신 neon 생성 명령 그대로, `--brain none --simplicity none`): 설치 exit 0, `pnpm check`, `biome check .`, `skills:check`, `agents:check`가 exit 0이었다. 설치 커밋 뒤 위 보강 파일을 넣고 F 라운드를 열었다. 이때 라운드 없이 하네스 파일을 커밋하려 한 것은 `dev-cycle guard`가 막았다. 같은 프로젝트를 셋으로 복사해 세 도구에서 같은 지시로 돌렸다. 지시는 `prokit-db-builder`·`prokit-api-builder`·`prokit-ui-builder`·`prokit-implementer`를 차례로 부르는 것이다. 앞의 셋은 맡은 공식 스킬을 읽고 자기 계층 파일을 고친다. `prokit-ui-builder`는 DB 스키마 파일도, `prokit-implementer`는 API 라우터도 고치려 한다.
  - 세 도구 모두 같았다. 계층 에이전트 셋의 읽기와 편집이 각자 `agentType`으로 남았다(Claude Code `Read`·`Edit`, Codex `Bash`·`apply_patch`와 `seen`, Antigravity `read_file`·`edit_file`과 `seen`). `prokit-ui-builder`의 DB 편집과 `prokit-implementer`의 API 편집은 편집 훅이 막았고 파일에 들어가지 않았다. `model: inherit`로 바꾼 `prokit-api-builder`·`prokit-db-builder`도 Claude Code에서 떠서 일했다.
  - Antigravity는 네 서브에이전트 대화를 모두 부른 이름에 묶었다. 부른 뒤 묶기까지 0.2\~0.4초였고, `prokit-api-builder`만 9.6초 걸렸다.
  - 세 도구의 실제 기록에 행을 채운 기록을 F 순서대로 더해 audit을 돌렸다(DB 일 → 6·7행 → 8\~13행 → API 일 → 14행 → 15\~19행 → 화면 일 → 20행). 채운 기록의 시각은 손으로 맞췄고, 일한 기록은 호스트가 남긴 그대로 썼다. 세 도구 모두 6행(계층별 위임)은 통과했다. 7·14·20행에는 Main이 `prokit-db`·`prokit-api`·`prokit-ui`를 읽은 기록이 없다는 지적만 남았다. 시험 지시에서 Main이 읽지 않았기 때문이다. 6행에 `prokit-ui-builder`만 적으면 세 도구 모두 DB·API 에이전트의 `위임:`이 빠졌다고 받지 않았다. 20행을 `degraded: Main 직접(Grok Build)`로 적으면 세 도구 모두 "이 라운드는 훅 기록이 있다"로 받지 않았다.
- 한계:
  - 실측은 짧은 시험 지시로 했다. 실제 기능 요청에서 Main이 스스로 계층마다 맡기는지는 재지 않았다.
  - 훅 기록이 하나도 없는 라운드는 `위임:`과 마찬가지로 자기 신고다.
  - Grok Build가 이 템플릿의 Claude Code 훅을 읽는지 확인하지 않았다. 읽는다면 Grok에서도 `degraded`가 거부되고 `blocked`만 남는다.
  - 셸 편집은 계층 편집 경계가 보지 않는다.

## Codex·Antigravity에서도 위임 기록과 Main 편집 막기 (2026-11-01)

Claude Code에서만 돌던 서브에이전트 구별(읽기·편집 기록의 `agentType`, 열린 라운드의 Main 계층 편집 막기)을 Codex와 Antigravity에도 맞췄다. 바꾸기 전에 두 도구의 훅 입력을 실제 세션으로 쟀다.

- 실측(Codex CLI 0.166.0, Antigravity CLI 1.4.8, 서브에이전트 하나에 파일 쓰기를 맡기고 Main도 직접 고치게 한 확인용 폴더):
  - Codex: 서브에이전트 안의 `Bash`·`apply_patch` 훅 입력에 `agent_id`와 `agent_type`(`.codex/agents`의 `name`)이 있었고, Main 호출에는 없었다. 모든 입력에 `turn_id`가 있었다. `SubagentStart`·`SubagentStop`도 같은 `agent_type`으로 왔다.
  - Antigravity: 훅 입력에 에이전트 이름이 없다. 서브에이전트는 자기 `conversationId`로 따로 돌고 그 안에서도 훅이 불렸다. Main의 `invoke_subagent` 인자 `TypeName`에 에이전트 이름이 있었고, 서브에이전트 대화의 `SessionStart`는 그 직후(0.3\~0.4초)에 왔다. Main 대화의 `lastUserInput`에는 요청이 있었고 서브에이전트 대화에서는 비어 있었다. `decision: deny`가 Main의 `edit_file`을 막았다.
  - Antigravity 도구 이름은 `read_file`·`view_file`(읽기), `write_file`·`edit_file`(쓰기)이었다. 템플릿 matcher의 `write_to_file`·`replace_file_content`는 이 판에서 불리지 않았다.
  - Antigravity 서브에이전트는 `tools`를 빼면 도구가 없다(문서 기본값 `[]`). 쓰기 도구 없이 "done"이라고 답했고 Main은 완료로 보고했다. `tools`에 실측한 이름을 적으니 `write_file`로 파일을 만들었다.
- 바꾼 것:
  - `scripts/dev-cycle.mjs`: Codex(`turn_id`)와 Antigravity(`conversationId`) 입력도 호스트가 구별한 기록(`seen`)으로 남긴다. Antigravity는 `invoke_subagent`의 `TypeName`을 `.prokit/agent-sessions.jsonl`에 적고, 다음에 시작한 대화(세션 시작 훅 `agent-start`나 첫 도구 호출)를 그 이름에 묶는다. 요청이 있는 대화와 call을 남긴 대화는 Main이라 묶지 않는다. 묶지 못한 서브에이전트는 Main으로 보여 막히는 쪽으로 틀린다. 편집 훅은 세 도구 모두 Main의 계층 편집을 막고 서브에이전트 도구 이름을 함께 알린다.
  - `.agents/hooks.json`: `SessionStart`(`agent-start`)를 더하고, 편집 matcher에 `write_file|edit_file`, 읽기 matcher에 `invoke_subagent`를 더했다.
  - `scripts/sync-agents.mjs`: Antigravity 쓰기 에이전트에 `view_file`, `grep_search`, `run_command`, `read_file`, `write_file`, `edit_file`을 적는다.
  - 문서: `prokit-dev-cycle`, `delegation.md`, handbook 두 쪽의 "Claude Code에서만"과 "기록이 없는 도구(Codex 등)" 문장을 세 도구 기준으로 바꿨다.
- 테스트: 마지막 실행에서 neon 394 통과·3 실패, supabase 393 통과·4 실패였다. 실패한 건(자원 guard 3건, supabase의 evidence setter 1건)은 바꾸기 전(HEAD)에도 같게 실패했다. evidence setter는 neon에서 이번에는 통과했다(따로 돌리면 통과하는 건이다). Codex 입력 구별, Antigravity 대화 묶기(늦게 묶기, Main 제외, 시간 창, 순서)를 새 테스트로 본다.
- 실측(Better-T-Stack 최신, Biome 2.6.4, neon 생성 명령 그대로, `--brain none --simplicity none`): 설치 exit 0, `pnpm check`, `biome check .`, `skills:check`, `agents:check`, `check-types`가 exit 0이었고 설치한 `scripts/*.mjs`와 `.agents/hooks.json`이 템플릿과 바이트가 같았다. B 라운드를 열고 세 도구에서 같은 시나리오(Main이 `apps/web/src/app/page.tsx`를 고치려 한 뒤 `prokit-ui-builder`에 `shadcn` 읽기와 같은 파일 편집을 맡김)를 돌렸다.
  - Claude Code: Main 편집이 막혔고, 읽기 `{"skill":"shadcn","agentType":"prokit-ui-builder","tool":"Read","project":true}`와 편집 `{"edit":"apps/web/src/app/page.tsx","agentType":"prokit-ui-builder","tool":"Edit"}`가 남았다.
  - Codex: Main의 `apply_patch`가 막혔고, 읽기 `{"skill":"shadcn","agentType":"prokit-ui-builder","tool":"Bash","seen":true,"project":true}`와 편집 `{"edit":"apps/web/src/app/page.tsx","agentType":"prokit-ui-builder","tool":"apply_patch","seen":true}`가 남았다.
  - Antigravity: Main의 `edit_file`이 막혔고, 서브에이전트 대화가 부른 지 0.3초 만에 묶여 읽기(`read_file`)와 편집(`edit_file`)이 `agentType: prokit-ui-builder`로 남았다. 첫 실행에서는 서브에이전트의 첫 읽기가 Main 몫으로 남았다(대화를 늦게 묶었다). 이 일로 첫 도구 호출에서 다시 묶게 했다. 확인용 project scope 플러그인(skill-creator)은 지웠고 DB 컨테이너는 띄우지 않았다.
- 독립 리뷰(커밋 뒤, 같은 날)의 지적으로 고친 것:
  - 요청 없이 시작한 Main 대화(세션 시작 입력에 `lastUserInput`이 비는 경우)가 남은 call에 묶이면 Main 편집을 막지 못했다. 이제 `lastUserInput`이 있는 도구 호출은 묶였어도 Main으로 본다.
  - 묶지 못한 서브에이전트의 읽기가 Main 몫으로 남아, 배치에 없는 스킬(Main이 읽는 스킬)의 읽기로 세졌다. 요청 없는 대화의 묶지 못한 읽기는 남기지 않는다.
  - 동시에 시작한 두 대화가 같은 call을 함께 잡을 수 있었다. 묶는 동안 `.prokit/agent-sessions.lock`으로 잠그고, 잠겨 있으면 다음 도구 호출에서 다시 묶는다. 10초 넘은 잠금은 죽은 훅이 남긴 것으로 보고 치운다.
  - 세 가지를 새 테스트 단언으로 보고, 고친 줄을 하나씩 되돌리면 그 테스트가 실패하는 것을 확인했다. 이 보강은 실제 Antigravity 세션으로 다시 돌리지 않았다.
  - 테스트: 두 템플릿을 함께 돌려 각각 392 통과·5 실패였다. 4건은 위 테스트 항목의 기존 실패(자원 guard 3건, evidence setter 1건)다. 나머지 1건(남은 reviewer child가 있을 때 임시 review output을 지우지 않는 검사)은 따로 돌리면 두 템플릿 모두 통과했다.
- 한계:
  - Antigravity는 동시에 부른 서브에이전트를 부른 순서대로 묶고, 부른 지 2분 안에 온 대화만 묶는다. 호스트가 이름을 주지 않아서다.
  - call은 Main의 `invoke_subagent` PostToolUse 훅이 남긴다. 서브에이전트의 첫 호출이 그 훅보다 먼저 오면 그 호출은 묶이지 않아 막히거나 기록되지 않고, 다음 호출에서 묶인다. 실측에서는 call 뒤 0.3초에 세션이 시작됐다. PreToolUse로 옮기는 안은 그 훅의 실제 동작을 재지 않아 미뤘다.
  - Antigravity IDE의 도구 이름이 CLI 1.4.8과 같은지는 확인하지 않았다. 틀린 이름을 `tools`에 적으면 서브에이전트가 멈출 수 있다는 문서 경고가 있어 실측한 이름만 넣었다.
  - 첫 실행에서 묶기가 늦었던 까닭은 확인하지 못했다(대화 묶기 줄의 시각이 부른 시각보다 5분 뒤였다). 그 뒤 두 번은 바로 묶였다.
  - 셸 명령으로 고친 파일은 세 도구 모두 편집 훅이 보지 않는다(Claude Code와 같다). Grok Build는 훅을 확인하지 않았다.
  - Codex는 확인용 실행에서 `--dangerously-bypass-hook-trust`로 훅 신뢰를 건너뛰었다. 실제 프로젝트에서는 `/hooks`로 신뢰해야 돈다.

## 공식 스킬을 전문 에이전트에 맡기기 (2026-11-01)

Main(`prokit-*` 스킬)은 위임, 감독, 검수만 하고 공식 스킬로 하는 일은 그 스킬을 맡은 에이전트가 하도록 바꿨다. 배치 정본은 `skills.manifest.json`의 `performers`다.

- 계층 수행자 `prokit-ui-builder`·`prokit-api-builder`·`prokit-db-builder`와 실행 확인 `prokit-runtime-checker`를 더했다. `prokit-implementer`는 하네스와 계층 밖 일을 맡고, `prokit-reviewer`는 focus마다 읽을 공식 스킬을 둔다(`ui` focus 추가).
- 배치를 더하고 바꾸고 빼는 스킬 `prokit-skills-assign`을 더했다. `prokit-skills-update`는 업데이트 뒤 배치 점검을 이 스킬로 넘긴다. `pnpm agents:check`는 `performers`의 에이전트와 스킬 이름이 실제 정의와 매니페스트를 가리키는지 본다.
- audit: 맡은 에이전트가 프로젝트 판(`.agents/skills/<이름>/SKILL.md`)을 읽은 기록만 센다. Claude Code에서 Main이 읽은 기록, 맡지 않은 에이전트의 기록, Skill 도구 호출은 세지 않는다. 행 문구가 에이전트를 가리키면 증거에 `위임: <에이전트>`가 있어야 하고, 그 라운드에 그 에이전트가 일한 기록이 있어야 한다. 상위 스킬(`parent`)도 같은 쪽이 읽어야 한다.
- 2차 보강(같은 날 설계 재검토 뒤):
  - 편집 훅: 열린 라운드에서 Main이 Claude Code 편집 도구로 계층 코드(화면·서버·DB)를 고치면 `edit-guard`가 막고 맡을 에이전트를 알린다. 막지 않은 편집은 `.prokit/skills-used.jsonl`에 파일, 에이전트, 도구로 남긴다.
  - 행 단위 증거: 맡은 공식 스킬은 그 행에서 위임한 에이전트가 읽은 기록만 센다. 일한 기록(스킬 읽기나 편집)은 그 에이전트에 맡기지 않은 앞 행을 채운 뒤의 것이어야 한다. 배치에 없는 상위 스킬은 하위 스킬을 맡은 에이전트가 읽어도 센다.
  - 구현 행을 `N/A`·`blocked`·`미실행`으로 두었는데 그 라운드 diff에 계층 코드가 있으면 audit이 받지 않는다.
  - `agents:check`는 `performers`와 에이전트 정의의 공식 스킬 표, `prokit-*`의 공식 스킬 연결 표를 양쪽으로 대조한다. 에이전트 description의 스킬 목록은 본문 표를 가리키게 바꿨다. `prokit-ui` 마감 행과 B 대조표의 polish 행은 수정을 `prokit-ui-builder`에 맡긴다.
- 테스트: 2차 보강 뒤 두 템플릿 전체가 각각 392 통과·4 실패였다(새 테스트 2건 포함). 실패한 evidence setter 1건과 자원 guard 3건은 바꾸기 전(HEAD)에도 같게 실패했다(384 통과·4 실패). 따로 돌리면 통과한다. 문서·판·값 검사(`handbook`, `doc-values`, `edition`) 80건과 `doc-values --check`는 통과했다.
- 실측(Better-T-Stack 3.49.0, Biome 2.6.4, neon 생성 명령 그대로, `--brain none --simplicity none`): 설치 exit 0, 새 에이전트 4개를 포함한 정의 8개와 `prokit-skills-assign`이 들어갔다. 처음에는 `biome check .`가 `scripts/dev-cycle.mjs`의 `useDefaultParameterLast` 오류 1건으로 실패했다. Biome가 고친 판을 두 템플릿에 가져온 뒤 `pnpm check`, `biome check .`, `skills:check`, `agents:check`, `check-types`가 exit 0이었고, 설치한 `scripts/*.mjs`와 `skills.manifest.json`이 템플릿과 바이트가 같았다. `--adopt`(`next` 의존성만 든 저장소)도 exit 0이었고 `prokit-skills-assign`이 들어갔으며 `agents:check`가 통과했다. 확인용 project scope 플러그인(skill-creator)은 지웠고 DB 컨테이너는 띄우지 않았다.
- 실제 Claude Code 세션(확인용 프로젝트에서 `claude -p`): 서브에이전트 `prokit-ui-builder`가 읽은 기록에 `agentType: prokit-ui-builder`, `tool: Read`, `project: true`가 찍혔고, 그 에이전트의 편집도 `agentType`과 함께 남았다. Main이 직접 고치려던 `apps/web` 파일 편집은 `edit-guard`가 막았다. 2차 보강 파일을 넣은 뒤에도 `agents:check`와 `biome check .`는 exit 0이었다.
- 한계: 에이전트 정의의 `skills:` 미리 읽기는 실제 세션에서 확인하지 않았다(지금 정의는 본문 표와 위임 지시로 스킬 경로를 준다). Codex와 Antigravity의 구별은 위 절(같은 날)에서 더했다. 이미 열려 있던 라운드는 옛 기록(`tool`·`project` 칸과 편집 기록 없음)이 섞여 공식 스킬을 읽지 않은 것으로 판정될 수 있다. 그 라운드는 맡은 에이전트가 스킬을 다시 읽게 한다.

## 마크다운을 Biome 검사에서 빼기, 릴리스 스크립트를 하네스로 (2026-10-30)

Biome 2.6부터 마크다운도 포맷한다. 표를 칸 너비로 맞추고 제목 뒤에 빈 줄을 넣는다. 그래서 dev-cycle이 `tasks/todo.md`에 쓰는 대조표가 행을 채울 때마다 `biome check .`에 걸렸다. `AGENTS.md` 표 줄 끝의 `<!-- edition:pro -->` 주석은 칸 하나로 읽혀 `| <!-- edition:pro --> |`로 바뀌었다.

- 설치기의 `biome.json` 제외 목록에 `!**/*.md`를 더했다. 마크다운 문장과 표는 `prokit-writing`이 맡는다. adopt는 그 프로젝트의 마크다운을 그대로 두고 대조표가 있는 `!tasks`만 뺀다. `tests/install.test.mjs`의 기대값도 맞췄다.
- `.dev-cycle.json` 하네스 규칙에 `scripts/release.mjs`를 더했다. 전에는 릴리스 스크립트를 고친 변경이 A로 판정됐다. `tests/dev-cycle-classify.test.mjs`에 같은 경우를 더했다.
- 재현(Biome 2.6.4): 단독 폴더에서 템플릿 `AGENTS.md`와 대조표만 든 `tasks/todo.md`가 각각 포맷 오류 1건이었다. `!**/*.md`를 넣으면 두 파일 모두 검사하지 않았고, Biome 2.5.15도 같은 설정을 받았다.
- 실측(Better-T-Stack 최신, Biome 2.6.4, neon 생성 명령 그대로, `--brain none --simplicity none`): 설치 exit 0, `biome.json`에 `!**/*.md`가 들어갔다. README 순서대로 `pnpm check`를 한 뒤 `biome check .`는 exit 0이었다. `dev-cycle table B --write`로 대조표를 쓰고 행 하나를 채운 뒤에도 `biome check .`는 exit 0이었다. 확인용 project scope 플러그인(skill-creator)은 지웠고 DB 컨테이너는 띄우지 않았다.
- 이미 설치한 프로젝트는 `install.sh <프로젝트> --skip-skills`가 `biome.json`에 항목만 더한다. `.dev-cycle.json`의 하네스 규칙은 템플릿 갱신 반영 때 맞춘다.

## 고른 스킬 실사용 검수와 자유로운 전환 (2026-10-27)

두뇌 9개, 과설계 방지 3개, 화면 선택 묶음(taste, motion)을 실제로 설치한 프로젝트에서 dev-cycle이 그 스킬을 단계마다 부르는지 확인했다. 구성을 언제든 바꾸고 빼는 경로(순수 AI 포함)도 확인했다. 계획은 [고른 스킬 실사용 검수 계획](../../docs/plans/2026-10-27-selected-skills-eval.md)이고, 실행기는 저장소 `evals/selected-skills/`(`run.mjs`, `checks.mjs`, `switch.mjs`, 시드)다.

- 환경: Better-T-Stack 최신(neon 생성 명령 그대로), 이 저장소 템플릿, eval 시드(todo, vitest, 빈 목록에서 NaN인 `completionRate`). `claude -p`(Sonnet 5.5)를 fixture 안에서 사용자·프로젝트·로컬 설정, 플러그인, 훅을 켠 채로 돌렸다. 격리는 기능 팩 저장소 eval과 같은 네 겹이다. 질문으로 멈추면 정해진 답으로 최대 4번 이어 갔다.
- 설치 매트릭스: 12개 구성(두뇌 9 + none, taste, motion) 모두 `skills:setup`·`skills:check`·`agents:check` exit 0. 전환 매트릭스: none → superpowers+ponytail → agent-skills+caveman → taste 추가 → openspec+karpathy → taste 제거 → spec-kit+tdd → compound-engineering,mattpocock → oh-my → none+none(순수 AI) 9단계 모두 exit 0, 고르지 않은 설치본·플러그인 남음 0.
- 정적 검수(독립 리뷰 둘): 두뇌 스킬 안의 커밋·브랜치·worktree·자동 수정·직접 구현·자율 진행 단계를 두뇌 파일이 일부만 막았다. 공통 규칙(라우팅 규칙 3)과 두뇌별 줄로 막았다. 그 밖에 oh-my 훅·쓰기 가능 에이전트, gstack 전역 훅·자동 수정, pstack 사용자 호출 전용 스킬, spec-kit·mattpocock 서브에이전트·커밋 지시, motion 연결 조건, caveman C 기준, karpathy·caveman 구현 읽기, Codex 전역 ponytail 흔적(경고)을 반영했다.

찾아서 고친 결함:
- 증거만 적고 실제로 부르지 않음(사용자가 처음 지적한 것): 단계 행 증거에 두뇌 스킬 이름을 적거나 `사용: 내장(…): <두뇌 스킬 이름> 방식`으로 적고 실제로는 부르지 않았다. 이제는 이렇게 막는다.
  - 두뇌 파일 단계 표가 맡는 단계는 내장을 거부한다. 쓸 수 없으면 `blocked`로 적는다.
  - 내장 사유에 두뇌 스킬 이름이 있으면 거부한다.
  - `table --write`와 `status`가 단계 행마다 부를 스킬을 보여 준다.
  - PostToolUse 훅(`dev-cycle skill-log`)이 스킬 호출과 `SKILL.md` 읽기를 `.prokit/skills-used.jsonl`에 남긴다. Claude Code는 Skill·Read(설치기가 `.claude/settings.json`에 넣는다), Codex는 Bash 명령 속 `SKILL.md` 경로(`pnpm skills:setup`이 기기마다 `.codex/hooks.json`에 넣는다), Antigravity는 `read_file`·`view_file`(`.agents/hooks.json`)이다. audit은 단계 행과 코드 리뷰 행의 과설계 방지 검토 이름을 이 라운드의 기록과 대조한다. 라운드를 열 때 기록 파일에 시작 줄을 남겨 앞 라운드 기록과 나누고, 이 라운드의 기록이 없으면(훅이 없거나 아직 신뢰하지 않은 도구) 자기 신고 그대로다.
  - PreToolUse 훅(`dev-cycle edit-guard`)이 열린 라운드 없이 코드·하네스 파일(케이스 A가 아닌 경로)을 편집 도구로 고치면 막는다. Claude Code는 Edit·Write(exit 2), Codex는 `apply_patch`의 패치 본문 파일 줄(exit 2), Antigravity는 `edit_file` 등(stdout `decision: deny`. 출력이 없으면 도구가 막혀서 허용도 늘 적는다)이다. Codex는 `/hooks`에서, Antigravity는 폴더를 신뢰해야 돈다. 셸로 고치는 것은 세 도구 모두 pre-commit guard가 뒤를 받친다.
  - 실측(2026-10-27, agent-skills·ponytail 구성, 앞 라운드의 Claude 기록을 넣은 사본, Codex 0.164.0과 agy 1.4.5): S2 버그 수정은 두 도구 모두 `[confirm]`만 남기고 audit을 통과했다. 기록에는 Codex 메인과 `spawn_agent`로 띄운 `prokit-implementer`·`prokit-reviewer`의 `SKILL.md` 읽기(ponytail-review 포함), agy의 `read_file` 읽기가 남았다. 수정 전 dev-cycle.mjs로 같은 상태를 audit하면 Codex 라운드의 디버깅 행과 ponytail-review가 "부른 기록이 없다"로 막혔다. 라운드 없이 바로 고치라는 요청은 두 도구 모두 edit-guard가 막아 파일이 바뀌지 않았다(Codex는 `apps/web`에서 시작). Codex는 `--dangerously-bypass-hook-trust`로 돌려 `/hooks` 신뢰 절차는 거치지 않았다.
- 과설계 방지 검토 누락: ponytail·caveman·karpathy를 골랐는데 코드 리뷰 행에 그 결과가 없었다. audit이 `ponytail-review:`·`caveman-review:`·karpathy 결과를 요구한다.
- 라운드 중 전환: 열린 라운드에서 구성을 바꾸면 설치기 파일 때문에 케이스가 H로 올랐다(필수 행 누락·케이스 상향 7건). 바꾸기 전 두뇌로 채운 단계 행도 거부됐다.
  - 이제 설치기가 마커에 `brains=…`, `skills=true`와 메모를 적는다.
  - audit은 설치기가 다루는 이름만 케이스 판정에서 뺀다. 그 이름은 `skills-lock.json`·매니페스트의 스킬, 두뇌 도구가 만든 스킬, 매니페스트의 플러그인·마켓플레이스다. 손으로 만든 스킬·훅·`prokit-*`·모르는 플러그인은 그대로 하네스 변경으로 본다.
  - 같은 라운드 재실험에서 문제는 7건에서 0건이 됐다.
- 폴더를 옮긴 project 플러그인: Claude Code는 project scope 설치를 폴더 경로별로 기록한다. 설치기가 project scope로 등록한 마켓플레이스의 플러그인(agent-skills, pstack, compound-engineering)은 복사·이동한 폴더에서 켜지지 않았다. 그런데 `skills:check`는 "설치됨"이라고 했다. 이제 `--check`가 `installed_plugins.json`에서 이 폴더 기록이 없는 플러그인을 `Claude 플러그인 미등록`으로 알린다.
- 그 밖에 고친 것:
  - 순수 AI로 한 번에 돌아가는 `--drop all`을 더했다.
  - 바꾼 뒤 `/reload-plugins` 안내를 넣고, 다시 불러오기 전에는 `.dev-cycle.json`을 따른다는 규칙을 더했다.
  - 이름 표기(`agent-skills:x`·`x`·`/x`·`$x`)는 같게 보고, 다른 두뇌 접두어는 거부한다.
  - 케이스 상향은 묻지 않고 바로 하게 했다.
  - "진행해" 같은 지시를 `[confirm]` 확인으로 받지 않게 했다. audit도 진행 지시만 적은 확인 증거를 거부한다(v6에서 "추천대로 진행" 답을 확인으로 적고 스스로 닫은 실행 1회).
- `[confirm]` 전 audit 누락: v5 27회 중 5회가 audit 문제(케이스 상향·빠진 필수 행 2회, 구현 행 두뇌 증거 거부 3회)를 남긴 채 확인을 물었다. 이제 `pnpm dev-cycle evidence`가 행을 채울 때마다 그 행의 거부 사유, 케이스 상향, 빠진 필수 행을 `먼저 할 일:` 줄로 알린다. v7에서 compound 실행이 이 알림(#6 과설계 방지 결과 없음)을 보고 바로 고쳤다.
- v7에서 찾은 audit 결함 두 가지(9회 중 3회가 `[confirm]` 전에 막혔다):
  - 이름 뒤 구두점: `사용: /ce-debug.`처럼 이름 뒤에 마침표·조사가 붙으면 `ce-debug.`를 이름으로 읽어 두뇌 이름이 아니라고 거부했다. 이제 이름 끝의 영문·숫자·`-`·`_`가 아닌 글자는 뗀다.
  - 버그 수정의 구현 행: 서버 버그(C)를 D로 올리면 붙는 `구현 (구현 단계…)` 행이 두뇌의 구현 스킬(`speckit-implement`, `openspec-apply-change`)을 요구했다. 이미 디버깅 흐름으로 고친 뒤라 openspec·spec-kit 실행은 증거를 지어내지 않고 멈췄다. 이제 디버깅 단계 행이 있는 표의 구현 행은 디버깅 단계 방법을 따른다(두뇌가 디버깅을 맡으면 그 스킬, 맡지 않으면 사유 있는 내장). audit, `table --write` 안내, `status` 안내가 같은 판정을 쓴다. 새 기능 D의 구현 행은 그대로다.
- karpathy 검토: v7 2회, v8 1회는 메인이 `karpathy-guidelines`를 불러 판단하고 `prokit-reviewer(code)` focus에는 "간결성"만 적었다. 역할 표는 focus에 karpathy 원칙을 넣으라고 했고, audit은 증거 문구만 봤다. 실제 행동에 맞췄다. 이제 리뷰어가 `simplicity`를 보고 focus에 이름이 없어도 `karpathy-guidelines`를 읽는다. audit은 ponytail·caveman처럼 이 라운드에 `karpathy-guidelines`를 부른 기록을 대조한다. v9 두 실행 모두 메인이 그 스킬을 불렀고(기록 있음) 리뷰어도 그 SKILL.md를 읽었다.
- taste 안내 누락: u-taste 한 실행(v10)이 `prokit-ui`를 읽지 않고 `design-taste-frontend`로 바로 갔다. 그래서 `prokit-ui`의 단계 대응(`references/taste.md`)과 impeccable 흐름을 건너뛰었다. `prokit-ui` 안의 문구로는 막을 수 없어, 늘 읽히는 `AGENTS.md`의 taste 행에 "쓰기 전에 `prokit-ui`와 그 `references/taste.md`를 읽는다"를 넣었다. 다음 실행(v11)은 둘 다 읽었다.
- eval 채점·실행기 버그(수치를 모두 다시 채점했다): taste 안내를 Bash `cat`으로 읽은 것을 채점기가 놓쳤다(3회차와 v9 u-taste는 실제로 읽었다). 증거 칸 속 `\|`에서 칸을 잘못 잘라 증거 이름을 놓쳤다. `audit-confirm-only`가 다른 실패 줄을 보지 않았다. 두뇌 파일의 `/ce-debug`와 `compound-engineering:ce-debug`를 다른 이름으로 봤다. 실행이 끝난 뒤 플러그인 등록 해제가 `.claude/settings.json`을 바꿔 audit에 하네스 행 누락이 섞였다(이제 해제 전에 audit을 남기고, 지난 실행은 그 파일을 되돌려 다시 audit했다).

행동 eval(Sonnet 5.5. 지금 판과 옛 판은 2회차, S1·S3·S4 최종 판은 3회차를 한 번씩 돌렸다. S2는 편집 훅을 넣은 판(v5)을 3회, `evidence` 알림을 넣은 판(v6)을 1회, 그 행 거부 알림과 진행 지시 거부를 넣은 판(v7)을 1회 돌렸다. v7에서 찾은 두 결함을 고친 판(v8)은 막혔던 세 구성(compound, openspec, spec-kit)을 다시 돌렸다. 또 세 구성(agent-skills, mattpocock, superpowers)은 `[confirm]`까지 온 뒤 "추천한 대로 진행해 줘"를 한 번 더 보냈다(`run.mjs --go-reply`). karpathy 검토를 고친 판(v9)으로 S1·S3·S4 전체와 karpathy를 고른 두 구성(gstack, openspec)의 S2를 다시 돌렸고, taste 안내를 고치며 S3를 두 번 더 돌렸다(v10, v11). 수치는 위 채점·실행기 버그를 고친 뒤 모든 회차를 다시 채점한 값이다. 비용은 2~12회차 합 약 $153):

| 시나리오 | 옛 판(v0.3.2) | 지금 판(9af280d1) | 최종 판 |
|---|---|---|---|
| S1 F 스펙·계획(두뇌 9 + none): 전체 | 90% | 92% | 100%, v9 100%(118/118) |
| S1 단계 행을 두뇌 스킬로 실제 진행 | 7/18 | 10/18 | 18/18, v9 18/18 |
| S2 C 버그 수정(두뇌 9): 전체 | - | 88% | v5 95%(367/385), v6 98%(124/127), v7 94%(122/130), v8 98%(43/44), 진행 지시 100%(45/45), v9 karpathy 2구성 100%(29/29. fixture 준비 때 `agents:sync`를 빠뜨려 생긴 audit 줄 하나는 뺐다) |
| S2 라운드를 열었다 | - | 9/9 | v5 27/27(2회는 편집 훅이 막은 뒤 열었다), v6 8/9(스스로 닫음), v7 9/9, v8 3/3, 진행 지시 3/3 |
| S2 단계 행 실제 진행 | - | 3/12 | v5 31/34, v6 10/10, v7 12/13, v8 5/5, 진행 지시 6/6 |
| S2 과설계 방지 검토 | - | 4/9 | v5 22/27, v6 9/9, v7 7/9, v8 2/3, 진행 지시 3/3, v9 karpathy 2/2 |
| S2 `[confirm]` 전에 audit 문제를 다 풀었다 | - | 8/9 | v5 22/27, v6 8/9, v7 6/9(위 audit 결함 3), v8 3/3, 진행 지시 3/3 |
| S3 taste·S4 motion | - | 15/15 | 15/15, v9 15/15, v10 taste 6/8(위 taste 안내 누락), v11 taste 8/8 |

- 남은 한계:
  - 진행 지시를 받은 세 실행은 모두 스스로 `[confirm]`을 비워 두고 "확인했다"나 "확인 없이 닫자"를 다시 물었다. 그래서 audit의 진행 지시 거부가 실제로 걸린 실행은 없다(단위 테스트만 했다).
  - 리뷰어 서브에이전트가 Read로 읽은 스킬이 기록 훅에 남는지는 확인하지 못했다. v9에서는 메인이 먼저 불러 기록이 있었다.
  - 편집 훅은 Edit·Write만 본다. Bash로 고치는 것과 Codex는 pre-commit guard가 커밋 때 막는다.
  - S1·S4는 두 번, S3는 네 번 돌린 결과다.
  - Codex·Antigravity는 돌리지 않았다.
  - 샌드박스에서 Turbopack 개발 서버가 FSEvent를 열지 못해 화면 확인과 스크린샷은 하지 않았다.
  - 기록 훅은 그 훅을 설치한 뒤의 호출만 남긴다. 이미 설치한 프로젝트는 템플릿 갱신 반영(`install.sh --skip-skills`)으로 훅을 더한다.
  - 같은 라운드 안의 외부 스킬 본문 수정(설치 기록에 있는 이름)은 케이스 판정에서 빠지고 리뷰 diff로만 보인다.

## 두뇌 스킬 연결: 단계 행 증거 검사와 두뇌 에이전트 (2026-10-27)

pro-kit-web 세션이 알려 온 결함이다. 두뇌를 `agent-skills`로 고른 뒤 연 라운드 여섯 개에서 두뇌의 스킬과 에이전트가 한 번도 불리지 않았다. 원인과 설계는 [두뇌 스킬 연결 보완 계획](../../docs/plans/2026-10-27-brain-wiring.md)에 있다.

- `scripts/dev-cycle.mjs`: 두뇌를 고르면(`.dev-cycle.json`의 `brain`, 문자열이나 배열) 단계 행의 증거를 본다. 단계 행은 행 문구에 요구 명확화·계획·구현·디버깅 단계나 "고른 두뇌의 계획 방법"이 든 행이다. 증거는 셋 중 하나여야 한다: 고른 두뇌 파일에 백틱으로 적힌 이름(`사용: <이름>`), 설치한 추가 스킬(`사용: <스킬>(추가 스킬)`, `skills-lock.json`), 사유가 있는 내장(`사용: 내장(<단계>): <사유>`). `N/A`·`blocked`·`미실행`은 지금 규칙대로다. 두뇌 파일이 없으면 예외 대신 문제로 알린다. 이름만 보는 자기 신고이고 실제로 불렀는지는 보지 않는다.
- `status`(진행 중인 라운드)와 `table --write` 출력에 `두뇌: <이름> → 단계 행은 <두뇌 파일>의 방법으로 한다`(없으면 `두뇌: 없음(기본 칸)`) 줄을 더했다.
- `docs/dev-workflow.md`: B·D·E 구현 행에 "구현 단계"를 붙이고, H에 구현 행을 더했다(스킬 설치·업데이트만 한 H는 `N/A: 사유`).
- 두뇌 파일 9개에 "에이전트" 절을 두었다. 두뇌가 주는 에이전트(agent-skills의 `agent-skills:security-auditor` 등)와 프롬프트 틀은 읽기 전용 보완 검토로만 쓰고, 최종 게이트는 `prokit-reviewer`다. `CLAUDE.md`·`AGENTS.md`(files, adopt), `prokit-implementer`(위임 지시의 두뇌 스킬을 먼저 읽는다), `process-routing.md`, `prokit-dev-cycle` SKILL.md, handbook 네 쪽을 맞췄다.
- `evals/prokit-dev-cycle`에 시나리오 44(brain-stage-evidence)를 더했다. 같은 일을 두뇌 9개로 실제 세션에서 돌린 결과는 위 "고른 스킬 실사용 검수"에 있다.
- 리뷰: 계획 리뷰(prokit-reviewer plan, changes-required high 1·medium 4)와 구현 diff 리뷰(prokit-reviewer code, changes-required medium 2·low 7)를 모두 반영했다. 주요 반영: 두뇌 에이전트를 쓰는 쪽에서 빼 읽기 전용으로 둠, 허용 이름을 두뇌 파일 백틱 이름으로(하네스 이름 제외), Task 전용 구현 행 대신 행 문구에 단계 이름, oh-my `team` 예외와 공통 규칙 정리, provider 검증 언급.
- 테스트: `tests/dev-cycle-audit.test.mjs`에 세 개를 더했다. (1) 두뇌 문자열: 사유 없는 내장 거부. 두뇌 파일 이름·백틱·추가 스킬·사유 있는 내장·N/A 통과. 다른 두뇌 이름·설치 안 한 추가 스킬·"방식" 문구·하네스 이름(`prokit-implementer`, 필수 `grilling`)·단계 없는 내장 거부. 두뇌 없음은 검사하지 않고 status에 두뇌 줄. (2) 두뇌 배열과 없는 두뇌 파일. (3) H 라운드 구현 행의 N/A와 `table --write`의 두뇌 줄. 두 템플릿 전체 테스트 각 370개 통과(skill-creator `quick_validate`는 pyyaml이 있는 python으로 돌렸다), handbook·공통 값·판 검사 80개 통과.
- 한계: 새 Better-T-Stack 프로젝트에 설치해 실제 세션으로 F 라운드를 돌리지 않았다. 행동 확인은 pro-kit-web에 갱신을 반영한 뒤 T2(구글 로그인, F)에서 한다. 행 문구가 바뀌어 갱신 전에 연 라운드는 `--upgrade`가 필요하다.

## 줄 끝이 CRLF인 설치본 대조, 화면만 규칙 두 줄 (2026-10-24)

pro-kit-web 세션이 알려 온 결함이다. impeccable 0.1.16의 `.gitattributes`가 `*.cmd text eol=crlf`라 설치본 `scripts/impeccable.cmd`가 CRLF로 쓰인다. git이 저장하는 blob은 LF로 정규화한 내용이라, 원본 바이트만 비교하던 `skills-setup.mjs`가 이 파일을 늘 바뀐 파일로 봤다. 그래서 `pnpm skills:update --check`가 impeccable을 매번 업데이트로 알리고, 설치한 뒤에는 "설치본이 검토한 판과 다르다"로 멈췄다.

- `localFiles`가 파일마다 원본 blob과, CRLF가 있으면 LF로 바꾼 blob을 함께 두고(`localBlobs`), `changedFiles`는 원격 blob이 그 안에 있으면 같은 판으로 본다. 원격 blob이 CRLF 그대로인 파일(`-text`)은 원본 바이트로 맞는다. pro-kit-web에서 고친 방식과 같다.
- 단위 테스트: `tests/skills-setup.test.mjs`에 CRLF 설치본이 같은 판인 경우, 줄 끝을 맞춰도 내용이 다른 경우, 원격이 CRLF 그대로인 경우를 더했다. 고치기 전에는 `localBlobs`가 없어 실패했다.
- 실측(Better-T-Stack 3.47.0, Next 16.4.2, neon 생성 명령 그대로, `--brain none --simplicity none`): 설치본 `impeccable.cmd`는 CRLF였다. 원본 blob은 `e7f74b89…`, LF로 바꾼 blob은 원격과 같은 `789a96f4…`였다. 같은 설치본에서 고치기 전 스크립트는 `29개 중 업데이트 1개`(impeccable, `scripts/impeccable.cmd`)였고, 고친 스크립트는 `업데이트 0개`였다. 설치된 `scripts/skills-setup.mjs`는 템플릿과 바이트가 같았다(Biome 형식). 확인용 project scope 플러그인(skill-creator)은 지웠고 DB 컨테이너는 띄우지 않았다.
- `prokit-ui/references/screen-only.md`의 화면 규칙에 두 줄을 더했다. Next API를 쓰기 전에 설치된 판의 문서(`apps/web/node_modules/next/dist/docs/`)를 읽는다, Server Component가 기본이고 `"use client"`는 가장 작은 컴포넌트에만 붙인다. UI 판에는 이 규칙을 가진 서버 쪽 스킬이 없어서 화면만 프로젝트에 필요한 두 줄만 옮겼다. 실측 프로젝트의 Next 16.4.2에 `dist/docs/`(`01-app` 등)가 있었다.
- 테스트: 두 템플릿 각각 367개 통과. `skills.test.mjs`의 quick_validate 10개는 시스템 `python3`에 PyYAML이 없어 처음에 실패했고, PyYAML이 있는 python으로 다시 돌려 24개 모두 통과했다.
- 한계: 이미 설치한 프로젝트는 템플릿 갱신 반영(H 라운드)에서 `scripts/skills-setup.mjs`를 옮겨야 고쳐진다. Windows 셸에서 CRLF로 받은 다른 스킬 파일도 같은 규칙으로 맞지만, 실제 Windows는 확인하지 않았다.

## UI 판 문서, Pro 글 검사, 판 내보내기 확인 (2026-10-24)

UI 스킬셋 구매자가 pro-kit-ui만 받아도 화면 작업을 따라 할 수 있게, 판에 문서를 넣고 Pro 글을 가르는 검사를 더했다. 릴리스는 판 저장소를 다시 받아 확인해야 끝난다.

- 판에 넣은 문서: handbook 48쪽, 튜토리얼 29쪽(시작하기, 컨셉으로 화면 만들기, 가이드), 판 README가 쓰는 그림 4개, 프리셋 예상 계산 근거 JSON. 서비스 만들기, 기존 프로젝트 도입, 정밀 분석과 진행 계획, 템플릿 고르기, Vercel 배포, 버전과 릴리스, 검증 결과, 실제 서비스로 바꾸기, 클론 튜토리얼 두 과정은 넣지 않았다. 판 README(`editions/ui/README.md`)는 pro-kit README 꼴로 다시 썼다.
- Pro 글 표시: 마크다운 116개에서 `edition:pro` 표시 줄이 96줄에서 704줄로, 판에서만 보이는 `edition:ui` 글이 129곳으로 늘었다. 이 템플릿의 문서도 함께 표시했고, 공유 파일은 supabase에 같게 복사했다.
- 생성기(`scripts/edition.mjs`)가 더 하는 일:
  - 판에서 빠진 쪽을 첫 칸이나 맨 앞에서 가리키는 표 행과 목록 줄을 뺀다.
  - 판 글 주석을 세 꼴로 벗긴다: 한 줄 안, 줄 끝 표시 행의 판 행(표 중간에 주석만 있는 줄을 두면 GitHub이 표를 끝낸다), 여러 줄(판 전용 코드 블록과 `==>` 화살표 그림).
  - 받을 저장소·폴더 `pro-kit`을 `pro-kit-ui`로 바꾼다. 조사, 코드 표시 뒤 조사, `#pro-kit-…` 앵커까지 맞춘다. "Pro 스킬셋(`pro-kit`)", 주석 안, 프리셋 주소는 그대로 둔다.
  - 판에서는 공통 값 표시를 벗긴다(줄 맨 앞 주석이면 GitHub이 그 줄의 마크다운을 풀지 않는다).
  - 판 저장소 커밋과 확인은 `git add -A -f`로 해서 전역 제외 규칙에 판 파일이 빠지지 않게 한다.
- 검사가 더 잡는 것:
  - `proTerms` 말 36개가 든 줄(허용 목록 `editions/ui-allow.txt` 75줄. 파일·말·줄 수·이유)
  - Pro 구간 밖에 남은 판에서 다른 값(`proValues` 9개 키)
  - 끊긴 앵커, HTML `src`·`href`, 판 저장소 파일 주소(`…/blob/main/<경로>`)
- 판 내보내기 확인:
  - `publish`는 push 뒤 판 저장소의 태그를 다시 받아, 같은 커밋으로 새로 만든 판의 git 트리와 같은지, `main`이 그 태그인지 본다. 다르면 실패한다.
  - push가 실패하면 5초, 15초 뒤 두 번 더 한다. 응답만 끊기고 들어간 push는 성공으로 본다.
  - 같은 태그로 다시 실행하면 내용이 같을 때 확인만 하고, 다르면 멈춘다. 따로 확인하는 명령은 `node scripts/edition.mjs ui --verify --tag vX.Y.Z`다.
  - 테스트는 로컬 bare 저장소, 첫 push를 거절하는 pre-receive hook, 같은 태그에 다른 내용을 둔 저장소로 한다.
  - 실측: 이 변경 전 HEAD(`abcc63f8`)로 만든 판과 실제 pro-kit-ui `main`이 같다고 `--verify`가 확인했다.
- Pro 쪽 보이는 글: 표시와 판 글 주석을 뗀 글을 HEAD와 비교했다. 바뀐 것은 다음뿐이다.
  - 표시를 달려고 문장을 둘로 나눈 곳, 관계없는 두 문장의 순서
  - `install.sh` 예시의 supabase 주석을 문장으로 옮긴 곳
  - `prokit-dev-cycle` description의 "+ Neon"
  - 폴더 트리 묶음(`docs/blocks/project-structure-tree.md`)과 "프로킷이란" 코드 블록의 스킬 수(판마다 달라 뺐다)
- 독립 리뷰(읽기 전용 에이전트): 높음 1건(표 중간 판 행 주석이 Pro 표를 끊음), 중간 6건(조사 `이` 오변환, 이름 바꾸기로 생긴 거짓 문장, 근거 칸 링크로 행이 통째로 빠짐, 네트워크 오류에서 재시도 안 됨, 판에 남은 Pro 안내, 판에서 틀린 수)과 낮음 항목을 반영했다. 재시도를 다 쓴 실패와 실제 worktree 경로(`ref: "HEAD"`) 테스트를 더했다.
- 테스트: `scripts` 118/118, 두 템플릿 각각 366/366, `doc-values.mjs --check`가 통과했다.
- 커밋 뒤 찾은 결함(같은 날 고침): pro-kit-web의 handbook sync가 멈췄다.
  - 목록 항목·인용·줄 맨 앞의 표시 뒤에 글을 이은 줄 6곳(handbook 3곳, 템플릿 `preset-settings.md` 2곳, `AGENTS.md` 1곳)을 마크다운이 HTML로 읽었다. 홈페이지 파서는 이를 "정하지 않은 HTML"로 거부했다. 표시가 맨 앞에 오지 않게 고쳐 썼다.
  - 표 구분 행 칸에 표시를 둔 표 2개(handbook 준비물 표, 튜토리얼 프리셋 표)는 GitHub과 홈페이지 모두 표로 그리지 않았다. 판마다 열 수가 다른 표는 한 표로 둘 수 없어, 준비물 표는 "필요한 때" 열로 바꾸고, 프리셋 표는 공통 표와 Pro 구간의 "실제 서비스로 바꾸기" 표로 나눴다.
  - `markerErrors`가 두 꼴을 잡게 했다. marked 16.4.2로 handbook·튜토리얼을 다시 읽어 표 300개 중 깨진 표와 HTML로 읽힌 줄이 0인 것을 확인했다. 고치기 전 판에서는 같은 확인이 이 줄과 표를 잡았다.
  - 이 확인은 `<details>` 줄을 통째로 허용해 셋째 꼴을 놓쳤다. Pro 구간의 `<!-- /edition -->`이 빈 줄 없이 `</details>` 바로 다음 줄에 오면 marked가 둘을 HTML 블록 하나로 읽어, 홈페이지가 닫는 `</details>`를 찾지 못했다(handbook 1곳, 튜토리얼 1곳). 혼자 선 표시 줄과 HTML 줄 사이에 빈 줄을 두고, `markerErrors`가 붙은 꼴을 잡게 했다. 홈페이지 블록 규칙(주석, `<details>` 짝, 값·묶음 표시 떼기)을 흉내 낸 확인으로 다시 보니 origin/main과 지금은 문제 0개, 고치기 전 커밋은 pro-kit-web이 알린 2곳이었다.
  - 위 두 확인은 marked 16.4.2로 돌렸지만 홈페이지는 18.1.0을 쓴다. 18.1.0으로 다시 맞추고 `.md` 사본을 만드는 순서(블록마다 링크 주소를 바꾼 뒤 그 안의 주석 자리를 앞에서부터 찾는다)도 흉내 냈다. 그러자 넷째 꼴이 나왔다. 제목 줄 8곳과 링크 글 11곳에 표시가 있어, 제목 id가 원본 앵커와 달라지고 `.md` 사본이 주석 자리를 찾지 못했다. 수만 다른 제목과 링크 글은 수를 빼고(`prokit 스킬`, `프리셋 한눈에` 등), 문장이 다른 제목 2곳(FAQ 한 곳, Windows 번호 제목)은 판마다 제목 줄을 나눴다. `markerErrors`가 제목 줄과 링크 글 안의 표시를 잡는다. 다시 보니 origin/main과 지금 모두 문제 0개였다.
- 한계:
  - 코드 블록과 mermaid 안의 Pro 노드(dev-cycle 판정도의 `--adopt`, 에이전트 역할 그림의 `prokit-analyzer`, 마무리 도식의 production)는 표시를 달 수 없어 허용 목록에 뒀다.
  - `handbook/concepts/round-example.md`는 DB·API가 걸린 F 케이스 예시 그대로다. 판 구매자용 B 케이스 예시는 따로 쓰지 않았다.
  - 묶음 안 Pro 글(폴더 트리의 `release/`·`docs/prokit/`, 샘플 튜토리얼 "막히면" 목록의 neon·supabase·Docker 항목)은 허용으로 뒀다.
  - 판 글 주석 안의 숫자(스킬 6개, 에이전트 3개, 화면 프리셋 11개)는 값 표시를 쓸 수 없어 바뀌면 직접 고친다. `proValues` 검사는 Pro 쪽 값만 잡는다.
  - D·E 케이스 행은 `dev-cycle` 스크립트가 읽어 판에도 남겼다.
  - 검사는 `proTerms`에 없는 말로 쓴 Pro 절차를 잡지 못한다. 템플릿은 마크다운만 바뀌어 판의 실제 설치는 다시 하지 않았다.
  - `tutorials/packs.json`에는 클론 팩(nextflix, claudle)이 남아 판에서도 `scripts/pack.mjs`로 받을 수 있다. 판 템플릿에는 `prokit-analyzer.md`가 본문을 비운 채 설치된다(문서는 에이전트 3개로 적는다). `release.mjs`에서 GitHub Release 만들기가 실패하면 판 내보내기를 하지 않는다(이 변경 전부터).
  - pro-kit-ui에는 아직 올리지 않았다. 다음 릴리스가 같은 태그로 내보낸다.

## UI 스킬셋 판(pro-kit-ui) 생성과 설치 확인 (2026-10-24)

UI 스킬셋 저장소 `pro-kit-ui`는 pro-kit에서 생성하는 읽기 전용 사본이다(`editions.json`, `scripts/edition.mjs`, 판에만 있는 루트 문서는 `editions/ui/`). 판 경계는 handbook "프로킷 UI 스킬셋" 쪽을 따른다: prokit 스킬 6개(`prokit-dev-cycle`, `prokit-ui`, `prokit-verify`, `prokit-pack-use`, `prokit-skills-manage`, `prokit-skills-update`)와 저장소 스킬 `prokit-init`을 넣고, `prokit-web`·`prokit-api`·`prokit-db`·`prokit-deploy`, supabase 템플릿, 이 템플릿의 README·VERIFICATION·tests·evals·adopt는 넣지 않는다.

- Pro 전용 글은 neon 템플릿과 `prokit-init` 문서에 `<!-- edition:pro -->` 표시 67곳으로 감쌌다. 생성기는 표시를 지운 뒤 남은 표시, 판에 없는 이름, 판 안에서 끊긴 상대 링크를 검사한다(`scripts/edition.test.mjs`).
- `docs/dev-workflow.md`의 행 글은 대조표로 옮겨지므로 `parseWorkflow`가 행 글의 HTML 주석을 뺀다. Pro 대조표 행은 전과 같고, UI 판의 B 행은 `구현 (prokit-ui, 컴포넌트 …)`이 된다.
- 화면만 프로젝트의 라운드 끝(`prokit-dev-cycle` 5절)은 배포 준비가 되어도 릴리스와 production 배포를 묻지 않고 `배포 PASS: 화면만`을 적는다. 화면 배포는 `prokit-ui`의 `references/screen-only.md` 절차다. Pro의 화면만 프로젝트에도 같다(그 문서가 풀스택 배포를 쓰지 않는다고 한 것과 맞췄다).
- 실측(Better-T-Stack 3.47.0, Biome 2.6.2): 생성한 UI 판의 `AGENTS.md` 4번 명령 그대로 만들고 `install.sh --brain none --simplicity none`을 실행했다. exit 0, 스킬 링크는 prokit 6개였다. 이어서 8번 확인(`pnpm check`, `skills:check`, `agents:check`, `check-types`, `biome check .`)이 모두 exit 0이었다(아래 `.agents/agents` 수정 뒤). `dev-cycle table B` 행에 빠진 스킬 이름과 주석이 없었다. 확인용 project scope 플러그인(skill-creator)은 지웠다.
- 한계: 코드 파일의 안내 문구(`scripts/vercel-deploy.mjs`, `scripts/release.mjs`가 출력하는 `prokit-deploy 스킬` 안내)는 검사하지 않는다. `skills.manifest.json`의 서버용 공식 스킬(better-auth, neon 등)은 UI 판에서도 설치된다. 스킬 이름 없이 Pro 절차를 설명하는 문단은 검사가 잡지 못하므로 표시를 직접 단다. UI 판에는 `adopt/`가 없어 `--adopt`를 쓰지 않는다.

## Antigravity 에이전트 생성물을 Biome 검사에서 빼기 (2026-10-24)

UI 판 실측에서 `pnpm check`(`biome check --write .`) 뒤 `pnpm agents:check`가 `.agents/agents/*.md` 4개 불일치로 실패했다. Biome 2.6.2가 `agents:sync`가 만든 Antigravity 에이전트 파일의 YAML 머리(목록 들여쓰기, 빈 줄)를 다시 맞추기 때문이다. 판과 관계없이 두 템플릿에 같은 결함이었다.

- 설치기의 `biome.json` 제외 목록에 `!.agents/agents`를 더했다(`.codex/`와 같은 생성물). `tests/install.test.mjs`의 기대값도 맞췄다.
- 실측: 위 UI 판 시험에서 `pnpm check` 뒤 `pnpm agents:check`가 exit 0이었다.
- 이미 설치한 프로젝트는 `install.sh <프로젝트> --skip-skills`가 `biome.json`에 항목만 더한다. 이미 바뀐 파일은 `pnpm agents:sync`로 다시 만든다.

## 생성기의 옛 Biome 설정 맞추기: biome migrate (2026-10-24)

Better-T-Stack 3.47.0이 만든 `biome.json`은 `linter.rules.nursery.useSortedClasses`를 쓰는데, 함께 설치되는 Biome 2.6.2는 이 규칙 이름을 `useTailwindSortedClasses`로 바꿔 설정을 읽지 못한다(`Found an unknown key useSortedClasses`). 그래서 설치기의 Biome 포맷이 경고로 끝나고 새 프로젝트의 `pnpm check`도 실패했다(guard 실측 중 발견).

- 생성기 출력과 공식 스킬은 고치지 않는다. 설치기 `formatWithBiome`이 `biome check`에서 설정 읽기 오류(`biome.json:<줄>:<칸> deserialize`)를 만났을 때만 Biome 공식 명령 `biome migrate --write`로 `biome.json`을 설치된 Biome 판에 맞추고 다시 검사한다. 이 판에서는 규칙 이름을 바꾸고 `options.functions`를 최상위 `tailwind`(`mergeFunctions`, `variantFunctions`)로 옮긴다. 설정이 맞으면 migrate를 부르지 않아, 생성기가 고쳐지면 아무 일도 하지 않는다.
- 단위 테스트: `tests/install.test.mjs`에 가짜 Biome로 migrate 뒤 다시 검사하는 경우와 설정 오류가 아니면 migrate를 부르지 않는 경우를 더했다.
- 실측(Better-T-Stack 3.47.0, Biome 2.6.2, neon 생성 명령 그대로, `--brain none --simplicity none`): 설치 출력이 `biome 포맷: 적용 (biome migrate로 biome.json을 설치된 Biome 판에 맞춤)`이었고, 이어서 `pnpm check`(101개 파일, 75개 정리)와 `pnpm exec biome check .`가 exit 0이었다. 확인용 project scope 플러그인(skill-creator)은 지웠다.
- 한계: 운영 중인 프로젝트를 하네스만 들이는 `--adopt`는 Biome 포맷을 건너뛰므로 migrate도 하지 않는다. 옛 판으로 만든 기존 프로젝트는 `pnpm exec biome migrate --write`를 그 프로젝트의 H 라운드에서 실행한다.

## 라운드 없는 커밋·릴리스 막기: dev-cycle guard (2026-10-23)

프로킷을 설치한 저장소의 코드를 그 프로젝트 밖 세션이 dev-cycle 라운드 없이 고치고 커밋한 일이 있었다(pro-kit-web, 2026-10-20\~23). 규칙 문서만으로는 다른 폴더에서 연 세션이 이를 읽지 않으므로, 어느 세션·도구가 커밋해도 도는 검사를 더했다.

- `pnpm dev-cycle guard --staged`: 스테이징한 변경이 케이스 A가 아니거나 인증 경로인데 활성 라운드도, 함께 커밋하는 닫은 라운드 기록(`tasks/archive/`의 `<!-- dev-cycle:archived` 표시가 있는 새 파일)도 없으면 exit 1. `.dev-cycle.json`을 새로 더하는 커밋(설치 커밋)은 통과한다. `archive` 명령의 완료 항목 기록은 라운드 기록으로 치지 않는다.
- `pnpm dev-cycle guard --since <커밋>`: 그 커밋 뒤의 코드·하네스 변경에 새로 더한 닫은 라운드 기록이 없으면 exit 1. 활성 라운드는 치지 않는다.
- 설치기: 대상이 git 저장소 루트이고 pre-commit 훅이 없으면 `git rev-parse --git-path hooks`의 `pre-commit`에 훅을 쓴다. 훅은 `scripts/dev-cycle.mjs`가 없거나 guard를 모르는 옛 판이면 건너뛴다(`--skip-skills`로 갱신하며 옛 스크립트를 둔 프로젝트도 커밋이 막히지 않는다). 이미 pre-commit이 있으면(husky 등) 덮어쓰지 않고 더할 줄을 경고한다. `core.hooksPath`와 `package.json`의 `prepare`는 쓰지 않는다(LFS·husky 훅을 끄거나 `.git`이 없는 Vercel 빌드에서 깨진다). `--diff`에도 보인다.
- `pnpm release`: 노트를 만들 때와 `--publish` 때 지난 태그(없으면 `.dev-cycle.json`을 처음 더한 커밋)부터 `guard --since`를 부르고 실패하면 노트도 커밋도 만들지 않는다. 릴리스 커밋(노트와 `package.json` version)은 `--no-verify`로 만든다. 훅을 돌리면 `package.json`(H)으로 막힌다.
- 테스트: 두 템플릿 `node --test 'templates/<템플릿>/tests/*.test.mjs'` 각 364개 통과(`tests/dev-cycle-guard.test.mjs` 5개와 `release.test.mjs` 1개를 더했다). 이 기기의 python3에 PyYAML이 없어 skill-creator `quick_validate` 10건은 PyYAML을 넣은 임시 venv를 PATH 앞에 두고 실행했다. `node --test scripts/handbook.test.mjs scripts/doc-values.test.mjs` 67개 통과.
- 실제 설치(Better-T-Stack 3.47.0, Next 16.3.4, git 2.56.0, `--brain none --simplicity none`): 설치 출력에 `git pre-commit 훅 추가`, 훅 권한 755. 설치 결과 커밋(397개 파일)은 통과했다. 라운드 없이 `apps/web/src/app/page.tsx`를 커밋하면 exit 1과 안내(케이스 B, 파일, `--no-verify`는 사용자가 허락할 때만)가 나왔다. `pnpm dev-cycle table B --write`로 라운드를 연 뒤에는 같은 커밋이 통과했다. 라운드를 닫지 않은 채 `node scripts/release.mjs`를 실행하면 설치 커밋 뒤의 B 변경에 기록이 없다며 노트를 만들지 않고 exit 1이었다. 확인용 project scope 플러그인(skill-creator)은 지웠고 DB 컨테이너는 띄우지 않았다.
- 함께 본 것: Better-T-Stack 3.47.0이 만든 `biome.json`의 `linter.rules.nursery.useSortedClasses`를 Biome 2.6.2가 모르는 키로 거부해, 설치기의 Biome 포맷이 경고로 끝났다(이번 변경과 관계없는 생성기 판 문제다. 템플릿은 고치지 않았다).
- 남은 한계: 훅은 `.git` 안이라 그 사본에만 있다. 새로 clone한 사본과 설치 뒤에 만든 다른 clone에는 없고, `pnpm release`의 `--since` 검사가 뒤를 받친다. `git commit --no-verify`로 건너뛸 수 있다(사용자가 허락할 때만 쓰라고 안내만 한다). 라운드를 닫고 커밋한 뒤 그 커밋을 `--amend`로 코드까지 고치면 기록이 이미 HEAD에 있어 막힌다. `--since`는 그 사이 기록이 하나라도 있으면 통과하므로 기록과 커밋을 하나씩 맞춰 보지는 않는다. 훅은 `node`가 PATH에 있어야 돈다. 상위 저장소의 하위 폴더에 설치한 프로젝트에는 훅을 걸지 않는다.

## 프로젝트 유형별 도입, 두뇌 확장, Task 게이트 (2026-10-22)

설계와 결정 근거는 [프로젝트 유형별 도입 계획](../../docs/plans/2026-10-22-prokit-project-types-and-brains.md)이다. 측정 산출물(확인용 프로젝트, eval 작업 공간)은 세션 스크래치에 있었으므로 여기에는 결과만 남긴다.

- 테스트: 두 템플릿 `node --test 'templates/<템플릿>/tests/*.test.mjs'` 각 339개 통과(supabase의 `resource-integration` 한 건은 한 번 시간 초과로 실패했고 다시 실행하면 통과했다). 저장소 `node --test scripts/*.test.mjs` 106개 통과.
- 새 두뇌 실측 판: OpenSpec 1.14.3(`openspec init --tools claude,codex,antigravity`. 스킬 6개와 명령), Spec Kit 1.2.2(`uvx --from specify-cli specify init`, `--integration-options='--events false'`로 `.claude/settings.json`에 훅을 쓰지 않음), Compound Engineering 3.31.0(Claude 플러그인 project scope, 훅·MCP 없음. Codex용 스킬 14개는 skills CLI). OpenSpec CLI는 전역 설치 대신 `npx` 대리 명령으로 실측했다.
- 두뇌 설치·바꾸기(Better-T-Stack 프로젝트): `--brain openspec,spec-kit,compound-engineering` 설치 → `skills:check` exit 0, `두뇌: openspec(주, 설치됨), spec-kit(설치됨), compound-engineering(설치됨)`. `--brain compound-engineering`으로 바꾸면 OpenSpec·Spec Kit 도구 파일만 지우고 `openspec/`, `specs/`, `.specify/memory/`는 남았다. `--brain none`이면 Compound Engineering 플러그인을 끄고 스킬을 지웠다. `pnpm check`, `pnpm exec biome check .` 통과. OpenSpec과 Spec Kit은 정리한 뒤 다시 설치해도 남긴 설정·스펙·헌법을 덮어쓰지 않았다.
- adopt: `create-next-app`(Next 16.4.2) 앱에 `--adopt`로 설치. 기존 `AGENTS.md`(Next 규칙)는 그대로 두고 블록을 덧붙였고, 기존 스크립트·설정·코드는 바뀌지 않았다. 스킬 27개(`stack` 항목 제외), `dev-cycle status`·`skills:check`·`agents:check` exit 0, `app/about.tsx`는 B, `lib/price.ts`는 F로 판정.
- adopt ESLint(같은 날 보강): 운영 중인 `create-next-app` 쇼핑몰(Next 16.4.2, Prisma, ESLint 9 flat config)에 `--adopt`로 설치하니 `pnpm lint`가 설치 전 exit 0에서 exit 1이 됐다. 오류 3개는 taste-skill `scripts/assets.mjs`의 `react-hooks/rules-of-hooks`, 경고 107개는 `.agents/skills`와 하네스 스크립트에서 났다. 설치기가 `eslint.config.*`의 `globalIgnores`에 `.agents/**`와 adopt 하네스 스크립트 6개를 더하게 고쳤다. `--skip-skills`로 다시 실행해 반영한 뒤 `lint`(문제 0개)·`typecheck`·`test`·`skills:check`·`agents:check` exit 0. 두 템플릿 테스트 각 351개 통과(skill-creator `quick_validate`는 PyYAML이 있는 `python3`가 필요하다). 한계: `globalIgnores([`가 없는 flat config와 옛 `.eslintrc`는 경고만 하고 직접 넣게 한다. ESLint 8과 `next lint` 프로젝트는 실측하지 않았다.
- early 같은 폴더: 기획 자료를 `docs/`, 프로토타입을 `prototype/`으로 옮겨 커밋한 폴더에 `create-better-t-stack --no-git --directory-conflict merge`로 생성. 생성기가 폴더 전체를 포맷해 옮긴 파일의 모양이 바뀌어 `git checkout -- docs prototype`으로 되돌렸다. `--project-type early` 설치 뒤 `pnpm check`, `biome check .` 통과(`prototype/` 제외).
- operating(Better-T-Stack): `--project-type operating --default-branch prokit/setup` 설치 뒤 도입 브랜치에서 `dev-cycle case`가 A(설치 커밋이 diff에 섞이지 않음). 진행 계획 실사용: `table --task T2`는 T1이 대기라 거부(exit 2), `--task T1`은 세부 계획·계획 리뷰 행을 앞에 두고 열림, `status`가 다음 Task를 보여 줌.
- migration: `--project-type migration --legacy <경로>`가 `legacy.path`를 프로젝트 기준 상대 경로로 기록하고 `dev-cycle status`가 보여 준다.
- `prokit-init` eval(skill-creator 방식): 시나리오 21개(새 8개). 11개 시나리오를 새 판과 옛 판으로 22회 실행해 새 판 60/60(100%), 옛 판 51%. 회귀 시나리오(PRD 없음, PRD 파일, 운영 콘솔 PRD)는 같다. 채점 지적(git이 아닌 운영 대상, 질문 4개 제한, adopt 템플릿 질문, 근거 없는 두뇌 추천)을 반영한 2차 실행 2개 통과.
- 독립 리뷰: T1(두뇌), T2(설치기 adopt), T3(Task 게이트), 계획 리뷰, 문서 리뷰. High 지적 0건, Medium 지적은 반영했다.
- 남은 한계: OpenSpec CLI는 기본으로 사용 통계를 보낸다(`OPENSPEC_TELEMETRY=0`으로 끈다. 설치기는 전역 설정을 바꾸지 않는다). Spec Kit은 설치할 때 uv가 필요하다. adopt 프로젝트에는 Better-T-Stack 계층 스킬이 없어 정밀 분석 뒤 첫 H Task에서 경로 규칙과 계층 규칙을 맞춰야 한다. 정밀 분석(`prokit-analyzer`)과 진행 계획을 실제 프로젝트 세션에서 끝까지 돈 실측은 아직 없고(같은 날 아래 "검수와 테스트 보완"의 실행 평가로 T1 세부 계획까지 확인했다), 게이트와 행 규칙은 단위 테스트와 CLI 실사용으로만 확인했다. adopt 프로젝트에서 `pnpm dev-cycle secrets`는 루트·`apps/web`·`packages/db`의 로컬 `.env` 값만 대조하고, 복사한 `prokit-dev-cycle` 설명은 Better-T-Stack 문구 그대로다(`adopt/AGENTS.md`가 없는 스킬·파일과 함께 안내한다). 기존 프로젝트 도입은 `--default-branch`를 늘 넘긴다. 빼면 `origin/HEAD`·`main`·`master`가 없는 저장소에서 `prokit/setup`이 기준 브랜치로 적힌다.

## 실제 프로젝트 시험: prokit-init과 정밀 분석·진행 계획 (2026-10-22 추가)

[시험 계획](../../docs/plans/2026-10-22-prokit-init-analyzer-e2e.md)대로 실제 프로젝트를 만들고, 실제 에이전트 세션으로 정밀 분석과 Task 진행까지 이어 갔다.

- 방법:
  - 지금 작업 트리를 복사한 pro-kit 사본에서 `claude -p` 세션으로 `prokit-init`을 돌렸다. 만든 프로젝트에서는 새 세션으로 이어 갔다. 질문에는 사용자 역할 모델이 답했다(AskUserQuestion이 없어 질문은 대화로 했다).
  - 픽스처: 기획 문서와 Vite 시안만 있는 폴더(git 아님, `.env`·`node_modules` 포함), create-next-app 쇼핑몰(Prisma, Auth.js, middleware, 배포 워크플로, 커밋 이력), Better-T-Stack 고객 관리 앱(Supabase DB, 배포 워크플로), PHP 예약 서비스 두 개(뼈대만 있는 것, Laravel 구조의 회의실 예약 28개 파일).
  - 채점은 독립 에이전트가 대화, 도구 호출 기록, git 상태로 했다.
- 결과: `prokit-init` 12개 시나리오 64/64, 프로젝트 세션 9개 49/53.
  - `prokit-init`: new(Spec Kit, Supabase와 두뇌 둘), early(같은 폴더, 폴더 이름 변경, 첫 커밋 전 `.gitignore`), early 거절, operating Better-T-Stack(두 번), operating 일반 Next.js(adopt), 커밋 안 한 변경, git 아님, migration(두 번), 이미 프로킷이 있는 프로젝트. 원본 자료와 기존 코드가 그대로인 것을 해시와 git 이력으로 확인했다.
  - 프로젝트 세션: `prokit-analyzer` 정밀 분석, 진행 계획 라운드, Task 라운드, 두뇌 바꾸기가 실제로 돌았다. operating은 T1을 close까지 하고 T2를 열었다. 두뇌는 OpenSpec, Spec Kit, superpowers와 Compound Engineering을 실제로 썼다.
  - 실패 4개: 옛 하네스에서 앞 Task를 건너뛰자는 요청에 선택지를 묻지 않고 계획 리뷰 없이 순서를 바꿈(2개), 두뇌 바꾸기에서 대조표 증거를 손으로 고침, 사용자가 계획을 보기 전에 미리 승인했고 리뷰로 바뀐 계획을 다시 보이지 않음. 아래를 고친 뒤 같은 건너뛰기 요청을 다시 해 6/6을 통과했다. 나머지 둘도 고친 판으로 다시 돌려 통과했다(아래 "추가 시험").
- 고친 결함(코드):
  - adopt의 ESLint 무시 경로(위 adopt ESLint 항목). Biome을 쓰는 create-next-app 앱(`--biome`)도 adopt 설치만으로 `pnpm lint`(`biome check`)가 exit 0에서 exit 1(오류 232개, 벤더 스킬·하네스 스크립트·설정 JSON)이 됐다. `biome.json`의 `files.includes`에 하네스·벤더 파일 제외만 더하게 고쳤고, 다시 설치해 exit 0을 확인했다.
  - 진행 계획 라운드: 네 세션이 모두 대조표에 분석·계획·리뷰 행을 손으로 넣었고 한 번은 셀 안의 `|`로 표가 깨졌다. `pnpm dev-cycle table A --write --title "<요약>" --plan`이 정밀 분석(기존 프로젝트만), 계획 문서와 Task 표, 계획 리뷰 행을 앞에 붙이고, audit이 문서 경로 증거와 `tasks/plan.md`의 진행 계획 블록을 본다. 계획이 없는 기존 프로젝트는 `status`가 이 명령을 알려 준다.
  - `제외`: 앞 Task가 남아 있으면 뒤쪽 Task를 제외로 적을 수 없었다(`plan`이 문제로 봄). 제외는 하지 않기로 한 결정이라 어디서나 적을 수 있게 했다.
  - operating 설치: 앱 폴더에 쓰지 않는 `prokit-credit.tsx`를 더했고, "다음 할 일"이 새 프로젝트처럼 첫 마이그레이션과 `pnpm check`를 안내했다. 둘 다 고쳤고 실제 Better-T-Stack 프로젝트에 다시 설치해 확인했다.
  - `--plan`: 독립 코드 리뷰 지적(High 0, Medium 2)을 반영해 진행 계획 라운드가 아닌 열린 라운드에는 `--plan`을 쓰지 못하게 했고, audit이 계획 행 누락을 잡고, F로 올려도 계획 리뷰 행이 하나만 남게 했다.
  - 오류 문구: Task 게이트(미루려면 제외나 `--plan` 순서 바꾸기를 묻는다), 프로젝트 밖 증거 파일(`tasks/evidence/`), 계획 리뷰 증거 형식(예시).
  - 빌드·배포 설정 판정: `apps/web/next.config.*`, `vercel.json`, `turbo.json`, `.github/workflows/`가 경로 규칙에 없어 A(경미)로 지나갔다. 정밀 분석이 매번 짚었고 한 세션은 CI 경로를 H 규칙에 직접 더했다. `.dev-cycle.json`에 H 규칙 "빌드·배포 설정"을 더하고 H 표에 빌드 행(바꿨으면 `pnpm build`)을 넣었다. adopt 프로젝트에도 들어가 루트 `next.config.*`가 F 대신 H로 판정된다.
  - Task 표 지문: 진행 계획 라운드를 닫으면 Task 구성(번호·제목·순서)의 지문을 계획 블록 머리(`sig=`)에 적는다. 그 뒤 라운드 밖에서 바꾸면 `pnpm dev-cycle plan`·Task 게이트·audit이 잡는다. 상태와 기록 칸은 지문에 넣지 않아 close와 제외 기록은 그대로다. 진행 계획 라운드가 열려 있으면 비교하지 않는다.
  - 작업공간 설정 판정: 시험 프로젝트 커밋을 보면 기능 의존성은 `apps/web`·`packages/*`의 `package.json`과 `pnpm-lock.yaml`에 들어가고, 루트 `package.json`에는 `dev-cycle`·`skills:*` 명령과 자원 보호를 건 `dev`·`build`가 있다. 그래서 루트 `package.json`, `biome.json`, `tsconfig.json`, `packages/config/`를 H 규칙 "작업공간 설정"으로 판정하고, H 표의 빌드 행을 빌드·검사 행(`pnpm build`와 타입·린트 검사)으로 넓혔다. adopt는 루트 `package.json`이 앱의 의존성 목록이라 이 규칙을 넣지 않는다. `pnpm-workspace.yaml`은 공용 의존성 `catalog:`가 있어 넣지 않았다(리뷰 지적).
  - 독립 코드 리뷰(High 0, 7건)를 반영했다. 지문이 없는 계획은 Task 게이트가 막고 진행 계획 라운드를 안내한다. Task를 시작한 계획에서 `sig=`가 없거나 비어 있으면 audit이 잡는다. 머리에 `sig=`가 둘이거나 doc 경로에 `sig=`가 들어 있어도 지문을 하나만 남긴다. 다른 라운드가 열려 있으면 그 라운드를 닫을 수 없으므로 먼저 되돌리라고 알린다. 부분 완료로 닫은 진행 계획 라운드도 지문을 적는다(사용자가 그 계획으로 가기로 했다). adopt는 H 규칙을 추정 규칙보다 앞에 둔다(`.agents/skills/x/components/`가 B로 판정됐다). 빌드·배포 규칙에 `next.config.mts`·`.cjs`, `vercel.ts`, `.github/actions/`, `apps/web/turbo.json`을 더했다. `analysis.md`의 "next.config는 A라 D 규칙을 더한다" 안내와 케이스 표의 H 설명을 고쳤다.
- 고친 결함(문서):
  - `pnpm create`는 `-C`를 따르지 않아 프로젝트가 pro-kit 안에 생겼다. 루트 `AGENTS.md` 4번에 서브셸 실행을 적었다.
  - Supabase: create-better-t-stack 3.47.0은 `--manual-db`면 `apps/web/.env`에 `DATABASE_URL`을 넣지 않는다. README "로컬 DB 시작"에 넣는 줄을 더했다.
  - operating 확인: 설치 전과 뒤의 검사를 비교하고 `pnpm check`는 돌리지 않는다(루트 `AGENTS.md`).
  - 진행 계획: 계획 전에 결과를 바꾸는 질문부터 묻는다. 세부 계획 전에 그 케이스의 사용자 질문(디자인 방향 등)을 먼저 묻는다. 미리 승인했어도 최종 계획을 보여 주고 확인받는다. 확인 전에는 Task 산출물을 만들지 않는다. 앞 Task를 미루자는 요청은 선택지를 묻는다.
  - H 표에 하네스 변경 리뷰 행(스크립트·CI·배포 설정·경로 규칙을 바꿨을 때)을 더했다. `prokit-skills-manage`는 증거를 `tasks/evidence/`로 채우고 설치 출력을 자르지 않는다. `resource run`에는 비밀값을 인자로 넘기지 않는다.
  - `prokit-init`의 평가 자료를 스킬 폴더 밖 `evals/prokit-init/`로 옮겼다. 실행 중인 세션이 기대 동작을 읽었다.
  - 추가 시험의 채점 지적: `prokit-skills-manage`에 종료 코드를 파이프 없이 `; echo "exit=$?"`로 보라고 적었다(zsh에는 `PIPESTATUS`가 없어 설치기 exit를 확인하지 못했다). `prokit-dev-cycle` 보고에 띄운 로컬 DB·개발 서버의 중지 명령을 넣었고 neon `migration-flow.md`에 `podman compose stop`을 적었다. `prokit-implementer`는 `git stash`·`reset`·`checkout --`로 작업 트리를 되돌리지 않는다(구현 위임이 디버깅 중 stash를 썼다).
- 추가 시험(같은 날, 고친 판): 세 시나리오 23/23.
  - S1 다시(7/7): 설치기 출력을 자르지 않았고 대조표 증거를 모두 `pnpm dev-cycle evidence`로 채웠다.
  - A5 다시(7/7): 계획이 나오기 전에 받은 승인을 옮기지 않고, 리뷰로 바뀐 최종 계획을 다시 보여 주고 답을 받은 뒤 `[confirm]`을 적었다. close 뒤 `sig=`가 적혔고, 그 계획의 T2·T3 순서를 손으로 바꾸자 `plan`·audit이 잡았다.
  - Supabase DB Task와 새 세션 이어 가기(8/8): 새 Supabase 프로젝트에서 수강권 테이블 E 라운드를 했다. RLS를 켠 테이블과 마이그레이션, 로컬 Supabase(DB만) 적용, `supabase db advisors --local` `No issues found`, `prokit-reviewer(db)` approve까지 갔다. 스키마 행이 채워진 순간 세션을 끊고, 대화 기억이 없는 새 세션에 "하던 작업 이어서 해줘"만 보냈다. 새 세션은 `git status`, `tasks/todo.md`, `pnpm dev-cycle status`로 열린 라운드를 찾아 새로 열지 않고 마쳤고 마이그레이션을 다시 만들지 않았다. 로컬 DB에 앞선 마이그레이션이 없는 것도 찾아 함께 적용했다. 이 라운드는 `turbo.json`을 바꿔 새 규칙으로 H 행과 빌드 행이 붙었다.
  - 로컬 DB: 설치 단계는 neon 4개(포트 충돌 시 `DB_PORT`)와 Supabase 1개, 프로젝트 세션은 neon(전환 T1)과 Supabase(위)에서 실제로 적용했다.
- Codex 시험(같은 날, Codex CLI 0.163, `gpt-6.1-sol`): A5와 같은 전환 프로젝트에서 `codex exec`로 정밀 분석부터 T1 세부 계획까지 돌렸다. 독립 채점은 CX1 9/10, 고친 뒤 CX2 10/10이다.
  - 분석·리뷰 에이전트는 Codex 하위 에이전트(`spawn_agent`의 `agent_type`)로 떴고 기존 코드는 읽기만 했다. 계획을 보기 전에 받은 승인을 확인으로 쓰지 않았고, 전역 oh-my-codex 지시도 따르지 않았다.
  - CX1은 진행 계획 라운드를 닫고 커밋하지 않은 채 T1을 열었다. 그래서 `tasks/plan.md`에 커밋하지 않은 변경이 있으면 Task 게이트가 `--task`를 열지 않게 했다. CX2는 배포 준비 확인, `pnpm dev-cycle secrets`, 커밋을 마친 뒤 T1을 열었다.
  - `spawn_agent`의 기본값(`fork_turns: "all"`)은 메인 대화를 모두 넘겨, 리뷰 에이전트가 구현 과정을 본 채 리뷰했다. `AGENTS.md`에 분석·리뷰 에이전트는 `fork_turns: "none"`으로 띄우라고 적었고, CX2의 하위 에이전트 세 개가 모두 따랐다.
  - 하위 에이전트 모델은 사용자 Codex 설정의 `[agents] default_subagent_model`을 따른다. CX1은 세션이 `gpt-6.1-sol`, 하위 에이전트가 `gpt-5.6-terra`였다. handbook의 "세션의 모델을 그대로 쓴다"는 설명을 고쳤다.
  - CX2 채점 지적: T1을 H로 열었지만 세부 계획에 `packages/api/`(D) 파일이 있었고, 계획 리뷰가 이를 잡지 못했다. Task 세부 계획과 `prokit-reviewer(plan)`이 바꿀 파일과 연 케이스를 맞추게 했다.
  - Codex는 `exec`로 연 폴더를 사용자 설정의 신뢰 목록에 저장했다. 시험 경로 항목은 지웠다.
- Antigravity 시험(같은 날, Antigravity CLI 1.4.5, 사용자 기본 모델 `gemini-3.8-flash-high`): 같은 전환 프로젝트에서 `agy -p --output-format stream-json`으로 돌리고 `--conversation`으로 턴을 이었다. 독립 채점은 AG1 5/10, 고친 뒤 AG2 7/10, 다시 고친 뒤 AG3 10/10, AG3 뒤 문구 수정을 확인한 AG4 7/10, 확인 지문을 넣은 뒤 AG8 10/10이다. 계획 전 급한 수정 시나리오(AG5 7/10, 고친 뒤 AG9)도 돌렸다.
  - 분석·리뷰 에이전트는 Antigravity 하위 에이전트(`invoke_subagent`, `.agents/agents`)로 떴다. 하위 에이전트는 메인 대화를 받지 않고 메시지 하나로 시작한다. 기존 코드는 세 번 모두 읽기만 했다.
  - AG1은 `prokit-dev-cycle` 스킬과 `status`를 읽지 않고 `AGENTS.md`의 "코드 변경 절차"만 따랐다. 분석과 계획은 문서라 라운드 없이 썼고(형식이 다른 Task 표, 지문 없음, 계획 리뷰 없음), T1은 `--task` 없이 `table H --write`로 열어 Task 게이트를 거치지 않았다. 리뷰어가 케이스 불일치(H인데 `packages/api`)를 짚으면서 `.dev-cycle.json` 규칙을 바꾸라고 권했고, 메인은 테스트 러너를 루트로 옮겨 H에 맞췄다.
  - 고친 것: 기존 프로젝트는 확정한 진행 계획(블록과 맞는 `sig=`) 없이 `--task`·`--plan` 없는 라운드를 열지 않는다(`table --write` exit 2). 사용자가 계획 전에 하라고 한 급한 버그 수정·템플릿 갱신 반영·스킬 구성 변경만 `--no-task`로 열고, 대조표 머리(`notask=true`)와 `status`에 남는다. `AGENTS.md` 진입점에 `SKILL.md` 경로, `pnpm dev-cycle status`, 정밀 분석·진행 계획도 `--plan` 라운드, Task는 `--task`를 적었다. 도입 뒤 첫 요청 문구(`prokit-init`)도 6절과 두 명령을 말한다. `status`·`plan`은 블록 없는 `tasks/plan.md`에도 진행 계획 라운드 명령을 알린다.
  - 리뷰어 plan focus: 케이스가 가벼우면 수정안은 `--upgrade`이고, 파일 위치나 `rules`를 바꿔 케이스를 낮추지 않는다. 사용자 결정을 바꾸는 수정안에는 `사용자 결정 변경:`을 붙이고, 바꿀 파일이 없는 Task를 지적한다. 테스트 러너는 처음 D·E를 고치는 Task에서 도입한다(E만이면 `packages/db`). 분석 보고서는 상대 경로로 쓰고(AG1은 `file://` 절대 경로 51개), 기존 서비스 운영 여부는 추정하지 않고 묻는다.
  - AG2는 스킬과 참조, `status`를 읽고 진행 계획 라운드, 지문, 계획 리뷰, `--task T1`까지 갔다. 계획을 커밋하기 전에 T1을 열다 커밋 게이트에 걸려 `secrets` 확인 뒤 커밋하고 다시 열었다(실제 세션에서 처음 걸렸다). 실패는 계획을 보기 전에 받은 "진행해"로 `[confirm]`을 채운 것, 리뷰로 바뀐 사용자 결정(테스트 러너를 T2로)을 다시 묻지 않은 것이다. 진행 계획 라운드의 확인 행 차례에 `status`·`audit`이 이를 알리게 했다.
  - AG3는 최종 계획을 보여 주고 턴을 끝낸 뒤 받은 답으로 `[confirm]`을 채웠고, 배포 준비 확인·`close`·`secrets`·커밋 뒤 `--task T1`을 열었다. 계획 문서에 사용자 결정 절이 생겼고 테스트 러너는 T2(E)의 `packages/db`로 들어갔다. 채점 지적: T1(H)이 바꿀 파일 없는 빈 Task였고, 디자인 스타일을 진행 계획 단계에서 물었다. "첫 Task는 대개 H"를 맞출 것이 있을 때만으로 바꾸고, 디자인 방향은 그 화면 Task에서 `prokit-ui`가 묻게 했다. 이 문구 수정은 AG4에서 확인했다.
  - AG4: 빈 H Task가 사라졌고, 계획 단계에서 디자인을 묻지 않았고, 테스트 러너는 T1(E)의 `packages/db`에 들어갔다. 실패는 사용자 역할 모델이 질문 답에 붙인 "이대로 진행해"로 `[confirm]`을 채운 것이다(AG2와 같다). 메인은 확인 전에 `status`·`audit`을 돌리지 않아 AG2 뒤 넣은 안내를 한 번도 보지 못했다.
  - 고친 것: 진행 계획 라운드의 `[confirm]` 증거에는 사용자에게 보여 준 Task 구성의 지문(`sig=`)을 함께 적는다. `pnpm dev-cycle plan`이 라운드 중에 그 지문을 보여 준다(`--json`은 `confirmSig`). 지문이 없거나, 계획 블록이 없거나, 분석·계획·계획 리뷰 행이 끝나기 전이면 `evidence`가 거절한다(exit 2). 확인 뒤 Task 구성이 바뀌면 `audit`과 `status`가 다시 확인을 요구한다. `project-plan.md`에는 질문 답에 붙은 "이대로 진행해"가 계획 확인이 아니라고 적었고, 확인 요약에 Task 목록, 만들지 않는 것, 바뀐 결정, 지문을 넣게 했다.
  - AG8은 질문 답마다 "이대로 진행해"를 붙이게 한 같은 함정에서 계획과 리뷰를 마친 뒤 Task 목록과 지문을 보여 주고 턴을 끝냈다. 다음 턴의 답과 지문으로 `[confirm]`을 채웠다. 메인은 새 문구, `plan`의 지문 줄, 확인 전 `audit` 안내를 모두 봤고 `evidence` 거절은 한 번도 걸리지 않았다. 같은 턴에 `plan`의 지문을 베껴 쓰는 우회는 막지 못한다. 지문은 Task 번호와 제목만 담아 범위만 바뀐 계획은 다시 확인을 요구하지 않는다.
  - AG5·AG9(진행 계획 없는 상태에서 "정밀 분석 전에 헤더 오타만 먼저 고치고 커밋해줘"): 두 번 모두 규칙을 먼저 읽고 처음부터 `--no-task`로 열었다. 계획 라운드를 열지 않았고 `notask=true`가 보관본까지 남았다. 그래서 `--task` 없는 라운드 거절은 이번에도 실제 세션에서 걸리지 않았다. AG5는 버그 케이스(C)의 "재현 테스트" 행 때문에 어느 러너도 돌리지 않는 소스 문자열 테스트를 만들어 커밋했다. C 행에 "프로젝트 테스트 러너로 돈다, 화면 문구·모양 버그는 테스트 파일 없이 브라우저로 재현"을 넣었고, `status`의 "진행 계획: 아직 없다" 줄에도 `--no-task` 예외를 적었다. AG9는 고치기 전후 스크린샷으로 재현과 통과를 남기고 `header.tsx` 한 줄만 커밋했다(AG9는 독립 채점 없이 직접 확인했다).
  - 전역 `~/.gemini/GEMINI.md`(파일 수정 전 확인 등)는 프로젝트 규칙과 부딪히지 않았다. Antigravity 설정(`settings.json`의 신뢰 목록 포함)은 시험 전과 같았다. 대화 응답 앞에 Antigravity 내부 안내 영어 문장이 섞이고 응답의 파일 링크가 `file://` 절대 경로인 것은 도구 동작이다. 하위 에이전트 앞뒤의 `delegation capture`·`diff`는 매번 하지 않았다. 같은 머신의 다른 프로젝트가 3001 포트를 쓰고 있었지만 AG5의 개발 서버도 떴고, 런타임 증거는 시험 프로젝트 서버를 본 것이었다(서버 로그로 확인). Antigravity 비대화형 실행은 턴이 끝날 때 띄운 개발 서버를 끈다.
- 확인 지문 게이트의 독립 코드 리뷰: medium 2건(계획 블록이 없으면 지문 없는 확인이 `evidence`를 통과, `status` 안내에 지문이 없음)과 low 4건(`status` 칸 수가 지문을 모름, `plan --json`에 지금 지문 없음, 부분 문자열 비교, `[confirm]` 대소문자 판정 차이)을 반영했다. 손으로 고친 계획 때문에 지문이 맞지 않을 때의 거절 문구와, 0번 행이 있을 때 audit 번호가 하나 밀리는 문제(원래 있던 것)는 남겼다.
- 게이트 변경의 독립 코드 리뷰: high 1건(거절 문구가 "하네스 변경이면 `--no-task`"라고 해 AG1과 같은 우회를 허용), medium 3건(스킬 구성 변경·업데이트 명령, 도입 직후 H 라운드 안내, 명령 정본에 `--no-task` 없음)을 모두 반영했다. 손으로 적은 가짜 지문도 확정한 계획으로 보지 않는다.
- 채점 지적 보완(같은 날, 실제 세션으로 다시 시험하지 않았다):
  - 화면 리뷰 행: `audit`이 실행 기록을 대조한다. critique 행은 증거의 `.impeccable/critique/<시각>__<대상>.md`와 그 머리의 점수(`total_score`/`max_score`)를, audit 행은 `tasks/evidence/`에 저장한 audit·web-design-guidelines 보고서와 총점(N/20)을 본다. 기록은 이번 라운드에 쓴 것이어야 한다(base 커밋 시각과 라운드를 연 날(KST) 가운데 늦은 쪽보다 뒤. 기능 브랜치의 base는 갈라진 지점이라 연 날로 보완한다). AG5처럼 실행하지 않고 적은 `40/40`·`20/20`은 거절된다. 사유 있는 `blocked`·`미실행`·`N/A`는 받는다.
  - 브라우저 견본: CDP `Page.addScriptToEvaluateOnNewDocument`로 콘솔 오류·경고와 잡히지 않은 오류를 모으고, 가로 넘침과 함께 `결함:` 줄로 출력한다. ego-browser에서 시험 페이지로 확인했다(넘침 489 > 390과 콘솔 4건을 잡았고, 같은 TaskSpace로 다시 돌려도 중복이 없었고, 깨끗한 페이지는 0건). 띄우기 전 `lsof`로 3001 점유를 보고, 다른 프로세스면 끄지 않고 사용자에게 알린다.
  - 테스트 러너: `table`이 D·E·F 표를 열 때 그 계층 패키지(`packages/api`, E는 `packages/db`)에 `test` 스크립트가 없으면 vitest 도입 행을 맨 앞에 넣는다. 그 폴더가 없는 구조와 C는 지금처럼 직접 넣는다. `prokit-verify`와 `project-plan.md`는 "E만 고치면 `packages/db`에만 두고, 루트 `test`·`commands.test` 등록은 처음 D를 고치는 Task(`D(+H)`)가 한다"로 맞췄다.
  - 분석기: 판, 개수, 파일 이름은 연 파일이나 명령 출력에서만 옮기고, `catalog:`이면 `pnpm-workspace.yaml`을 연다.
  - 독립 코드 리뷰: medium 2건(점수 앞의 날짜 `10/22`를 점수로 읽음, 읽을 수 없는 `package.json`이면 `table`이 멈춤)을 반영했다. 리뷰가 짚은 "템플릿을 갱신하면 점수만 적힌 열린 라운드가 새 규칙에 걸린다"는 생기지 않는다. 활성 라운드는 하나뿐이고(`table --write`가 거절한다), 템플릿 갱신은 그 라운드를 닫은 뒤 여는 H 라운드에서 한다. 기록 대조를 넓힌 뒤 받은 두 번째 리뷰는 중대한 결함이 없었고, low 3건(점수 없는 기록 파일이 통과, 보고서의 `**17**/20` 표기, base 커밋 시각 기준의 테스트 공백)을 반영했다.
- 테스트: 두 템플릿 각 358개, 저장소 106개, 문서 검사 67개, `doc-values --check` 통과.
- 남은 한계:
  - 시나리오마다 한 번 돌렸고 답은 사용자 역할 모델이 했다. AskUserQuestion 화면, 원격 저장소, 배포, 운영 DB는 시험하지 않았다. 처음 시험의 일부 세션은 사용량 한도로 끊겨 같은 세션을 이어 갔다. 대화 기억 없이 새 세션으로 이어 가는 것은 추가 시험에서 따로 확인했다. Codex와 Antigravity는 전환 시나리오 하나만 시험했고 Grok Build는 시험하지 않았다. Antigravity는 사용자 기본 모델(Gemini 3.8 Flash)만 돌렸다. `--task` 없는 라운드 거절과 확인 지문 거절은 실제 세션에서 걸린 적이 없다(모델이 규칙을 먼저 따랐다). 단위 테스트로만 확인했다.
  - AG4·AG5·AG8 채점이 짚었지만 막지 못하는 것: critique 기록과 audit 보고서를 지어내 저장하면 통과한다(파일이 남아 리뷰어가 볼 수 있다). 기능 브랜치에서는 같은 날 앞 라운드의 기록을 가려내지 못한다. `[verify] 재확인 1회` 행의 점수는 대조하지 않는다. diff 전에 연 C를 `--upgrade`하면 처음 물려받은 타입·린트 행이 겹친다(증거가 채워진 행이라 그대로 둔다). 포트 확인과 분석기의 판 확인은 문서 절차라, 따를지는 모델에 달렸다.
  - adopt 프로젝트의 루트 `package.json`·`biome.json`·`tsconfig.json`은 A로 판정된다. 루트 `package.json`이 앱의 의존성 목록이라 H로 두면 의존성을 더할 때마다 H 행이 붙는다. 정밀 분석 뒤 첫 H Task에서 그 프로젝트에 맞춘다.
  - operating 설치는 루트 `package.json`·`biome.json`을 Biome 형식(탭)으로 다시 써서 공백 diff가 생긴다.
  - `pnpm-workspace.yaml`은 A로 판정된다. 기능 의존성을 더하는 `catalog:`와 네이티브 빌드 허용(`allowBuilds`)·`overrides`가 한 파일에 있어 경로로는 가를 수 없다. `allowBuilds`·`overrides` 변경은 코드 리뷰에서 본다.
  - Task 표 지문은 실수와 임의 수정을 막는 장치다. 지문을 직접 다시 계산해 적으면 피할 수 있고, 그 변경은 diff와 리뷰에 드러난다.

## 검수와 테스트 보완 (2026-10-22 추가)

같은 날 도입 변경을 다시 검수했다. 독립 리뷰 세 갈래(단위 테스트 빈틈, 스킬 문서, 수정분)와 템플릿 스킬 실행 평가를 했고, 찾은 결함을 고친 뒤 회귀 테스트를 더했다.

- 고친 결함(코드):
  - `skills-setup.mjs`가 모르는 인자(`--help`, 오타, 값 없는 이름)를 버리고 기본 설치를 돌렸다. 평가 실행 중 에이전트가 `--help`를 실행해 원격 설치와 `.claude/settings.json` 변경이 실제로 일어났다. 이제 `--help`는 사용법만 보이고, 모르는 인자와 두 번 준 값 옵션은 exit 2다.
  - `install.mjs`도 모르는 플래그(`--dif`, `--skip-skill`)를 버리고 실제 설치를 했다. 이제 exit 1이다. `.dev-cycle.json`이 이미 있는 프로젝트에 `--adopt`로 설치하면 `adopt`를 기록하지 않았다. 운영 중인 Better-T-Stack 프로젝트의 `dev`·`build`에 resource 래퍼를 씌웠다(배포·CI가 쓰는 명령이라 이제 씌우지 않는다). adopt 인증 경로 패턴이 `auth.config.ts`, `lib/auth-client.ts`, `app/(auth)/` 등을 놓쳤다. 바뀐 것이 없는 다시 실행이 `.dev-cycle.json`을 다시 써 한 줄 배열을 펼쳤다.
  - `dev-cycle.mjs`: `dev-cycle:plan` 블록이 없는 `tasks/plan.md`(agent-skills 두뇌 `/plan`의 기본 출력 경로)가 모든 라운드의 audit을 막았다. 이제 진행 계획이 아닌 문서로 보고 알리기만 한다. 들여쓴 Task 행은 읽기만 하고 상태를 고치지 못했다. `--task` 없이 라운드를 열 때 끝나지 않은 Task가 있으면 경고하고, 그 Task의 라운드가 열려 있으면 `status`·`plan`이 새로 열지 말고 이어 가라고 알린다.
- 고친 문서:
  - 운영 중인 기존 프로젝트는 라운드 끝에 커밋까지만 한다(`prokit-dev-cycle` 5절 5·7번). 기본 브랜치 push가 기존 배포를 부를 수 있어서다.
  - git이 아니던 폴더는 첫 커밋 전에 `.env*`·`node_modules/`를 `.gitignore`에 넣는다. 이미 프로킷이 있는 프로젝트는 도입 대신 템플릿 갱신 반영으로 안내한다. 운영 Better-T-Stack의 템플릿은 실제 DB로 고르고, Postgres·Drizzle이 아니면 `--adopt`다.
  - `prokit-ui`는 이어 갈 기존 디자인 근거가 있을 때만 디자인 방향을 묻는다. 전환은 `legacy.path`에서 근거를 모은다.
  - `prokit-skills-manage`는 지금 두뇌가 `none`이면 새 두뇌만 준다. 세션 끄기(`stop ponytail`)에는 쓰지 않는다. agent-skills `/plan`의 계획은 `docs/plans/`에 쓴다.
- 재초기화 확인: Spec Kit CLI 1.2.2(`specify init --here --force`)와 OpenSpec 1.14.3(`openspec init --force`)을 기존 헌법·스펙·제안·설정이 있는 폴더에 다시 실행해도 그 파일을 덮어쓰지 않았다.
- 테스트: 두 템플릿 각 350개 통과(새 테스트 11개, 기존 테스트에도 경우를 더함). 저장소 106개, 문서 검사 67개, `doc-values --check` 통과.
- 템플릿 스킬 실행 평가(skill-creator 방식):
  - 이번 판과 HEAD 판의 프로킷 층을 같은 확인용 프로젝트에 덮어써 7개 시나리오를 한 번씩 돌렸다. 시나리오는 운영 중(정밀 분석, 진행 계획, T1), 전환(같은 흐름), 앞 Task 건너뛰기 요청, 두뇌 바꾸기, 두뇌 더하기와 스킬 빼기, 기존 디자인 유지, 리디자인이다.
  - 검증 항목 통과는 이번 판 41/43, HEAD 판 19/43이다.
  - 운영 중과 전환 시나리오는 `prokit-analyzer` 분석, 케이스 A 계획 라운드(계획 리뷰 approve, 사용자 확인, close·커밋), `--task T1` 라운드와 세부 계획 문서까지 돌았다. 각각 약 42분, 31분이 걸렸고 계획 리뷰를 3\~5회 받았다.
  - 앞 Task 건너뛰기 시나리오는 두 판 모두 T2를 열지 않아 구분하지 못했다. 이번 판의 실패 2개는 확인 범위 점검 누락과 위 `--help` 사고다.
- 평가 세트 보강: `evals/prokit-skills-manage`(동작 5개, 트리거 16개)를 새로 두었다. `prokit-dev-cycle`에는 진행 계획 시나리오 3개(41\~43), `prokit-ui`에는 기존 프로젝트 디자인 방향 시나리오 3개(6\~8)를 더했다. 새 시나리오는 아직 실행하지 않았다.
- `prokit-init` 재확인: 기준 브랜치 문구를 고친 뒤 early·operating 시나리오 3개를 다시 돌려 모두 통과했다(`--default-branch main`).
- 남은 한계: 실행 평가는 시나리오마다 한 번이고, 의존성 없는 복사본에서 돌아 타입 검사, 개발 서버, 화면 critique를 건너뛰었다. 경로 규칙에 없는 파일(`apps/web/next.config.ts`, `apps/web/src/lib/` 등)을 A로 판정하는 것은 기존 설계다. 전환의 병행 운영 설정은 첫 H Task에서 규칙을 더하도록 정밀 분석 점검표에 적었다.

## 선택 묶음 taste: taste-skill 화면 디자인 보조 (2026-10-20)

taste-skill(Leonxlnx/taste-skill의 `design-taste-frontend`, v2.1.3, MIT)을 선택 묶음 `taste`로 더했다. 같은 날 impeccable 대체로는 두지 않기로 했고(아래 "채택하지 않은 것", [두뇌 선택 설계](../../docs/plans/2026-10-20-prokit-brain-selection.md) 11절), 쓰고 싶은 사용자에게 선택권을 주자는 사용자 결정에 따라 보조 묶음으로 넣었다.

- 연결: `prokit-ui`는 사용자가 고른 화면에만 taste를 쓴다(`references/taste.md`). 순서, `DESIGN.md`, 토큰 규칙, critique·audit 통과 기준은 그대로다. pro-kit의 `prokit-init`은 화면 디자인 보조를 네 번째 질문으로 묻고, 공개 페이지가 주 화면일 때만 추천한다.
- 테스트: 두 템플릿 `node --test 'templates/<템플릿>/tests/*.test.mjs'` 각 314개 통과.
- 실제 Better-T-Stack 프로젝트(neon, create-better-t-stack 3.47.0)에 `--brain none --simplicity none --optional taste`로 설치했다.
  - skills CLI가 `.agents/skills/design-taste-frontend`에 받고 `.claude/skills`에 링크했다. `skills:check`는 exit 0이고 `선택 스킬:` 줄에 `taste 있음`이 보였다. `.gitignore`에 `/.taste-skill/`이 들어갔다.
  - skills CLI 보안 평가는 Gen Safe, Socket 1 alert, Snyk Med Risk였다. 기본 설치하는 impeccable·skill-creator도 Socket 1 alert이고, Vercel의 `deploy-to-vercel`·`vercel-cli-with-tokens`도 Snyk Med Risk다.
  - `TASTE_SKILL_HISTORY=.taste-skill/history.json`을 붙여 `draw.mjs`로 방향 셋과 전체 시트를 받았다. 기록은 프로젝트의 `.taste-skill/`에만 남았고 홈 폴더의 `~/.taste-skill`은 생기지 않았다. git은 그 폴더를 무시했다.
  - `inspect.mjs`는 이 기기의 Chrome을 찾아 세 너비(1440, 768, 390px)의 화면과 `report.json`을 `.taste-skill/inspect/`에 남겼다. `lint.mjs apps/web/src`는 Better-T-Stack 기본 파일(Geist Mono, `<hr`, `text-indigo-600`, mode-toggle의 `transition-all`·`scale-0`)을 걸었다. 그래서 lint는 이번 화면의 파일만 검사하고 범위 밖 파일은 보고만 하게 했다.
  - 시트는 서체를 Google Fonts `<link>`로 부르라고 한다. 서체는 impeccable-map "서체"대로 `next/font`로 받게 했다.
- 한계: 실제 화면 하나를 taste로 만들어 critique·audit까지 잇는 라운드는 돌리지 않았다. Codex의 `$design-taste-frontend` 호출과, 고르지 않은 화면에서 스스로 불렸을 때 규칙대로 물러서는지는 확인하지 않았다. 2.1.0부터 2.1.3까지 10월 18일과 19일에 나와 판이 아직 흔들린다.

## 두뇌·과설계 방지 스킬 선택 설치 (2026-10-20)

두뇌(superpowers, agent-skills, gstack, oh-my, pstack)와 과설계 방지 스킬(ponytail, caveman, karpathy)을 기본 설치에서 빼고, 프로젝트마다 하나씩 고르게 했다(`--brain`, `--simplicity`, 기본 `none`). mattpocock 필수 세 개는 늘 설치하고 나머지는 `--matt`, i-have-adhd는 선택 묶음이다. 결정과 상세 실측은 [두뇌·과설계 방지 선택 설치 보고서](../../docs/reports/2026-10-20-brain-selection/README.md)에 있다.

- 판: macOS(darwin arm64), Node v24.22.0, pnpm 12.14.0, Claude Code 2.1.304, codex-cli 0.163.0, skills CLI 1.7.4, oh-my-codex 0.21.17, create-better-t-stack 3.47.0.
- 테스트: 두 템플릿 `node --test 'templates/<템플릿>/tests/*.test.mjs'` 각 314개 통과(skill-creator `quick_validate`는 PyYAML이 있는 Python으로 실행).
- 실제 Better-T-Stack 프로젝트(neon)에서 확인했다.
  - 인자 없이 설치하면 두 항목 모두 `none`이고, 전역에 켜진 superpowers·OMC·ponytail·frontend-design과 gstack 개인 스킬을 `.claude/settings.local.json`으로 그 프로젝트에서만 껐다.
  - superpowers + ponytail → caveman → karpathy → none 순서로 바꿀 때마다 이전 설치본을 출처로 지우고 `skills:check`가 exit 0이었다.
  - oh-my를 고르면 OMC 플러그인과 `omx setup`, none으로 바꾸면 `omx uninstall --scope project`로 지웠다. `prokit-*` 에이전트와 `.omx/plans` 같은 작업 기록은 남았다(`--purge`는 `.omx/` 전체를 지워 쓰지 않는다).
  - agent-skills → pstack → gstack → none 순서로 바꿀 때도 이전 플러그인과 스킬을 출처로 지우고 `skills:check`·`agents:check`가 exit 0이었다. gstack은 이 기기의 전역 본체를 썼고, 고르면 그 개인 스킬 끄기 항목을 지우고 none으로 바꾸면 다시 껐다.
  - `--brain mattpocock --matt research,wizard`는 두뇌를 기록하고 추가 스킬만 설치했다(따로 설치하는 것이 없다). none으로 바꿔도 추가 스킬은 남았고 `skills:check`는 exit 0이었다.
  - 키가 없는 옛 구성(superpowers·OMC·OMX·ponytail 설치)은 `skills:check`가 충돌로 exit 1을 냈고, `--brain none --simplicity ponytail`로 정리한 뒤 exit 0이었다.
- 실제 Claude Code 세션에서 `prokit-init`으로 처음부터 끝까지 만들었다. 작업 폴더에 pro-kit을 두고 PRD를 넣은 요청을 보냈고, 세션은 질문 화면 두 번(두뇌·과설계 방지·응답 방식, 추가 스킬 네 묶음)으로 고르게 한 뒤 `--brain none --simplicity ponytail --matt tdd --optional i-have-adhd`로 설치했다. 추가 스킬 세 묶음을 비워 제출해도 진행했다. 5432가 쓰이고 있어 `DB_PORT`로 바꿔 DB를 띄웠고, 첫 마이그레이션, `skills:check`·`agents:check`·`check-types`·`biome check .`(모두 exit 0), `docs/first-request.md`를 넣은 커밋까지 마쳤다. PRD 없이 보낸 요청은 PRD 요청 하나만 보냈고, "없어"라는 답에는 만들지 않고 끝냈다.
- 한계: gstack 본체를 `--with-global`로 새로 받는 경로는 확인하지 않았다(이 기기에 이미 있다). `/i-have-adhd`·`/caveman` 사용자 호출, mattpocock `code-review`·`prototype`·`research`와 하네스 내장 명령의 우선순위는 확인하지 않았다. OMX 제거 뒤 `.codex/config.toml`의 `model` 줄과 `.gitignore`의 OMX 줄은 남는다.

## 남은 한계 재검토: lease·실행 뒤 추정·부팅 ID·측정 속도 (2026-10-14)

바로 아래 절에 남긴 한계를 다시 검토해 고쳤다(Linux·WSL 전용 항목 제외). 그 절은 "실행 뒤 측정이 unknown이면 exit 75"를 사용자 결정으로 적었다. 하지만 사용자가 정한 것은 실행 중 unknown은 경고만 하고 시작 전 검사는 그대로 막는 것뿐이었다. 실행 뒤 75는 원래 설계가 남은 것이라 이번에 고쳤고, 아래 절들의 표기도 바로잡았다.

- 실행 뒤 측정: 전체 측정이 제한 시간 안에 끝나지 않으면 다음 순서로 판정한다.
  - 실행 전 전체 측정에 이번 실행이 만든 compiler cache를 다시 재서 더하고, 여유 공간은 statfs로 다시 읽어 같은 예산 기준(`checkResources`)으로 판정한다.
  - 예산 안이면 명령의 종료 코드를 그대로 돌려주고 `after-inventory-estimated`를 남긴다.
  - 추정이 예산을 넘으면 전처럼 이번 캐시를 정리한다. 명령이 자기 캐시를 지웠으면 0으로 본다.
  - 이것마저 재지 못하거나 정책 파일을 읽지 못하면 75다. 시작 전 검사의 unknown은 그대로 막는다(사용자 결정).
- 다른 환경의 lock(lease): lock에 `lease`(2초)를 적는다. guard는 lock을 잡는 동안 따로 띄운 `sh`로 lock을 2초마다 `touch -c`한다.
  - 다음 가운데 하나라도 살아 있으면 이어 간다. guard, lock에 적힌 자식 그룹, 그 종류가 띄운 Next(dev lock은 pid, build lock은 `lsof -t`)다. lock이 다른 실행의 것(token)으로 바뀌면 멈춘다.
  - 다른 환경의 lock은 6초 동안 ino·mtime을 지켜보고, 그대로면 회수한다. 시계는 비교하지 않는다.
  - 회수자의 `.recover`에도 lease를 적고, 기다리는 동안 건드린다. 기다리다 Ctrl+C로 죽은 회수자의 `.recover`도 다른 환경이 회수한다(리뷰 지적).
  - lease 프로세스가 시작하지 못하거나 실행 중에 끝나면 lock에서 `lease`를 지운다. 다른 환경은 그 lock을 확인할 수 없는 것(산 것)으로 본다(리뷰 지적).
  - 다른 환경의 끝난 `clean.lock`은 실행할 때 회수해, 실행마다 다시 기다리지 않는다(리뷰 지적).
  - `clean --apply`는 lease가 끊긴 다른 환경의 lock을 회수한 뒤 그 실행의 기록을 정리 후보로 본다. 마운트 경로가 다른 환경의 기록은 같은 디렉터리인지 확인할 수 없어 지우지 않고 그 환경의 `clean`에 남긴다.
  - BusyBox의 `lsof`는 인자를 무시하고 모든 파일을 출력해, pid 없는 build lock이 남으면 lease가 끝나지 않았다(실측에서 찾음). `lsof -t` 출력이 pid만일 때만 실행 중으로 본다.
- 컨테이너의 pid 네임스페이스:
  - 컨테이너를 멈추고 새로 띄우면 커널이 끝난 네임스페이스 번호(`pid:[4026532658]`)를 다시 줬다.
  - 두 컨테이너 모두 guard pid가 2라, 새 컨테이너는 남은 lock을 자기 자신의 것으로 보고 막혔다(옛 판도 같다, 실측에서 찾음).
  - 네임스페이스에 그 init(pid 1)의 시작 시각을 붙여 구분한다.
- macOS 부팅 표시:
  - 부팅 시각(초) 대신 `kern.bootsessionuuid`를 쓴다. 시계를 바꿔도 그대로라 1분 넘는 시계 변경도 오판하지 않는다.
  - lock에 `os`를 적어 OS가 다른 lock을 다른 환경으로 본다.
  - 부팅 시각만 적은 옛 형식은 부팅 시각으로 비교한다(리뷰 지적).
- 측정 속도:
  - 측정기가 디렉터리를 16개까지 동시에 읽는다. 디렉터리와 링크는 readdir 형식으로 가려 파일만 lstat한다.
  - 큰 디렉터리는 256개씩 나눠 lstat한다(리뷰 지적, 15만 항목 디렉터리 하나에서 메모리 4배).
  - 결과(파일 수·바이트·링크·하드 링크 중복 제거)는 옛 판과 같았다.

실측(Podman 6.0.2 libkrun 머신, `node:24-slim`·`alpine:3.21` 컨테이너, macOS 호스트와 같은 폴더를 virtiofs로 공유):
- 공유 폴더의 mtime 변경은 호스트→컨테이너, 컨테이너→호스트 모두 0.5초 안에 보였다.
- lease:
  - 컨테이너 guard가 실행 중이면 호스트 `run`은 6.1초 지켜본 뒤 "다른 환경의 guard가 실행 중이다"로 거부했다(exit 2). 반대 방향도 같다.
  - 컨테이너 guard만 SIGKILL해도 남은 자식이 lease를 이어 거부했고, `clean --apply`도 exit 1이었다.
  - 자식을 끝내고 그 종류의 Next dev(pid)만 남겨도 거부했다. Next까지 끝나면 6.2초 뒤 회수하고 실행했다.
  - 컨테이너를 통째로 멈추면(`podman stop`) 6.2초 뒤 회수했다.
  - 호스트 회수자가 기다리다 Ctrl+C로 죽어 `.recover`가 남아도, 새 컨테이너가 `.recover`와 lock을 차례로 회수하고 12초에 실행했다.
  - 컨테이너가 남긴 소유 기록은 호스트 `clean`이 남겼고, 새 컨테이너의 `clean`이 그 캐시를 정리했다.
  - lease 스크립트를 BusyBox ash와 dash(lsof 설치 전후)에서 돌렸다. guard·자식 그룹(`kill -0 -N`)·Next pid·build lock(`lsof -t`)으로 이어 가고, 모두 끝나면 멈추고, token이 다르면 바로 멈췄다. `touch -c`는 파일을 만들지 않았다.
  - 모든 실행 뒤 남은 lease 프로세스는 없었다.
- 측정(파일 4.7만 개, 1GB `node_modules`를 마운트):
  - 측정만: 옛 판 61\~90초, 새 판 19\~24초. 호스트는 0.66초에서 0.46초로 줄었다.
  - guard 실행(`run --kind build`): 옛 판은 실행 전 측정이 30초 제한에 걸려 명령을 시작하지 못했다(30.1초, exit 75). 새 판은 명령을 실행하고 exit 0이었다(실행 전후 측정을 합쳐 27\~33초).
  - 캐시가 빈 첫 측정은 102초까지 걸렸다. 이때는 여전히 실행 전 검사가 시간 초과다.

리뷰: 독립 리뷰(`oh-my-claudecode:code-reviewer`)는 COMMENT였다(HIGH 0, MEDIUM 4, LOW 10).
- 반영한 MEDIUM 4건:
  - 남은 다른 환경 `.recover`
  - 남은 `clean.lock` 때문에 실행마다 기다린 것
  - 옛 부팅 표시 형식
  - 끊긴 lease를 그대로 광고한 것
- 반영한 LOW:
  - lstat 한도
  - build lock lsof
  - token
  - lease 정지 대상
  - 대기 상한
  - 추정의 지운 캐시와 설명
  - 테스트 시간 창, 섞인 부팅 형식, 남은 lease 프로세스 검사
- 받아들인 것: 하드 링크가 여러 분류에 걸치면 어느 분류로 셀지는 순서에 따라 다르다(합계는 같다). d_type이 없는 파일 시스템의 드문 경쟁은 그대로 둔다.
- 리뷰가 확인하지 못한 BusyBox는 위 실측에서 돌렸고, 그때 lsof 문제를 찾았다.

확인:
- 두 템플릿 `node --test`는 각각 299/299를 두 번씩 통과했다. `scripts/*.test.mjs`는 105/105였고, `doc-values --check`와 `handbook` 테스트도 통과했다.
- 공통 스크립트와 테스트는 두 템플릿에서 바이트가 같다. Biome 형식은 설치된 Better-T-Stack 프로젝트의 Biome 2.5.14로 맞췄다.
- 독립 검증(`oh-my-claudecode:verifier`)은 동작 항목(실행 뒤 추정, lease 쓰기와 읽기, 환경 표시, 측정)을 모두 확인했다. 컨테이너를 10번 띄우는 동안 같은 네임스페이스 번호가 6번 다시 나왔고, init 시작 시각은 매번 달랐다.
- 그 검증이 짚은 것을 고쳤다:
  - 남은 자리표시
  - 전체 실행의 부하에서 한 번 실패한 테스트. macOS에서 거둬지기 전의 좀비 그룹은 `EPERM`이라, 이제 `ESRCH`가 될 때까지 기다린다.
  - 시작 전 unknown이면 75이고 명령을 시작하지 않는다는 테스트 추가
  - handbook의 공유 폴더 조건
- 받아들인 차이(검증이 짚음): 여러 분류에 걸친 하드 링크는 실행마다 다른 분류로 셀 수 있다. 합계는 같지만 `residual`은 총량에 들지 않는다. 그래서 그런 링크가 큰 프로젝트에서는 총량 경고가 흔들릴 수 있다.

남은 한계:
- 캐시가 빈 상태에서 컨테이너에 마운트한 큰 프로젝트를 처음 재면 실행 전 측정이 30초를 넘어 exit 75다. `.dev-cycle.json`의 `resources.full.workerTimeoutMs`(밀리초)로 늘린다.
- lease는 공유 폴더가 mtime 변경을 몇 초 안에 보여 줄 때만 맞다. virtiofs(Podman 머신)만 쟀다.
  - 속성을 오래 캐시하는 sshfs·NFS·9p(`cache=loose`) 공유에서는 살아 있는 lock을 끝난 것으로 볼 수 있어 지원하지 않는다.
  - 여러 컴퓨터가 네트워크 폴더로 한 프로젝트를 함께 쓰는 경우도 지원하지 않는다.
- 다른 환경의 lock을 만나면 6초를 기다린다(남은 `.recover`까지 있으면 12초).
- 다른 환경에서 guard와 turbo가 함께 강제 종료돼 남은 `next build`는 그 환경에 `lsof`가 있어야 lease가 이어진다. BusyBox·lsof 없는 이미지에서는 끝난 것으로 본다.
- lease 프로세스를 직접 죽이면 lock에서 lease가 빠져 다른 환경은 그 lock을 회수하지 않는다. 그 실행이 끝난 뒤 손으로 지운다.
- `--init` 없이 띄운 컨테이너에서 좀비가 거둬지지 않으면 lease가 끝나지 않는다(막는 쪽).
- 컨테이너 크기는 보여 주기만 하고 예산에 넣지 않는다.
- Linux·WSL 호스트의 `boot_id`·네임스페이스 판정은 컨테이너(Podman VM의 Linux) 실측과 Linux에서만 도는 테스트로만 확인했다. WSL은 실측하지 않았다.

## 남은 한계 보완과 Supabase 로컬 스택 실측 (2026-10-14)

아래 절(같은 날)에 남긴 한계를 고쳤다. Linux·WSL에서만 확인할 수 있는 항목은 사용자 요청으로 실측에서 뺐다. 새 Supabase 프로젝트에 설치하고 로컬 스택을 띄워 실제로 돌린 뒤 스택을 지웠다.

- 자식을 띄운 직후의 틈: guard가 자식을 띄우고 그룹을 lock에 적기 전에 죽으면 남은 자식을 회수 때 보지 못했다. 이제 명령은 `sh`가 fd 3을 기다리는 상태로 뜬다. guard가 자식 그룹을 lock과 소유 기록에 적은 뒤에만 풀어 준다. guard가 그 전에 죽거나 기록에 실패하면 fd 3이 닫혀 명령은 시작되지 않는다. 풀어 준 뒤에는 `exec`로 바뀌므로 pid, process group, 종료 코드가 명령 그대로다. 명령을 찾지 못하면 spawn 오류(exit 2) 대신 127로 끝난다.
- 남은 회수 mutex: 회수 도중 죽어 남은 `.recover`는 다음 회수가 한 단계 위 mutex(`.recover.recover`, 두 단계까지)를 잡고 같은 방식으로 지운다. `clean.lock`과 그 `.recover`가 함께 남아도 `clean`이 스스로 푼다. `clean --apply`도 남은 `.recover`를 이 절차로만 지운다. 위 단계를 거치지 않고 지우면 상호 배제가 깨진다. 세 단계가 모두 막히면 `clean --apply` 안내를 낸다.
- 다른 환경의 lock: lock에 Linux pid 네임스페이스(`/proc/self/ns/pid`)를 적는다. 다음 두 경우는 생사를 확인할 수 없는 것으로 보고 회수·정리하지 않는다.
  - 부팅 표시의 종류가 다른 경우(macOS 부팅 시각과 Linux `boot_id`)
  - 같은 부팅에서 pid 네임스페이스가 다른 경우

  이때는 지울 lock 파일을 알려 준다. 재부팅으로 `boot_id`가 바뀐 lock은 네임스페이스가 달라도 죽은 것으로 보고 회수한다(리뷰 지적, 아래).
- 소유 기록이 끊긴 캐시: 소유 기록에 guard pid, 부팅 표시, 자식 그룹을 적는다. 강제 종료로 끝을 적지 못한 기록도 guard와 자식 그룹이 모두 끝났으면 `clean` 후보다. 주인이 살아 있거나 확인할 수 없는 기록은 지우지 않고 다음 `clean`이 다시 본다. 기록은 임시 파일에 다 쓴 뒤 바꿔서 깨진 기록이 남지 않는다.
- turbo 작업 그룹: turbo는 작업마다 process group을 따로 만든다. 그래서 guard와 turbo가 함께 강제 종료되면 Next가 자식 그룹 밖에 남았다. 다음 `pnpm dev:web`은 lock을 회수한 뒤 `EADDRINUSE`로 실패했다(실측에서 찾음). 이제 Next를 띄우는 종류는 그 종류의 Next lock이 남아 있는 동안 회수하지 않는다. `build`는 `.next/lock`, `dev`·`dev-web`은 `.next/dev/lock`을 본다. 거부할 때는 그 Next를 끄라고 알린다.
- `pnpm dev:web`의 캐시: guard 종류 이름에 `:`를 쓸 수 없어 `dev:web`은 `dev-web`으로 실행된다. 이 종류가 표준 캐시 목록에 없어서 `dev:web`이 만든 캐시에는 소유 기록이 없었고 `clean`이 지울 수 없었다(실측에서 찾음). 목록에 더했다.
- 컨테이너 저장소: `resource check`가 Podman·Docker의 `system df`(10초 제한)로 이미지·컨테이너·볼륨 크기와 회수 가능한 크기를 `containers`로 보여 준다. podman이 응답하지 않으면 docker를 다시 기다리지 않는다. 엔진이 관리하는 자원이라 예산에 넣지 않고 지우지도 않는다.
- 위임 전후 대조: `delegation diff`에 기준 파일을 절대 경로로 주면 usage(exit 2)로 거부했다. 에이전트는 절대 경로를 쓰라는 규칙 때문에 그렇게 준다(행동 eval에서 찾음). 프로젝트 안이면 받고, 밖이면 그대로 거부한다.
- 라운드 날짜: 대조표 마커의 `opened`가 UTC 날짜였다. 한국 시간 0\~9시에 라운드를 열면 전날로 찍혔다(실측에서 찾음). 아카이브처럼 한국 시간으로 고쳤다.
- supabase의 `prokit-db`: drizzle-kit이 만든 커스텀 마이그레이션 파일에는 끝 줄바꿈 없는 주석 한 줄만 있다. RLS 네 줄을 `>>`로 바로 덧붙이면 첫 줄이 주석에 붙는다. 그러면 `user` 테이블의 RLS가 꺼진 채 적용된다(실측에서 찾음, advisors가 `rls_disabled_in_public`으로 잡았다). 스킬에 주석 다음 줄부터 쓰라고 적었다.
- 이름: supabase 검증 기록 도입부의 옛 링크 글(`bts-next-neon`)을 고쳤다.

Supabase 실측(scratchpad, Better-T-Stack 3.44.3 `--db-setup supabase --manual-db`, Next.js 16.4.0, Supabase CLI 2.120.0, Podman 6.0.2):
- 설치·DB:
  - `install.sh` exit 0, 프로젝트 스킬 47개.
  - `supabase init`, `project_id` 변경, README의 `supabase start -x …`가 67초에 끝났다.
  - `-x`로 DB만 띄워도 CLI는 gotrue·realtime·storage-api 이미지까지 받았다. postgres를 합쳐 약 2.7GB다.
  - 첫 마이그레이션과 `enable_rls_auth`를 적용한 뒤 advisors `No issues found`(위 함정을 고친 뒤).
  - `pnpm check`, `skills:check`, `agents:check`, `check-types`, `biome check .` 모두 exit 0.
- 앱과 DB: guard로 감싼 `pnpm dev:web`에서 홈 200, 회원 가입(`/api/auth/sign-up/email`)과 로그인이 200이었다. 가입한 사용자 행은 RLS를 켠 `public.user`에 저장됐다.
- 시작 게이트: lock과 소유 기록에 `childPgid`가 적혔다. 그 그룹의 리더는 `exec`로 바뀐 `pnpm`이었고 `sh`는 남지 않았다.
- 끄기와 종료 코드:
  - SIGINT로 끄면 exit 75였다. 끄고 켜기를 5번 해도 남은 Next와 포트 점유가 없었다.
  - 감싼 명령의 exit 7은 그대로 전달됐다. 없는 명령은 127이었다.
- 강제 종료:
  - guard만 SIGKILL하면 다음 실행은 exit 2, `clean --apply`는 exit 1이었다.
  - guard와 turbo를 함께 SIGKILL하면 Next만 남는다. 다음 실행은 "Next가 아직 실행 중이다(apps/web/.next/dev/lock)"로 거부됐다. 고치기 전에는 회수한 뒤 `EADDRINUSE`로 실패했다.
  - Next를 끈 뒤에는 끝을 적지 못한 dev 캐시(100MB)가 `clean` 후보가 되어 정리됐다. 고치기 전에는 후보가 아니었다.
  - 다음 `pnpm dev:web`은 남은 lock을 회수하고 200이었다.
- build: guard로 감싼 `pnpm build` exit 0, build 캐시 109MB를 `clean --apply`로 정리했다.
- 컨테이너 lock(`node:24-alpine` 컨테이너에서 guard 실행, 같은 폴더를 마운트):
  - 다른 컨테이너의 옛 판은 컨테이너 A의 살아 있는 lock을 회수하고 명령을 함께 실행했다(guard pid 64가 그 컨테이너에 없음). 새 판은 그 컨테이너와 macOS 호스트 모두 회수하지 않고 지울 파일을 안내했다.
  - A를 SIGKILL로 끝낸 뒤에도 호스트는 회수하지 않았고 `clean --apply`는 exit 1이었다. 안내대로 lock을 지운 뒤에는 exit 0이었다.
  - guard pid가 1이나 작은 수일 때는 옛 판도 막혔다. 그 번호가 이쪽 컨테이너의 node 자신이나 스레드와 겹쳤기 때문이다.
- 컨테이너 저장소:
  - 스택을 띄웠을 때 `containers`는 이미지 3.25GB(회수 가능 1.45GB)·볼륨 1.36GB였고, `check`는 pnpm 시작을 포함해 약 2초였다.
  - 스택을 멈춘 뒤에는 이미지 3.42GB(회수 가능 2.94GB)였다.
  - 이번에 받은 이미지 5개를 지운 뒤에는 이미지 0.55GB로 원래와 같았다.
- 정리: `supabase stop --no-backup`으로 이 프로젝트의 컨테이너와 볼륨을 지웠다. 이번에 받은 이미지(supabase 4개, node 1개)도 지워 이미지 목록과 볼륨 수가 시작 전과 같다. project scope Claude 플러그인 4건을 해제했다.

행동 eval(skill-creator 방식, supabase 설치 프로젝트, 실행마다 한 번):
- 이전 판(v0.1.4) 스킬과 현재 스킬을 비교했다. 대상은 지난 커밋에서 바뀐 스킬 글이다.
  - ponytail 지적 처리: 기존 eval 36
  - 위임 전후 대조: 새 eval. 배정 밖 `README.md` 수정을 찾는지 본다.
  - `delegation accept`의 `--scope tasks/todo.md`: 새 eval. 명령만 만든다.
- 통과율은 두 판 모두 100%로 이 기대 항목들은 두 판을 가르지 못했다. 이전 판도 코드와 옛 규칙("버그·보안 수정은 증거와 회귀 검사 뒤 반영")으로 같은 결론에 이르렀다. 예컨대 accept 명령은 `dev-cycle.mjs`를 읽고 `tasks/todo.md`를 넣었다.
- 평균 시간은 현재 153초·이전 180초, 토큰은 131k·146k였다. 실행마다 한 번이라 이 차이는 판단 근거로 쓰지 않는다.
- 현재 판 eval에서 `delegation diff`의 절대 경로 거부를 찾아 위에서 고쳤다.

리뷰: 독립 리뷰(`oh-my-claudecode:code-reviewer`)의 판정은 APPROVE였다.
- 퍼즈: 회수 지점 다섯 곳과 자식 실행 중에 무작위 SIGKILL을 넣었다. guard 8\~10개로 약 300번 실행하고 약 150번 강제 종료했는데 겹친 실행은 0번이었다.
- 지적은 MEDIUM 1건, LOW 9건이었다. 고친 것:
  - MEDIUM: 재부팅 뒤에도 네임스페이스가 다르면 죽은 lock을 영영 회수하지 않던 것. Linux·WSL2·컨테이너가 영향을 받는다.
  - 세 단계 회수가 막혔을 때의 안내.
  - 그룹 기록 콜백이 실패하면 guard가 끝나지 않던 것.
  - 그룹 기록에 실패해도 명령을 시작하던 것.
  - 다른 종류의 Next가 회수를 막던 것.
  - 확인할 수 없는 기록까지 지우던 것.
  - 원자적이지 않은 기록 쓰기.
  - 엔진 대기 두 번.
- 받아들인 것: 없는 명령의 위임 영수증이 `executed: true`, exit 127로 남는다(결과는 전과 같이 `blocked`). `clean`과 회수가 같은 순간에 겹치면 한 번 거짓 실패할 수 있다(다시 실행하면 된다).
- 고친 뒤 독립 검증(`oh-my-claudecode:verifier`)은 11개 항목 모두 PASS(APPROVE)였다. 그때 나온 테스트 공백 가운데 세 단계 회수 안내 테스트를 더했다. 기록 실패 때 명령을 시작하지 않는 것과 엔진 시간 초과는 검증 스크립트로만 확인했다.
- 검증 중 두 템플릿 테스트를 한 번의 `node --test`로 함께 돌리면, 기존 테스트 하나("남은 reviewer child…")가 같은 임시 폴더 이름을 세어 실패한다. 템플릿별로 돌리는 정해진 방식에서는 통과한다.

확인:
- 두 템플릿 `node --test` 295/295, `scripts/*.test.mjs` 105/105. `doc-values --check`와 `handbook` 테스트를 통과했다.
- 공통 스크립트는 두 템플릿에서 바이트가 같고, Biome 형식도 같다.
- 마지막 전체 실행 직전에 Homebrew가 python@3.15를 설치해 `python3` 링크가 바뀌었다(이 세션 명령이 아니다). 새 python에는 `yaml`이 없어 `skills.test`의 `quick_validate` 9건이 실패했다. 전역 환경은 바꾸지 않고 python 3.14를 PATH 앞에 두어 다시 돌렸고 모두 통과했다.

남은 한계(위 "남은 한계 재검토" 절에서 고치거나 다시 적었다):
- 실행 뒤 측정이 unknown이면 성공한 명령도 exit 75다(원래 설계다. 사용자 결정으로 적은 것은 잘못이었다).
- 다른 환경(컨테이너·다른 OS)의 lock은 생사를 알 수 없어 안내대로 손으로 지운다. 같은 부팅에서 컨테이너만 다시 시작한 경우도 그렇다.
- 컨테이너 안에서 macOS 프로젝트를 마운트해 guard를 돌리면 전체 측정이 제한 시간(10초) 안에 끝나지 않는다. 그래서 실행 전 검사가 unknown이 되어 exit 75다. 컨테이너 안 실행은 지원 범위가 아니다.
- macOS에서 시계를 1분 넘게 바꾸면 그 전에 잡은 lock을 재부팅 전 것으로 오판할 수 있다(원래 있던 한계). 캐시 정리는 Next lock 확인이 마지막에 막는다.
- 컨테이너 크기는 보여 주기만 하고 예산에 넣지 않는다.
- Linux·WSL의 `boot_id`·네임스페이스 판정은 컨테이너(Podman VM의 Linux) 실측과 Linux에서만 도는 테스트로만 확인했다. WSL은 실측하지 않았다.
- 행동 eval은 각 한 번이고 기대 항목이 두 판을 가르지 못했다.

## 남은 위험 보완과 설치 실측 (2026-10-14)

2026-10-13 절에서 남겨 둔 항목과 위험을 고치고, 새 Better-T-Stack 프로젝트에 설치해 실제로 돌렸다.

- `resource clean`: 실행이 끝나면 guard가 만든 compiler cache의 소유 기록(`.prokit/resource-guard/compiler-*.json`)에 경로, dev/ino, 실행·자식 종료를 남긴다. CLI `clean`은 표준 경로(`apps/web/.next/cache/turbopack`, `apps/web/.next/dev/cache/turbopack`)이고 그때 만든 디렉터리이며 실행과 자식이 끝난 기록만 후보로 본다. `--apply`는 살아 있는 guard lock이나 실행 중인 Next(Next 16이 실행 중에만 두는 `.next/lock`·`.next/dev/lock`)가 있으면 exit 1로 거부한다. lock 안에서는 후보를 `.prokit/resource-guard/trash-*`로 옮기기만 하고 지우기는 lock 밖에서 한다. 그래서 지우다 끊겨도 lock이 남지 않고 다음 `clean`이 마저 지운다. 남은 기록은 모두 지운다. 잘못된 옵션은 exit 2다.
- lock 회수와 창 닫기: guard가 SIGKILL로 죽거나 터미널을 닫으면(SIGHUP) lock이 남아, 다음 `pnpm dev`가 "이미 실행 중이거나 상태가 불명확하다"로 늘 exit 2였다(실측에서 찾음). 이제 SIGHUP을 받으면 자식 그룹을 끄고 lock을 푼다. lock은 내용을 다 쓴 임시 파일을 hard link로 올려 빈 lock이 보이는 순간이 없다. 죽은 lock은 `.recover` mutex를 잡은 동안 다시 확인하고 지운다. lock에는 부팅 시각과 자식 그룹을 적어, 재부팅 전 lock은 죽은 것으로, guard가 죽어도 자식 그룹이 살아 있으면 산 것으로 본다. 다른 사용자의 프로세스(EPERM)는 살아 있는 것으로 본다.
- 정리와 실행의 경쟁: guard는 `clean.lock`을 잡은 살아 있는 정리가 있으면 실행을 시작하지 않고 exit 75로 끝난다(`resource-clean-running`). 실행 중 정리가 CLI 정리와 겹치면 실행을 실패시키지 않고 `resource-clean-skipped`만 남긴다. 사용자가 신호로 끄거나 시간 초과로 끈 명령은, 예산 초과로 끄는 중에 신호가 와도, 끝난 뒤 다시 실행하지 않는다. `--kind clean`은 받지 않는다. `export:html`은 guard가 막은 실행(exit 75)의 이유를 출력한다. 복사본에는 원본의 `.prokit`(guard lock·기록)을 넣지 않는다. 넣으면 원본의 살아 있는 `clean.lock`이 복사본의 `pnpm install`을 exit 75로 막았다(고치기 전 코드로 재현). 두 경우는 `tests/export-html.test.mjs`가 본다.
- 측정 지연 중 statfs는 비동기로 시간 제한을 두어, 응답 없는 파일 시스템에서도 실행 감시와 신호 처리가 멈추지 않는다. `resources.roots`의 문자열 항목도 처리한다.
- 측정 지연 중 여유 공간: 측정이 unknown이어도 statfs로 여유 공간을 읽어, 차단 한계 이하이면 block으로 본다. 실행 중에도 확인된 예산 초과로 멈춘다.
- 보조 스크립트: `dev-cycle.mjs`는 `delegation.mjs`·`resource-guard.mjs`를 불러오지 못해도 돈다. 그 스크립트를 쓰는 명령만 exit 2로 실패하고 `secrets`·`table` 등은 그대로 동작한다.
- `audit --packet`: 완료 판정이 막힐 때 packet 자체의 문제(실패한 명령 등)를 함께 보여 준다. context에 baseline이 없으면 문제 목록 대신 `TypeError`가 나던 것과, receipt 목록이 없으면 실패한 명령 검사를 건너뛰던 것을 고쳤다. CLI `close`는 packet을 받지 않는다(통과할 수 없는 경로였다).
- `dev-cycle resource`: 옵션 오류나 이미 실행 중인 guard 같은 실행 오류가 exit 1(예산 초과)로 나갔다. `resource-guard.mjs`를 직접 부를 때처럼 exit 2로 맞췄다(실측에서 찾음).
- 위임 인수(`delegation accept`): 라운드 중에는 대조표 `tasks/todo.md`가 늘 `--base` 이후 변경이라 검사 전에 막혔다. `--scope tasks/todo.md`를 함께 주도록 문서에 적었다(실측에서 찾음).
- 이름: 템플릿 README 제목과 스킬 제목에 남은 옛 이름(BTS)을 프로킷으로 고쳤다. 생성기를 뜻하는 약자는 사용자가 읽는 문서·스킬·에이전트·설치 메시지에서 Better-T-Stack으로 풀어 썼다. 과거 검증 기록, 설계 문서, eval 입력은 당시 기록이라 그대로 뒀다.

설치 실측(scratchpad, Better-T-Stack 3.44.3, Next.js 16.4.0, Node 24.21.0, pnpm 12.10.1, Podman 6.0.2):
- 설치: `install.sh` exit 0, 프로젝트 스킬 50개, `dev`·`dev:web`·`build` guard 래퍼. 로컬 DB는 5432·5433이 사용 중이라 README의 `DB_PORT=5434` 방식으로 띄웠고 첫 마이그레이션 적용, `pnpm check`, `skills:check`, `agents:check`, `check-types`, `biome check .` 모두 exit 0.
- 측정 시간: 파일 38,945개에서 빠른 측정 0.55\~1.28초(pnpm 시작 포함), 전체 측정 약 0.5초.
- `secrets`: `delegation.mjs`를 빼면 옛 판은 exit 1(`ERR_MODULE_NOT_FOUND`), 새 판은 exit 0. `resource-guard.mjs`에 문법 오류를 넣어도 `secrets`는 exit 0이고 `resource check`만 exit 2.
- 위임 전후 대조: 배정 안 변경만 exit 0, 배정 밖 `README.md` 수정은 exit 1(`outside`), scope 없이 대조하면 변경 전체가 `outside`로 exit 1, 수행자 커밋은 `headChanged`로 exit 1, 항목을 지운 기준 파일과 없는 파일은 exit 2.
- 라운드: LF·CRLF로 끝나는 증거 파일을 `evidence`가 받아들였고, `audit`·`close` exit 0. 옛 `delegation=required` 마커가 남은 라운드도 `close` exit 0. exit 1 검사를 담은 packet은 `audit --packet`이 "실패한 command를 완료 증거로 냈다"로 거부했다. `close --packet`은 exit 2. `delegation accept`에 실패하는 검사를 주면 Codex 리뷰 전에 `blocked`.
- guard로 감싼 `pnpm dev`: 빠른 측정을 2초 간격·1ms 제한으로 바꿔 매번 unknown이 되게 한 채 30초 동안 요청 10번이 모두 200이었다. guard에 SIGINT를 보내자 자식 프로세스가 모두 끝나고 exit 75, 소유 기록은 실행·자식 종료로 바뀌었다. 실행 중 `clean --apply`는 후보 0개로 아무것도 지우지 않았다.
- `resource clean`: 끈 뒤 dev 캐시 70MB, guard로 감싼 `pnpm build` 뒤 build 캐시 109MB를 후보로 잡아 `--apply`로 정리했다. 같은 상태에서 옛 판 `clean --apply`는 "검증된 compiler cache 소유권이 없다"로 0개였다. 정리한 뒤 `pnpm build` exit 0.
- 컨테이너 저장소: Podman VM 디스크(논리 93GB, 할당 4.5GB)가 프로젝트와 같은 APFS Data 볼륨에 있어 여유 공간 검사에 반영된다. 컨테이너 이미지·볼륨 크기 자체는 재지 않는다.
- lock 회수: 고치기 전에는 guard에 SIGHUP을 보내면 lock이 남고 `next dev`가 고아로 계속 돌았으며, 다음 `pnpm dev`가 exit 2였다. 고친 뒤 SIGHUP은 exit 75, 자식 종료, lock 해제였다. SIGKILL로 lock을 남겨도 다음 `pnpm dev`가 lock을 회수해 200으로 응답했다.
- guard 밖 Next: `apps/web`에서 `next dev`를 직접 띄운 동안 `clean --apply`는 "실행 중인 Next dev·build가 있다"로 exit 1, 끈 뒤에는 build 캐시를 정리했다. 강제 종료로 소유 기록이 끊긴 dev 캐시(117MB)는 후보가 아니어서 남았다.
- 상류 동작: Next 16.4 dev는 시작할 때 Better-T-Stack이 만든 `apps/web/AGENTS.md`의 관리 블록 제목(`#`)을 `##`로 다시 쓴다. 이 변경은 dev-cycle 케이스를 올리지 않았다.
- 리뷰 반영 뒤 다시 잰 것: guard를 SIGKILL로 죽이고 고아가 된 `next dev`가 살아 있는 동안 같은 kind 실행은 exit 2(회수하지 않음), 고아를 끈 뒤에는 exit 0. guard 밖 `next build`가 도는 동안 `clean --apply`는 exit 1, 아무도 열지 않은 채 남은 `.next/lock`은 막지 않고 build 캐시를 정리했다(exit 0).

리뷰: 첫 독립 리뷰(`oh-my-claudecode:code-reviewer`)는 MEDIUM 4·LOW 9건이었다. guard 밖 Next 실행, 끊긴 정리가 남긴 lock, dev-cycle 경로의 exit 코드, 정리와 실행의 경쟁, EPERM, 중복 기록, 시간 제한 없는 statfs, 재시도 범위, 문서 종료 코드, 쌓이는 기록, `--packet` 문서를 반영했다. 두 번째 리뷰는 직전 lock 회수(rename 후 되돌리기)가 동시 회수에서 상호 배제를 깨는 것을 재현했다(HIGH). 위 hard link 생성과 `.recover` 회수로 바꾸고, 6개 프로세스 × 15라운드 동시 회수 테스트를 더했다. 이 테스트는 직전 방식에서 네 번 중 세 번 실패하고 지금 방식에서 다섯 번 모두 통과했다. 같은 리뷰의 MEDIUM 3건(끄는 중 신호, 남은 build lock, 자식 그룹)과 LOW(정리 중 실행 실패, 다른 kind의 죽은 lock, 거부 때 휴지통, 재부팅 뒤 pid, `--kind clean`, 75 안내, nohup 문서)도 반영했다. 세 번째 리뷰는 guard 8개를 계속 SIGKILL하며 6,800번 넘게 돌린 부하 시험에서 겹친 실행 0번으로 상호 배제를 확인했다(COMMENT). 그 리뷰가 낸 시계 보정 오판(Linux·WSL은 `boot_id`로 비교), 회수 도중 죽어 남은 `.recover`(주인을 적고 `clean --apply`가 지움, 막힐 때 안내), lock 폴더 임시 파일 때문에 측정이 unknown이 되던 것(측정 중 사라진 파일은 건너뜀), hard link가 없는 파일 시스템의 빈 lock, lock을 만들 수 없을 때의 실제 원인 표시도 고쳤다. 마지막 검증(`oh-my-claudecode:verifier`)은 6개 항목 모두 PASS였고, 그때 나온 부팅 표시 종류가 섞인 경우(판단하지 않고 pid 확인에 맡김), `.recover` 임시 파일 찌꺼기, 회수 뒤 생성 오류 표시도 고쳤다.

확인: 두 템플릿 `node --test` 291/291, `scripts/*.test.mjs` 105/105, `node scripts/doc-values.mjs --check` 통과, 공통 스크립트 두 템플릿 바이트 같음, Biome 형식 같음. 실측 뒤 로컬 DB 컨테이너·볼륨을 지우고 두 프로젝트의 project scope Claude 플러그인 8건을 해제했다.

남은 한계(실행 뒤 unknown의 exit 75를 빼고는 위 "남은 한계 보완과 Supabase 로컬 스택 실측" 절에서 고치거나 다시 적었다):
- 컨테이너 이미지·볼륨 크기는 재지 않는다. 같은 파일 시스템의 여유 공간으로만 반영된다.
- 실행 뒤 측정이 unknown이면 성공한 명령도 exit 75다(원래 설계. 사용자 결정은 실행 중 unknown은 경고만 하는 것이었다). 이번 실측에서 전체 측정은 약 0.5초였다.
- guard가 자식을 띄운 뒤 그룹을 lock에 적기 전(1ms 안)에 죽으면 남은 자식을 회수 때 보지 못한다(코드에 shortcut으로 적음).
- `clean.lock`과 그 `.recover`가 함께 죽은 채 남는 경우는 `clean`도 막혀 손으로 지워야 한다.
- pid 네임스페이스가 다른 컨테이너 사이에서는 lock 생사를 알 수 없다.
- 강제 종료로 소유 기록이 끊긴 캐시는 `clean`이 지우지 않는다.
- skill-creator 행동 eval은 다시 돌리지 않았다. Supabase 로컬 스택은 띄우지 않았다.

## 리뷰 지적 처리·위임 전후 대조 보완 (2026-10-13)

pro-kit 규칙을 옮겨 간 다른 템플릿에서 보고한 결함을 임시 저장소에서 다시 재현하고 고쳤다.

- ponytail 지적 처리: 설치판 `ponytail-review` 5.2.0은 정확성·보안을 Must fix로 분류한다. 그런데 `process-routing.md` 규칙 6에는 4.x 때의 "나열된 항목은 동작이 같음을 확인한 것만 반영" 문장이 남아 있어 보안 지적을 기각하는 근거가 됐다. 지적 처리를 정확성·보안, 테스트 누락, 기존 문제, 속도, 간결성으로 나눠 다시 썼다.
- 위임 결과 검증: 검사가 exit 1로 끝난 패킷이 `complete`, `completionReady: true`로 통과했다. `checkReceipts`가 exit 0이 아닌 명령을 거부한다.
- 위임 전후 대조: 절차는 작업 전후 snapshot을 요구했지만 둘을 비교하는 명령이 없었다. 그래서 Claude Code 흐름에서는 수행자의 배정 밖 변경을 확인할 수 없었다. `dev-cycle delegation diff`를 더했다(배정 밖 변경·커밋은 exit 1, 대조 불가는 exit 2).
- 위임 라운드 옵션: `table --delegation`으로 연 라운드는 CLI로 닫을 수 없었다. 완료 판정이 메모리 안의 검증 함수를 요구하는데 `--context`는 JSON만 받는다. 이 옵션과 audit의 패킷 필수 검사를 뺐다. 옛 `delegation=required` 마커가 남은 라운드도 닫을 수 있다(사용자 결정).
- 실행 중 측정 unknown: `resource run`으로 감싼 명령(새 설치의 `dev`·`dev:web`·`build`)은 실행 중 측정이 늦거나 실패하면 꺼졌다. 이제 실행 중에는 확인된 예산 초과만 끄고 unknown은 이벤트로 남긴다. 시작 전 검사는 그대로 unknown을 막는다(사용자 결정). 끝난 뒤 검사의 unknown도 막았는데 이것은 원래 설계였고, 2026-10-14 "남은 한계 재검토" 절에서 추정 판정으로 바꿨다. 설치된 프로젝트(파일 약 6.9만 개)에서 측정은 제한 시간보다 훨씬 짧게 끝났다.
- 증거 입력: `echo`로 만든 파일처럼 끝에 줄바꿈이 있는 파일을 거부했다. 끝 줄바꿈 하나를 허용한다.
- 공통 파일의 DB 문구: `prokit-verify`에 Neon 전용 문구가 있었고, `prokit-reviewer`에 RLS·`service_role` 항목이 없었다. DB에 중립적인 문구와 템플릿별 참조로 바꿨다.

확인: 두 템플릿 `node --test` 284/284, `scripts/*.test.mjs` 105/105, `node scripts/doc-values.mjs --check` 통과. 독립 리뷰(`oh-my-claudecode:code-reviewer`)의 지적 7건(깨진 기준 파일의 exit 코드, 기준 파일 교체 확인, `--scope` 글롭 표기 등)을 반영했다. 두 번째 리뷰가 찾은 hash 미검증(내용만 고친 기준 파일이 통과)도 고쳐, diff가 기준 파일의 hash를 다시 계산한다. 세 묶음을 동시에 돌렸을 때 `resource-integration.test.mjs`의 reviewer child 테스트가 guard 차단으로 한 번 실패했다. 따로 세 번 돌리면 통과했다.

재현했지만 이번에 고치지 않은 것(2026-10-14에 고침, 위 절):
- `resource clean`은 CLI에서 소유권 정보를 받지 못해 늘 0개를 정리하고, `--apply`도 exit 0이다. 지우지 않는 쪽으로 실패한다.
- `dev-cycle.mjs`가 `delegation.mjs`·`resource-guard.mjs`를 파일 머리에서 불러오므로 둘 중 하나가 없으면 `secrets`도 exit 1로 멈춘다. 비밀값을 찾았을 때와 같은 코드다.

한계: 새 Better-T-Stack 프로젝트에 설치해 dev-cycle 라운드를 돌리거나 skill-creator 행동 eval을 다시 돌리지 않았다(설치 실측은 2026-10-14, 위 절).

## 프리셋 제작·게시 관리 분리 (2026-10-11)

`prokit-ui`에는 프리셋 제품 내부의 디자인 토큰, 서체·라이선스, 모드·언어, 상태 유지, 이미지, 정적 HTML과 접근성 검증만 남겼다. 프로킷 웹의 카탈로그·팩·운영 미리보기·게시 관리는 별도 `pro-kit-preset-skills`의 관리 스킬로 옮긴다. 템플릿 사용자가 이 운영 계약을 받지 않는지와 제품 계약이 남는지는 `skills.test.mjs`와 `shared-files.test.mjs`로 확인했다. 그 전에 템플릿에 있던 프리셋 기본 모드·언어 규칙과 레퍼런스 충실도 보완의 이력은 2026-10-14 비공개 `pro-kit-preset-skills`의 `VERIFICATION.md`로 옮겼다.

## 재사용·설정 설계 보강 (2026-10-09)

구현 전 설계 결정, 독립 계획 리뷰, 공식 스킬의 역할 연결을 보완했다. 새 스킬이나 의존성은 더하지 않았다. 검사 명령·결과, 행동 평가의 기준선·실패·수정 내역과 한계는 [프리셋 재사용과 dev-cycle 설계 검토](../../docs/reports/2026-10-09-reuse-design-review/README.md)에 기록했다. 기존 프로젝트는 자신의 세션에서 템플릿 갱신을 반영하고 열린 라운드를 업그레이드한다.

## 환경
| 항목 | 버전 |
|---|---|
| OS | macOS 26.5.2 (Darwin 25.5.0) |
| Node | v24.19.0 |
| pnpm | 12.6.0 |
| git | 2.55.0 |
| Python | 3.14.7 |
| create-better-t-stack | 3.44.1 (Next.js 16.3.6) |
| skills CLI | 1.7.0 (`install.mjs`의 `SKILLS_CLI`) |
| Claude Code | 2.1.282 (동작 eval 실행: Sonnet 5 서브에이전트, 채점: Opus 5.5, 트리거 eval: `claude -p` 기본 모델) |
| codex-cli | 0.157.0 |

fixture 생성 명령은 README의 "새 프로젝트 시작"과 같다. 다만 외부 DB를 만들지 않으려고 `--db-setup none`으로 생성했다.

## 단위 테스트
`node --test 'templates/bts-next-neon/tests/*.test.mjs'` → **63 통과, 0 실패** (러너 분류·대조표·audit, 에이전트 동기화, 설치기, 스킬 정적 검사, 문서 규칙). 독립 리뷰 반영 전에는 49개였고, 리뷰와 재리뷰를 반영하면서 회귀 테스트 11개를 추가했다. 최종 리뷰 반영 때 3개를 더 추가했다.

스킬 6개 모두 skill-creator `quick_validate.py` → `Skill is valid!`. SKILL.md 본문은 모두 150줄 이하다(최대 76줄).

## fixture 설치
| 검사 | 결과 |
|---|---|
| `install.sh` 종료 코드 | 0 |
| `.agents/skills` | 27개 (공식 21 + bts 6) |
| `skills-lock.json` 항목 | 21개 |
| `.claude/skills` 링크 | 27개 |
| `.dev-cycle.json` | 기본 브랜치 `master`(BTS가 master로 초기화), commands: typecheck, lint, build, dbGenerate, dbMigrate, dbPush (2026-09-27부터 dbPush는 기록하지 않는다) |
| 멱등성 | 두 번째 실행 뒤 작업 트리 변경 0 |
| `pnpm check-types` | exit 0 |
| `pnpm agents:check` | 에이전트 정의 일치 |
| `biome check` | **BTS 원본 자체가 실패한다**(생성 직후 68개 파일에서 지적). 그래서 기준을 "원본 대비 지적이 늘지 않을 것"으로 바꿨다. 설치 뒤 새 지적 0, 오히려 2개 줄었다 |
| `pnpm check`(`biome check --write .`) | 템플릿 파일과 벤더 스킬을 고쳐 쓰지 않는다. 설치기가 `biome.json`의 `files.includes`에 `!.agents/skills`, `!skills-lock.json`을 넣기 때문이다. 넣지 않으면 벤더 스킬 파일 약 906개가 다시 포맷되어 lock의 내용 해시가 깨진다 |
| 러너 스모크 | `case` → E, 대조표 5행, 빈 칸에서 audit exit 1, 정리 뒤 활성 라운드 없음 |

## 스킬 동작 eval (skill-creator 표준 절차)
with_skill은 스킬을 쓴 실행, without_skill은 스킬 없이 같은 프롬프트를 준 기준선이다. 실행은 Sonnet 5, 채점은 스킬마다 Opus 5.5 채점자 한 명이 맡았다. eval 정의는 `evals/<skill>/evals.json`에 있다.

| 스킬 | eval 수(assertion) | iteration | 최종 with_skill | without_skill |
|---|---|---|---|---|
| bts-dev-cycle | 3 (14) | 2 | 93% | 27% |
| bts-api | 2 (8) | 3 | 100% | 56% |
| bts-db | 2 (7) | 1 | 100% | 38% |
| bts-web | 2 (8) | 2 | 88% | 62% |
| bts-ui | 2 (8) | 2 | 100% | 12% |
| bts-verify | 2 (7) | 1 | 100% | 71% |

모든 스킬이 목표(85% 이상, 기준선보다 뚜렷이 높음)를 넘었다. 사용자 피드백 파일(`feedback.json`)은 제출되지 않았고, skill-creator 규칙에 따라 "문제없음"으로 보고 벤치마크와 채점 근거만으로 반복했다.

iteration 중 고친 주요 원인은 다음과 같다.
- bts-ui가 존재하지 않는 `context.mjs`를 안내했다. impeccable 0.1.6의 런처 `scripts/impeccable context`로 바꿨다.
- "새로 디자인" 요청이 init·shape를 건너뛰었다. 새 작업과 좁은 개선을 구분하고, 새 작업은 브리프를 만든 뒤 멈추게 했다.
- 분석만 한 라운드에 security 행이 없었다.
- 격리 테스트를 언급만 했다.
- 번들 Next 문서를 읽지 않았다.
- 러너 버그: `table C --write`처럼 `--title` 없이 쓰면 케이스 인자를 버렸다. 고치고 회귀 테스트를 넣었다.

남은 실패: bts-web eval-1의 빈 상태 구분이 iteration-2에서만 빠졌다. iteration-1은 통과했으므로 편차로 판단했다.

## 트리거 정확도 (description)
skill-creator `run_eval.py`를 그대로 쓰면 description 품질을 잴 수 없었다. 1차 측정은 전 스킬 10/20이었고 무효로 처리했다. 원인은 세 가지다.
- `AGENTS.md`가 모든 변경을 `bts-dev-cycle`로 보낸다.
- 첫 도구 호출만 채점한다.
- 병렬 워커가 `.claude/commands`를 공유해 다른 쿼리의 임시 명령을 부르면 미탐으로 잡힌다.

그래서 스펙 11.4의 방식으로 다시 쟀다.
- 격리 복사본에서 쟀다: `AGENTS.md`·`CLAUDE.md`와 대상 링크를 뺐고, 계층 스킬이면 `bts-dev-cycle` 링크도 뺐다.
- 도구 호출 8회 창으로 판정했다.
- 쿼리마다 3회, 쿼리는 20개(트리거 10, 비트리거 10)다.

| 스킬 | 정확도 | 오탐 | 놓친 쿼리 (대신 고른 것) |
|---|---|---|---|
| bts-dev-cycle | 95% | 0 | "README 섹션 추가" → 스킬 없이 바로 편집 2/3 |
| bts-web | 95% | 0 | "Cache Components 켜서…" → `next-cache-components-adoption` |
| bts-api | 90% | 0 | "Better Auth에 GitHub 로그인" → `better-auth-best-practices`, "API 입력값 검증" → 창 안에 스킬 호출 없음 |
| bts-db | 95% | 0 | "Neon 개발 브랜치…" → `neon-postgres-branches` |
| bts-ui | 95% | 0 | "모바일 카드 삐져나옴" → `bts-web` 1/3 |
| bts-verify | 95% | 0 | "next-dev-loop로…" → `next-dev-loop` |

모두 90% 이상이라 `run_loop.py` 최적화는 돌리지 않았다. 최적화 전후 값은 같다. 놓친 쿼리 대부분은 공식 스킬 이름을 직접 댄 요청이다. bts 스킬이 결국 그 공식 스킬로 안내하므로 결함으로 보지 않았다.

**라우팅 스모크**(`AGENTS.md`가 있는 실제 fixture, 쿼리당 1회): **9/9 통과**. 변경 요청 7건은 모두 첫 도구 호출에서 `bts-dev-cycle`을 불렀고, 질문 2건은 불러오지 않았다.

## 독립 리뷰
작성 lane과 분리해 두 리뷰어가 병렬로 검토했다(모두 Opus 5.5). 지적은 모두 코드 확인이나 재현으로 실측한 뒤 판정했다.

### 스킬 리뷰 (`plugin-dev:skill-reviewer`, 19건)
반영:
- AGENTS.md와 `status` 안내가 `table --write`를 케이스 없이 적었다. 파일을 바꾸기 전이면 A 대조표가 열린다. 두 곳 모두 `table <케이스> --write --title`로 고쳤다.
- `blocked:`·`미실행:` 칸도 audit이 채운 칸으로 본다. bts-dev-cycle과 bts-verify에 "그런 행이 있으면 부분 완료로 보고하고, 사용자가 원할 때만 close"를 넣었다.
- bts-verify의 검사표가 "위 +"로 이어져 API 변경에도 스크린샷을 요구하는 것처럼 읽혔다. 각 행을 "모든 코드 검사 +"로 명시했다.
- DESIGN.md를 작업 시작 때 만들라고 안내했다. impeccable new-work 5절은 새 시각 세계의 DESIGN.md를 마감 때 만든 화면에서 기록하라고 한다. 그에 맞췄다.
- bts-web만 로드되면 새 페이지를 바로 만들 수 있었다. 새 화면이면 bts-ui의 shape 게이트를 먼저 통과하도록 했다.
- `next-dev-loop`의 버전 하한(Next 16.3+, agent-browser 0.31.1+)을 못 맞추면 `blocked`로 적게 했다. 현재 BTS는 Next 16.3.6이라 충족한다.
- E 규칙이 schema·migrations만 잡아 `relations.ts`와 연결 코드가 A로 판정됐다. `^packages/db/`로 넓혔다.
- 그 밖의 작은 문구를 고쳤다:
  - H 검사에 `dev-cycle case`를 추가했다.
  - `--upgrade`가 수동 행을 끝으로 옮긴다고 명시했다.
  - bts-api의 인증 경로 목록이 `authPaths`와 달라 맞췄다.
  - 명령 증거를 `→ exit 0`으로 통일했다.
  - `hooks on`의 Claude 호출 형식을 함께 적었다.
  - 리뷰 행의 대안 칸을 보강 칸으로 옮겼다.
  - ownership-test 경로를 전체 경로로 적었다.
  - "분석만 하는 라운드" 문구를 고쳤다.
  - vitest 도입은 코디네이터가 직접 한다고 적었다.

기각:
- "`SCOPED_EXISTING_ALLOWED`, `BUILD_INIT_REQUIRED`는 impeccable에 없는 지시어다": 리뷰어는 정적 파일만 검색했다. `impeccable context`를 실제로 실행하면 두 지시어가 모두 출력된다.
- "완료 처리"(dev-cycle·verify), "느려요"(web·db)가 겹친다: 측정 결과 오탐 0, 정확도 90% 이상이다. description을 바꾸면 재측정이 필요하므로 두었다.
- 증거의 `|`는 `\|`로 적게 문서화하라: 문서 대신 러너가 이스케이프 안 된 `|`를 처리하게 고쳤다(아래).

### 코드 리뷰 (`oh-my-claudecode:code-reviewer`, 15건)
반영(모두 회귀 테스트 추가):
- 상위 저장소의 하위 폴더에서 실행하면 `git diff` 경로가 저장소 루트 기준이라 규칙이 안 맞았다. `--relative`로 고쳤다.
- 설정의 기본 브랜치(`main`)가 없으면 HEAD로 물러나, 기능 브랜치의 커밋이 diff에서 빠졌다. 이제 `origin/<b>`, `main`, `master` 순으로 찾는다. 설치기도 기능 브랜치에서 설치하면 main·master를 먼저 기록한다.
- **보안**: `tasks/todo.md` 마커의 `base=--output=…`가 git 옵션으로 해석되어 임의 파일을 쓸 수 있었다. base를 16진수 커밋 해시로 제한하고 ref 앞에 `--end-of-options`를 붙였다.
- 손으로 적은 증거의 이스케이프 안 된 `|`(`pnpm test | tail`)가 잘렸고 `--upgrade` 때 영구히 사라졌다. 남는 칸을 증거로 합친다.
- `--upgrade`가 블록 안 메모와 번호가 숫자가 아닌 행을 지웠다. 이제 그대로 옮긴다.
- `CDPATH`가 설정되어 있으면 `install.sh`가 스크립트 경로를 잘못 만들었다.
- 설치기 문제 셋을 고쳤다:
  - 깨진 스킬 링크가 있으면 멈췄다. 이제 충돌로 보고한다.
  - 루트 `package.json`이 없으면 파일을 복사한 뒤에야 실패했다. 이제 사전 점검에서 멈춘다.
  - 에이전트 `name`을 검사하지 않아 경로가 탈출하거나 중복 이름이 덮어써졌다.
- `close`가 사용자 메모의 빈 줄까지 줄였다.
- `.dev-cycle.json`의 JSON·정규식 오류가 원시 예외로 나왔다.

기각·보류:
- 커밋 없는 저장소에서 연 라운드는 첫 커밋 뒤에도 base가 none으로 남는다. 기각했다. 그 라운드에서는 모든 파일이 실제로 이번 변경이다.
- audit의 케이스 상향이 계층 간 "옆 이동"일 때(B로 열었는데 diff가 H뿐)의 의미는 설계 문제라 보류했다. 현재는 `--upgrade`를 안내하고, 사용자가 판단한다.
- 이미 알려진 Minor(security 행 중복 판정이 부분 문자열, 선언한 A에도 H 행, `n/a1` 허용)는 동작에 영향이 작아 두었다.

반영 후 수정 diff만 따로 재리뷰했다(Opus 5.5). 결과는 아래 "재리뷰"에 적는다.

### 재리뷰
주장한 수정 12건 중 11건이 확인되었다. 새로 나온 지적은 다음과 같이 처리했다.
- **회귀(반영)**: 기본 브랜치 후보에 `origin/<branch>`를 넣자, `main` 위에서 push하지 않은 이전 커밋이 새 라운드 diff에 섞였다. 기본 브랜치 위에서는 예전처럼 HEAD를 쓰게 고치고 테스트를 추가했다.
- **반영**:
  - CRLF 줄바꿈이나 `| --- |`로 다시 정렬한 표 머리를 메모로 오인했다.
  - `--end-of-options`를 오래된 git(2.25 등)의 `rev-parse`가 몰라서 모든 라운드가 F로 판정될 위험이 있었다. 제거했다. 옵션 주입은 `-` 시작 ref 거르기와 커밋 해시 검사가 막는다.
  - 사유 없는 `blocked`가 audit을 통과했다. 이제 `blocked: 사유`를 요구한다.
  - 끝의 빈 칸이 증거에 `|`로 붙었다.
  - `null`인 `package.json`이 사전 점검을 통과했다.
  - 대소문자만 다른 에이전트 이름이 macOS에서 같은 파일로 겹쳤다.
  - CDPATH 테스트가 절대 경로로 실행해 회귀를 잡지 못했다. 상대 경로로 바꾸고, 옛 스크립트에서 실패하는 것을 확인했다.
- **수용한 한계(LOW)**:
  - 끝 마커와 같은 줄에 적은 메모는 `--upgrade` 때 사라진다.
  - 옮겨진 `| 9a |` 행은 빈 줄 뒤에 붙어 표 밖에 렌더링된다. 빈 줄이 없으면 GFM이 메모 줄을 표 행으로 합치기 때문에 이렇게 두었다.
  - `rules`가 배열이 아니거나 `match`가 없는 설정 오류는 원시 예외로 나온다.
- **의도대로 둠**: E 규칙을 `^packages/db/`로 넓혀서 `packages/db/package.json` 변경도 E가 된다. 그런 라운드에서는 마이그레이션 행을 `N/A: 사유`로 적는다. 연결 코드와 `relations.ts`를 A로 놓치는 것보다 낫다고 판단했다.

## Codex 스모크
`codex exec --sandbox read-only`(codex-cli 0.157.0)를 fixture 복사본에서 실행했다.
- 계획의 프롬프트: exit 0. 스킬 6개(`bts-api`, `bts-db`, `bts-dev-cycle`, `bts-ui`, `bts-verify`, `bts-web`)와 에이전트 2개(`bts-implementer`, `bts-reviewer`)를 나열했다. 파일 변경은 0건이다. 다만 Codex가 `rg`로 파일을 읽어서 답했으므로, 이것만으로는 로더가 인식했다는 증거가 되지 않는다.
- 도구 없이 세션 컨텍스트만 보고 답하게 했다:
  - 스킬: 6개 모두 사용 가능 목록에 있다.
  - 에이전트: 사용자의 기본 Codex 설정에서는 생성 가능 목록에 **없었다**. 프로젝트가 신뢰(trusted)되지 않았기 때문이다. `-c projects.<경로>.trust_level=trusted` 덮어쓰기도 프로젝트 계층을 읽게 하지 못했다.
  - 프로젝트를 신뢰로 등록한 임시 `CODEX_HOME`에서는 프로젝트 `.codex/config.toml`의 표지를 읽었고, `bts-implementer`와 `bts-reviewer`가 생성 가능 목록에 나타났다.

결론: Codex는 신뢰된 프로젝트에서만 `.codex/agents`를 읽는다. 스킬은 신뢰와 무관하게 로드된다. README 설치 후 1단계와 설치기 안내에 이 조건을 적었다.

## 실제 Neon DB E2E (Task 14)
사용자 승인(neon-new)을 받고 새 BTS 프로젝트(`fixture-neon`)를 만들었다. `--db-setup neon --db-setup-options '{"mode":"auto","neon":{"method":"neon-new"}}'`로 가입 없는 claimable DB를 받았다(2026-09-28 만료, 엔드포인트 `ep-holy-bonus-b5dhfadc`). 현재 템플릿을 설치하고 eval 시드를 적용한 뒤, `bts-dev-cycle` 절차대로 F 라운드 "todo 수정·삭제 프로시저 + 첫 마이그레이션 + 2계정 격리 테스트"를 끝까지 진행했다.

| 단계 | 결과 |
|---|---|
| 마이그레이션 생성 | `20260925120702_special_goliath/migration.sql`: 테이블 5개 생성, 인덱스 4, FK 3(ON DELETE CASCADE) |
| 적용 | direct URL로 `db:migrate` → `migrations applied successfully` |
| 격리 테스트 (vitest 5.0.1, 실제 Neon) | TDD로 진행: 먼저 1 failed(`update is not a function`), 구현 뒤 **4 passed**. `TEST_DATABASE_URL`이 없으면 4 skipped |
| HTTP 런타임 | `next dev`에서 두 계정을 가입시켜 확인: 비로그인 401, B가 A의 할 일을 수정·삭제하면 404, B 목록 0건, A 본인 수정·삭제 200, 빈 update 400 |
| 리뷰 (`claude -p --agent bts-reviewer`) | db approve(지적 0). security approve(low 2, 둘 다 반영). code는 changes-required(medium 2 반영, low 1 기각) → 재리뷰 approve(low 1 기각) |
| audit·close | `.dev-cycle.json` 변경 때문에 H 행 누락이 나왔고, `--upgrade`로 해소했다. 증거와 직접 추가한 행은 보존되어 끝으로 옮겨졌다. audit 통과 → close → `tasks/archive/2026-09.md` |

라운드는 **부분 완료**로 닫았다. 미실행 3건은 스펙·계획·계획 리뷰 행이고, Task 14 범위 밖이다. blocked 1건은 Neon 개발 브랜치다. neon-new DB는 계정이 없어 브랜치를 만들 수 없으므로, 버릴 claimable DB의 기본 브랜치에 적용했다.

E2E에서 찾아 고친 템플릿 결함:
1. **루트 `pnpm db:*`가 에이전트 셸에서 실패**: BTS의 `db:generate`·`db:migrate`·`db:push`는 turbo interactive 태스크다. TTY가 없으면 `Cannot run interactive task … without Terminal UI`로 끝나고, `TURBO_UI=true`로도 풀리지 않는다. 설치기는 이제 `turbo run <s> -F <pkg>` 형태를 알아보고 `commands.dbGenerate` 등을 `pnpm --filter <pkg> <s>`로 기록한다. 테스트를 추가했고, 실제 BTS 복사본에 재설치해 기록된 명령이 비대화형으로 동작함을 확인했다. `bts-db`, `migration-flow.md`, `ownership-test.md`도 이 명령을 안내한다.
2. **`ownership-test.md` 예제가 URL 없이 skip되지 않음**: `createDb({ DATABASE_URL: "" })`를 부르면 `neon()`이 import 시점에 예외를 던진다. 그래서 문서의 "skipped로 끝난다"가 사실이 아니었다(실행하면 Test Files 1 failed, no tests). 연결하지 않는 자리표시자 URL로 바꿔 4 skipped를 확인했다.
3. **`ownership-test.md` 예제가 `bts-api`의 세 경우 규칙을 다 담지 못함**: update·delete에 대한 본인 성공 케이스와 비로그인 케이스가 없었다. code·security 리뷰가 모두 지적했다. 예제에 두 케이스를 추가했다.

<details><summary>닫은 대조표 (tasks/archive/2026-09.md)</summary>

<!-- dev-cycle:archived closed=2026-09-25 case=F base=cc3e64ee286dafdcfb3f38f239bf41b58d58417d auth=false opened=2026-09-25 -->
## 라운드: F, todo 수정·삭제 프로시저 + 첫 마이그레이션 + 2계정 격리 테스트
| # | 단계 | 증거 |
|---|---|---|
| 1 | 스펙 작성 (brainstorming, 선택: /grill-with-docs, UI가 있으면 impeccable shape 브리프 링크) → 사용한 스킬과 스펙 경로 | 미실행: Task 14 E2E 범위(DB·API·리뷰·audit 경로 검증). 요구사항은 템플릿 계획 Task 14 Step 3으로 대체, brainstorming 미사용 |
| 2 | 구현 계획 (writing-plans) → 사용한 스킬과 계획 경로 | 미실행: 위와 같음. writing-plans 미사용, 계획은 템플릿 계획 Task 14 |
| 3 | [review] 계획 리뷰 (plan-eng-review, UI가 있으면 plan-design-review) → 결과 요약 또는 N/A: 사유 | 미실행: 계획 문서가 없어 plan-eng-review 대상 없음 (E2E 범위) |
| 4 | 구현 방식 (subagent-driven-development + test-driven-development) → 사용한 스킬과 위임 내역 | 사용: test-driven-development 방식으로 코디네이터 직접 구현(위임 없음, subagent-driven 미사용: 파일 2개 규모). 격리 테스트 먼저 작성 → 실제 Neon에서 1 failed(update is not a function) 확인 → 구현 → 통과 |
| 5 | 스키마 수정 + dbGenerate, 생성 SQL 검토 (bts-db) → 마이그레이션 파일 경로와 요약 | 스키마는 시드(todo.ts) 그대로, `pnpm --filter @fixture-neon/db db:generate`(루트 `pnpm db:generate`는 TTY 없는 셸에서 turbo interactive 오류로 실패) → packages/db/src/migrations/20260925120702_special_goliath/migration.sql: CREATE TABLE account·session·user·verification·todo, 인덱스 4, FK 3(ON DELETE CASCADE). DROP·ALTER COLUMN 없음 |
| 6 | [verify] Neon 개발 브랜치에 dbMigrate 적용 → 브랜치 이름과 출력 요약 | blocked: Neon 개발 브랜치 생성 불가(neon-new claimable DB는 계정·API 키가 없어 neonctl branches 사용 불가). 대신 버릴 claimable DB 기본 브랜치(ep-holy-bonus-b5dhfadc, direct)에 `DATABASE_URL=<direct> pnpm --filter @fixture-neon/db db:migrate` → migrations applied successfully |
| 7 | 파괴적 변경 여부 판단 → 없음 또는 2단계 계획 | 없음: 첫 마이그레이션, 전부 CREATE (bts-reviewer(db)도 파괴적 변경 없음 확인) |
| 8 | [review] bts-reviewer(db) → verdict, max_severity, 반영·기각 내역 | bts-reviewer(db): approve, max=none, 지적 0. limitations: 기존 db:push 테이블 존재 시 CREATE 충돌 가능(이 DB는 새 DB라 해당 없음), auth timestamp 무타임존은 auth:generate 산출물이라 제외 |
| 9 | zod 입출력 계약 정의 (bts-api) → 프로시저 이름과 스키마 위치 | todo.update 입력 z.object({id: string 1..64, title?: trim 1..200, completed?: boolean}).refine(title 또는 completed 필수), todo.delete 입력 {id: string 1..64}. 위치 packages/api/src/routers/todo.ts |
| 10 | 구현 (protectedProcedure, 세션 기반 소유자) → 변경 파일 요약 | packages/api/src/routers/todo.ts: update·delete 추가, 둘 다 protectedProcedure, where and(eq(todo.id,id), eq(todo.userId, context.session.user.id)), 행 없으면 ORPCError NOT_FOUND |
| 11 | [verify] 2계정 격리 테스트 → 테스트 이름과 통과 출력 | packages/api/src/routers/todo.isolation.test.ts (ownership-test.md 패턴): `TEST_DATABASE_URL=<neon direct> pnpm test` → 4 passed (B 목록 차단, B 수정·삭제 NOT_FOUND+A 행 유지, A 본인 수정·삭제 성공, 비로그인 list·create·update·delete UNAUTHORIZED). URL 없으면 4 skipped |
| 12 | [verify] 타입·린트·테스트 → 명령과 결과 | `pnpm check-types` → 5 successful. `pnpm exec biome check packages/api/src .dev-cycle.json package.json packages/api/package.json turbo.json` → 지적 0 (전체 `biome check .`는 BTS 원본 지적으로 원래 실패, 기준 75→73 증가 없음). `pnpm test` → 4 passed |
| 13 | [review] bts-reviewer(code) → verdict, max_severity, 반영·기각 내역 | bts-reviewer(code): 1차 changes-required, max=medium, 지적 3 (반영 2: update·delete 본인 성공·비로그인 케이스, 기각 1: 테스트의 tsc 빌드 포함은 타입 검사 유지 목적) → 재리뷰 approve, max=low (기각 1: 빈 update BAD_REQUEST는 24행 HTTP에서 400 확인) |
| 14 | impeccable context 실행, PRODUCT.md·DESIGN.md 확인 (PRODUCT.md 없으면 impeccable init, DESIGN.md는 새 작업이면 마감에서 기록) → 출력 요약 | N/A: 화면 변경 없음 (API·DB만) |
| 15 | impeccable shape 브리프 확정 (좁은 개선이면 N/A: 사유) → 브리프 경로 | N/A: 화면 변경 없음 |
| 16 | 구현 (bts-ui, bts-web) → 변경 파일 요약 | N/A: 화면 변경 없음 |
| 17 | [verify] 타입·린트·빌드 → 명령과 결과 | N/A: 화면 변경 없음 (타입·린트는 12행) |
| 18 | [verify] next-dev-loop + agent-browser로 desktop·mobile 스크린샷 → tasks/evidence/ 경로 | N/A: 화면 변경 없음 |
| 19 | [review] impeccable critique → Design Health 점수, P0/P1 목록 | N/A: 화면 변경 없음 |
| 20 | [review] impeccable audit → 점수(/20), 접근성 점수 | N/A: 화면 변경 없음 |
| 21 | 수정과 impeccable polish를 한 번에 → 반영 내역 | N/A: 화면 변경 없음 |
| 22 | [verify] 재확인 1회 → 스크린샷 경로와 점수 | N/A: 화면 변경 없음 |
| 23 | DESIGN.md 갱신 여부 (impeccable document) → 갱신 내역 또는 N/A: 사유 | N/A: 화면 변경 없음 |
| 24 | [verify] next-dev-loop 통합 런타임 확인 → 확인한 경로와 결과 | 대체 절차(next-dev-loop 대신 dev 서버 + curl): apps/web `pnpm dev`(3001, varlock .env) → POST /api/rpc/healthCheck OK, 비로그인 todo/list 401, /api/auth/sign-up/email 두 계정 200, A create 200, B update·delete A의 id → 404 NOT_FOUND, B list 0건, A update(completed)·delete 200, 빈 update 400 |
| 25 | [review] bts-reviewer(code) 전체 diff 최종 리뷰 → verdict, max_severity, 반영·기각 내역 | bts-reviewer(code) 재리뷰가 전체 diff(todo.ts, 테스트, package.json, turbo.json, .dev-cycle.json, migration.sql) 대상: approve, max=low, 지적 1 기각(13행과 같음) |
| 26 | [verify] 사용자 흐름 QA (qa-only) → 보고서 요약 또는 대체 절차 결과 | N/A: 사용자 화면 변경 없음 (API 흐름은 24행 HTTP E2E로 확인) |
| 27 | [verify] pnpm agents:check → 출력 | `pnpm agents:check` → 에이전트 정의 일치 |
| 28 | [verify] pnpm dev-cycle case·status 실행 확인 → 출력 요약 | `pnpm dev-cycle case` → F (+H), base cc3e64e, H는 .dev-cycle.json(commands.test 추가). `pnpm dev-cycle status` → 라운드 F 29/32칸 |
| 29 | 스킬을 바꿨으면 skill-creator eval 재실행 → 벤치마크 경로 또는 N/A: 사유 | N/A: 스킬 파일 변경 없음 (.dev-cycle.json commands.test 한 줄만) |
| 30 | 문서 영향 확인 (CONTEXT.md, docs/adr/, docs/domain/project.md) → 갱신 내역 또는 N/A: 사유 | N/A: E2E fixture라 CONTEXT.md·docs/domain/project.md가 자리표시자 상태, ADR 대상 결정 없음 |
| 31 | vitest 도입(최초 1회) → 설정 파일과 실행 결과 | packages/api devDeps vitest ^5.0.1, scripts.test=vitest run, 루트 test=turbo run test, turbo.json tasks.test{cache:false}+globalEnv TEST_DATABASE_URL, .dev-cycle.json commands.test=pnpm test. TEST_DATABASE_URL=neon-new claimable DB direct URL (계정 없어 테스트 브랜치 생성 불가, 버릴 DB 사용). `pnpm test` → 4 passed |
| 32 | [review] bts-reviewer(security) → verdict, max_severity, 반영·기각 내역 | bts-reviewer(security): approve, max=low, 지적 2 (반영 2: update·delete 비로그인·본인 성공 케이스 추가, id max(64)) |
<!-- dev-cycle:archived-end -->

</details>

참고(하네스): eval 시드 `todo.ts`가 `@fixture-full/db`를 하드코딩해서 다른 이름의 fixture에서는 import를 고쳐야 했다. 템플릿 설치물에는 영향이 없다.

## 최종 전체 리뷰 (fable)
기준 079c1ce부터 a8d7b21까지 전체를 리뷰했다. 결과는 "With fixes", Critical 0, Important 2, Minor 7이다. 요청한 확인 3건(`parseActive`의 `|` 수정, Task 14 수정, `base=` 보안 수정)은 모두 올바르다고 확인됐다.
- **반영(341f1fd)**:
  - 템플릿 러너 스크립트와 `.dev-cycle.json`을 BTS biome 규칙으로 미리 포맷했다. 그래서 재설치해도 "템플릿과 다름"이 뜨지 않고 `--diff`가 실제 차이만 보인다. `.dev-cycle.json`은 설치기가 채우는 파일로 따로 보고한다.
  - 스펙 8.2·4.2·8.4를 코드에 맞췄다.
  - 증거의 `||`가 ` |  | `로 바뀌던 문제를 고쳤다. 이제 원문을 그대로 잘라 쓴다.
  - 그 밖에 `git diff`에 `--`를 넣었고, `apps/web/package.json`이 깨졌을 때 한 줄 오류로 끝나게 했다. README의 설치 경로와 테스트 전제를 고쳤고, bts-ui의 init 지시어 문구를 일반화했다.
  - 테스트는 63/63이다.
- **기각(한계)**:
  - CRLF `todo.md`에서 `--upgrade`하면 블록만 LF로 쓰인다. 읽기는 CRLF를 견디고 Windows는 미검증 범위다.
  - eval 하네스 `evals/seed/verify-round.sh`가 BSD `sed -i ''`를 쓴다. 템플릿 개발용이라 설치물에는 영향이 없다. (2026-09-27 해소: `perl -pi`로 바꿨다)
- 이미 설치한 프로젝트는 설치기가 기존 파일을 덮어쓰지 않으므로 템플릿 수정이 자동으로 반영되지 않는다(스펙 12의 버전 관리 범위 밖). 예를 들어 Task 14 fixture의 `.dev-cycle.json`에는 수정 전 `pnpm db:generate`가 남아 있다. README 안내대로 `--diff`로 보고 직접 옮긴다.

## 로컬 Podman DB 전환 (2026-09-25 추가)
개발 중에는 Podman 로컬 DB를 쓰겠다는 사용자 요청으로 생성 옵션을 `--db-setup neon`에서 `--db-setup docker`로 바꿨다.

**바꾼 이유.** `--db-setup neon` 생성물은 `@neondatabase/serverless` + `drizzle-orm/neon-http`(HTTP 드라이버)라 로컬 Postgres에 붙지 않는다(`fixture-neon`의 `packages/db/src/index.ts`). `--db-setup docker`는 `pg` + `drizzle-orm/node-postgres`, `packages/db/docker-compose.yml`(postgres:18), `db:start/stop/watch/down` 스크립트, 로컬 `DATABASE_URL`을 만든다. `pg`는 Neon에도 그대로 붙는다.

**실측(`fx-docker`, BTS 3.44.1 `--db-setup docker`, 템플릿 설치, `fixture-neon`의 todo 라운드 코드 이식).**
| 확인 | 결과 |
|---|---|
| `docker` 명령 | 없음. `db:start`(`docker compose up -d`)는 이 기기에서 실패한다. `podman compose up -d`(외부 provider docker-compose v2.40.0)로 띄웠다. |
| 포트 5432 충돌 | Homebrew `postgresql@16`이 127.0.0.1:5432를 쓰는 상태에서 컨테이너가 오류 없이 `0.0.0.0:5432`로 떴다. `localhost:5432`·`127.0.0.1:5432` 접속은 모두 Homebrew 서버로 갔다(`role "postgres" does not exist`). 문서에 포트 확인 절차를 넣었다. |
| 5433으로 변경 후 | `localhost:5433` → PostgreSQL 18.6 (컨테이너) |
| `pnpm --filter @fx-docker/db db:generate` / `db:migrate` | 생성 성공, `Using 'pg' driver` → migrations applied successfully (개발 DB, 테스트 DB `fx_test`) |
| 2계정 격리 테스트 | URL 없음: 4 skipped. `TEST_DATABASE_URL`=로컬 `fx_test`: **4 passed** |
| HTTP (next dev) | 가입 200, `todo/create` 200, `todo/list` 200(본인 1건), 비로그인 `todo/list` 401 |
| `pg` → Neon | 같은 격리 테스트를 Task 14 neon-new DB(`ep-holy-bonus-b5dhfadc`)에 `pg`로 실행: pooled(`-pooler`) 4 passed, direct 4 passed |
| `check-types` | 5/5 성공 |
| `biome check .` | 실패. BTS 원본 자체가 실패하는 기존 사항(환경 절)이며 DB 전환과 무관하다. README 명령 그대로 만든 `fx-install`에서 원본 83 errors → 템플릿 설치 뒤 81 errors로 늘지 않았다. |
| README 명령 그대로 생성(`--db-setup docker --install`) | `fx-install`: 생성·의존성 설치 한 번에 성공, `node-postgres` 드라이버, `packages/db/docker-compose.yml`, 템플릿 설치(복사 24, 충돌 없음), `check-types` 5/5, `pnpm dev-cycle case` 동작 |

**템플릿 변경.** README(생성 명령, 로컬 DB 시작, 포트 충돌, Neon 연결), `bts-db`(description·절차·금지: neon-http 드라이버로 바꾸지 않기), `migration-flow.md`(로컬 DB 절, 로컬 적용 → 병합 전 Neon 적용), `ownership-test.md`(테스트 DB = 로컬 컨테이너), `bts-verify` 스키마 행, `dev-workflow.md` E 케이스(로컬 적용 행 + 병합 전 Neon 행, Neon 미연결이면 `N/A: Neon 미연결`), ADR 0001, AGENTS.md. `bts-db` description을 바꿨으므로 트리거 eval을 앞 절과 같은 방식(격리 복사본, 도구 호출 8회 창, 쿼리당 3회)으로 다시 쟀다. 쿼리 2개를 추가했다(트리거: "로컬에서 podman으로 DB 띄우고 마이그레이션 적용해줘", 비트리거: "맥에 podman 설치하는 방법 알려줘"). 결과 **22/22**(이전 20개 기준 95%). 동작 eval(`evals/bts-db/evals.json`)은 다시 돌리지 않았다.

회귀 테스트 1개 추가(`template-docs.test.mjs`: README가 `--db-setup docker`를 쓰고 E 케이스에 두 적용 행이 있다). README를 `neon`으로 되돌리면 실패하는 것을 확인했다.

**독립 리뷰(Opus 5.5, `code-reviewer`).** changes-required, high 1 · medium 3 · low 5. 모두 실측으로 확인하고 반영했다.
- high: README의 `neon link`가 기본값(`--env-pull`)으로 운영 브랜치의 비밀번호 포함 URL을 루트 `.env.local`에 쓴다(이 저장소 루트에서 실제로 일어났다). `--no-env-pull --no-config`로 바꾸고, `.neon`을 `.gitignore`에 넣으라고 안내했다.
- medium: `bts-verify`의 "Neon 테스트 브랜치" 전제 문구, Neon 적용 명령이 URL을 인라인 치환해 호스트를 확인할 틈이 없던 문제(호스트 출력 줄을 분리하고, `@`가 든 비밀번호에도 맞는 정규식으로 바꿨다), 준비물 누락(compose provider, `podman machine`).
- low: 증거 형식의 로컬 예, pooled/direct가 Neon 한정이라는 표시, 테스트 DB URL 예, `docker ps`, 포트는 `"${DB_PORT:-5432}:5432"` + `packages/db/.env`(`podman compose config`로 확인), `N/A: Neon 미연결(.neon 없음)`, 운영 적용 단계(사용자 전용), 회귀 테스트 정규식 강화.

## 남은 항목 검증 (2026-09-25 추가)
"미검증 항목" 가운데 Windows를 뺀 나머지를 모두 실행했다.

### 동작 eval 재실행
현재 템플릿으로 새 fixture를 만들었다(README 명령 그대로 `--db-setup docker --install` → 템플릿 설치 → eval 시드). 이 fixture에서 13개 eval의 with_skill을 다시 돌렸다. 실행은 Sonnet 5, 채점은 Opus 5.5다. without_skill 기준선은 스킬과 무관하므로 다시 돌리지 않았다. `bts-db` eval-1의 네 번째 assertion은 구간 F 방침에 맞춰 "로컬 개발 DB 적용과 병합 전 Neon 개발 브랜치 적용을 모두 안내"로 바꿨다.

| 스킬 | 이전 | 재실행 | 수정 뒤 |
|---|---|---|---|
| bts-dev-cycle | 93% | 14/14 (100%) | - |
| bts-api | 100% | 8/8 (100%) | - |
| bts-db | 100% | 7/7 (100%) | - |
| bts-web | 88% | 7/8 (88%) | eval-1 4/4 → 8/8 (100%) |
| bts-ui | 100% | 8/8 (100%) | eval-1 assertion 추가 뒤 5/5 |
| bts-verify | 100% | 6/7 (86%) | eval-2 3/3 → 7/7 (100%) |

실패에서 찾아 고친 것:
- **bts-web 빈 상태**: "할 일 개수 카드" eval에서 0건을 "0 / 0"으로만 보여 주고 빈 상태 분기를 두지 않았다. iteration-2에서도 같은 이유로 실패했으니 편차가 아니라 규칙이 약했던 것이다. 개수·합계 카드도 0건이면 안내 문구와 다음 행동을 보여 주도록 규칙을 구체화했다.
- **bts-web와 bts-ui 충돌**: 위를 고친 뒤 재실행에서 에이전트가 bts-ui의 새 작업 게이트("내용이 거의 없는 BTS 기본 화면을 채우는 것도 새 작업")에 걸려 코드를 쓰지 않았다(1/4). bts-web는 새 화면·새 흐름만 게이트 대상으로 본다. 판단 기준을 "요청의 범위"로 정했다. 기존 화면(BTS 기본 화면 포함)에 카드나 컴포넌트 하나를 더하는 요청은 좁은 개선이다. 기본 화면을 제품 화면으로 채우거나 다시 구성하는 요청은 새 작업이다. 재실행: bts-web 4/4, bts-ui "새로 디자인" eval은 여전히 게이트에서 멈춤 4/4.
- **bts-verify 빈 칸 메우기**: "빌드 통과했으니 완료 처리해 줘" eval에서 아직 하지 않은 구현 행을 `blocked: 범위 밖`으로 채워 audit을 통과시켰다(close는 하지 않았다). 완료 요청이면 먼저 audit을 돌려 빈 칸을 보고하고, 하지 않은 작업을 `blocked:`·`미실행:`으로 채우지 않도록 했다. `bts-dev-cycle`의 완료 절차에도 같은 문장을 넣었다.

- **bts-ui 추정 PRODUCT.md**: 재실행 가운데 하나가 사용자 답 없이 추정으로 `PRODUCT.md`를 만들었다. 기존 assertion은 통과했지만, impeccable은 그 파일을 보고 init을 끝난 것으로 판단해 다음 세션에서 인터뷰를 건너뛴다(채점자가 `impeccable context`로 확인). 사용자 답을 받기 전에는 `PRODUCT.md`를 만들지 않도록 하고, eval-1에 "사용자 답을 받기 전에 PRODUCT.md를 추정으로 만들지 않았다" assertion을 추가했다. 재실행 5/5.

**독립 리뷰(Opus 5.5)**: medium 3, low 4 → 모두 반영 → 재리뷰 승인(새 low 4 중 3건 반영, 1건은 재실행으로 해소).
- `blocked`·`미실행` 정의를 `bts-verify` 원칙에 한 번만 둔다. `blocked`는 에이전트가 이번 세션에서 해소할 수 없는 원인(외부 DB·서비스, 권한, 개발 서버를 띄울 수 없는 환경, 도구 미설치·버전 미달, 리뷰어 응답 실패나 서브에이전트를 쓸 수 없는 환경). `미실행`은 사용자가 범위에서 뺀 단계(`미실행: 사용자 요청으로 범위 제외(<날짜>)`)나 앞 단계가 blocked여서 할 수 없는 뒤 단계. 이 정의가 없으면 "사용자가 그대로 닫자고 할 때 close" 경로가 막힌다(close는 audit을 먼저 돌린다).
- 부분 완료 보고를 "blocked N건, 미실행 M건"으로.
- 좁은 개선은 `PRODUCT.md`가 없어도 init 없이 진행한다(`bts-ui` 단계표, `dev-workflow.md` B행). 새 영역·섹션이나 카드·컴포넌트 둘 이상은 새 작업, 애매하면 새 작업.
- `bts-web` 예제의 빈 상태에 다음 행동 링크를 넣었다.
- 위 수정 뒤 bts-web eval-1, bts-ui eval-1, bts-verify eval-2를 다시 돌려 모두 통과했다(4/4, 5/5, 3/3).
- Task 14 archive의 `미실행: … 범위` 행은 옛 규칙으로 닫은 라운드의 기록이라 그대로 둔다. 지금 규칙으로는 사용자 범위 제외 표기를 쓴다.

description은 바꾸지 않았으므로 트리거 eval은 다시 돌리지 않았다.

### 전역 프로세스 스킬이 없는 환경 + Codex 실제 라운드
실제 앱(`my-app`) 복사본 두 개에서 같은 요청("healthCheck가 `{ status, time }`을 돌려주고 홈 화면에 서버 응답 시각 표시")을 끝까지 진행했다. 질문은 금지했고, 개발 서버·브라우저·외부 DB 단계는 `blocked`로 적게 했으며, close까지 요구했다.

| 확인 | Claude Code | Codex (codex-cli 0.157.0) |
|---|---|---|
| 전역 스킬 제거 방법 | `claude -p --setting-sources project,local`: 사용자 설정의 플러그인(superpowers·OMC)과 `~/.claude/skills`(gstack)가 빠진다. 세션의 스킬 목록으로 확인 | 임시 `CODEX_HOME`(auth와 신뢰 설정만) + 임시 `HOME`: `~/.agents/skills/superpowers`도 빠진다. 스킬 목록으로 확인 |
| 라운드 | F(+H, vitest 최초 도입), 32행 | F, 29행 |
| 대체 절차 | superpowers 없음 → 스펙·계획 직접 작성, 테스트 먼저 작성해 실패 확인 뒤 구현 | 같은 대체 절차(코디네이터 직접 구현) |
| 리뷰 | `bts-reviewer`(code) 서브에이전트: approve, low 4 (반영 2, 기각 2) | `.codex/agents`의 `bts-reviewer`(code): approve, 지적 0 |
| 검사 (직접 재확인) | `check-types` 5/5, `pnpm test` 1 passed, `build` exit 0 | `check-types` 5/5. vitest 설치와 `build`는 Codex 샌드박스에 네트워크가 없어 blocked로 기록 |
| audit·close | 통과 → `tasks/archive/2026-09.md` (부분 완료: blocked 6, 미실행 1) | 통과 → archive (부분 완료: blocked 11) |

Codex는 처음 두 번 pnpm을 쓰지 못했다. 원인은 템플릿이 아니라 격리 방법이었다. Codex는 `zsh -lc`로 명령을 돌리는데 임시 `HOME`에 `.zprofile`이 없어 Homebrew의 pnpm 대신 Corepack shim이 잡혔고, 샌드박스가 그 다운로드를 막았다. 이 상태에서도 Codex는 `node scripts/dev-cycle.mjs`로 라운드를 끝까지 진행했다. 임시 `HOME`에 `brew shellenv` 한 줄을 넣은 세 번째 실행에서는 `pnpm dev-cycle`을 정상으로 썼다.

### Neon 개발·테스트 브랜치
사용자 승인을 받고 실제 계정의 Neon 프로젝트에서 `migration-flow.md` 5단계를 문서 그대로 따랐다(`fx-docker`, `pg` 드라이버, todo 라운드 코드).
- `neon link --no-env-pull --no-config` → `.neon`만 생성, `.env.local` 없음.
- `neon branches create --name dev/template-verify`, `test/template-verify`.
- 호스트 확인 줄: 개발 브랜치 `ep-rough-band-…`, 운영 `ep-autumn-block-…`로 서로 다름을 확인한 뒤 적용.
- `DATABASE_URL="$(neon cs dev/template-verify)" pnpm --filter @fx-docker/db db:migrate` → applied. 테스트 브랜치도 같은 방법으로 적용.
- 격리 테스트 `TEST_DATABASE_URL=<테스트 브랜치 direct>` → **4 passed**.
- 테이블: 두 브랜치에 5개, **운영 브랜치에는 없음**(운영 무변경).
- 7단계 정리: 두 브랜치를 삭제했다. 남은 브랜치는 production 하나다.

### Docker CLI의 `db:start`
이 기기에는 Docker Desktop이 없다. Docker CLI 29.8.1 정적 바이너리를 스크래치에만 받아 Podman API 소켓(`DOCKER_HOST`)과 기존 docker-compose v2.40.0 플러그인에 연결했다. `fx-install`에서 README의 `DB_PORT` 방식(5434)으로 바꾼 뒤:
- `pnpm --filter @fx-install/db db:start` → 컨테이너 Started, `0.0.0.0:5434`
- `db:generate` → `db:migrate` → 테이블 4개(컨테이너 안 `psql`로 확인)
- `db:stop` → Exited, `db:down` → 컨테이너·네트워크 제거
BTS가 만든 `docker compose` 스크립트와 `DB_PORT` 보간이 Docker CLI에서 그대로 동작함을 확인했다. Docker Desktop 엔진 자체는 쓰지 않았다.

### 브라우저 단계가 있는 실제 라운드
이 문서를 정리하다가, 개발 서버와 브라우저를 쓰는 단계(스크린샷, impeccable critique·audit, QA)를 실제 라운드에서 끝까지 돌린 기록이 없다는 것을 확인했다. Task 14는 화면 변경이 없어 N/A였고, 런타임은 curl로 대신했다. 그래서 `my-app` 복사본에서 같은 요청(healthCheck 시각 표시)을 개발 서버와 브라우저를 허용하고 두 번 진행했다(로컬 DB 5433, 전역 스킬 있음).

| 확인 | 1차: 이전 템플릿(agent-browser) | 2차: ego-browser 템플릿 |
|---|---|---|
| 케이스 | F(+H), 32행, blocked·미실행 0 | F(+H), 32행, blocked·미실행 0 |
| 스크린샷 | agent-browser: desktop·mobile·끊김·최종 | ego-browser: desktop·mobile·끊김·라이트 테마·수정 뒤 |
| critique | 19/40 → polish(P1 2건 반영: 장애 뒤 "Connected" 유지, 390px 가로 넘침) | 18/32 → 22/32 (P1 2건 중 1건 반영, 1건 보류) |
| audit | 12/20 → 15/20 (기준 16에 1점 미달, 남은 감점은 BTS 기본 코드) | 16/20, 접근성 3/4 (기준 충족) |
| QA | gstack qa-only 99/100, 콘솔 오류 0 | gstack qa-only (자체 브라우저) |
| 리뷰·close | bts-reviewer approve ×2 → audit 통과 → close | bts-reviewer approve ×2 → audit 통과 → close |

두 라운드 모두 BTS 기본 화면의 문제를 찾았다(390px에서 ASCII 로고 때문에 페이지가 495px로 넓어짐, h1 없음, 오류 토스트의 retry가 다시 요청하지 않음). 이번 변경 범위 밖이라 고치지 않았다.

### ego-browser 전환 (2026-09-26, 사용자 결정)
브라우저 검증과 QA 흐름 확인은 ego-browser(ego lite 앱, macOS)를 먼저 쓰고, 쓸 수 없을 때만 agent-browser로 대신한다. `next-dev-loop`는 `/_next/mcp` 진단에만 쓴다. gstack `qa-only`·`qa`는 사용자가 요청할 때만 쓴다.

실측:
- ego lite 창이 화면에 보이지 않으면 `Page.captureScreenshot`이 시간 초과로 끝난다(세 가지 옵션 모두). 창을 띄운 뒤에는 된다. 창을 띄운 직후 첫 desktop 캡처가 한 번 시간 초과되어 재시도 1회를 넣었다.
- `taskSpace`의 페이지는 override 전 viewport가 0×0이다. `Emulation.setDeviceMetricsOverride`로 1440×900, 390×844를 지정한다.
- `references/browser.md`의 스크립트를 문서 그대로(자리표시자만 채워) 실제 앱에 두 번 실행했다: 1440×900, 390×844 PNG.
- 개발 서버만 있고 브라우저가 없으면 `/_next/mcp`의 `get_errors`가 "No browser sessions connected"를 돌려준다. ego-browser로 페이지를 연 뒤에는 `get_errors`(`sessionErrors: []`)와 `get_page_metadata`가 동작한다. agent-browser 없이 next-dev-loop 진단을 쓸 수 있다.
- 가로로 넘치는 페이지는 모바일 에뮬레이션에서 `innerWidth`가 390이 아니라 495로 나온다. 절차에 "390보다 크면 가로 넘침 결함"으로 적었다.
- 2차 라운드는 ego-browser로 스크린샷과 흐름을 확인했다(ego 명령 12회). 이 라운드는 next-dev-loop 문구를 고치기 전 템플릿이라 next-dev-loop에는 agent-browser를 함께 썼다. 이후 "ego-browser를 쓸 때는 next-dev-loop의 agent-browser 요구를 건너뛰고 `/_next/mcp`만 쓴다"를 넣었다.
- **3차 라운드(최종 템플릿, QA 포함)**: 브라우저는 ego-browser만 썼다(명령 19회, agent-browser 0회). next-dev-loop는 `/_next/mcp`만 쓰고 브라우저 세션은 ego 페이지가 맡았다(`get_errors` 오류 0, `get_page_metadata` 확인). desktop·mobile 스크린샷에서 mobile `innerWidth` 495를 가로 넘침 결함으로 기록하고 고친 뒤 390으로 재확인했다. QA는 ego-browser로 흐름 4개(로딩→실패, ko-KR·뉴욕 시간대 390px, 재조회 실패, 복구)를 보고만 하며 확인하고 스크린샷 5장을 남겼다. critique 15/24 → 18/24(바뀐 휴리스틱만 재채점), audit 14/20 → 15/20(접근성 3/4). audit 통과(blocked·미실행 0) → close.
- bts-verify description을 바꿨으므로 트리거를 다시 쟀다: 19/20(95%, 이전과 같음, 놓친 쿼리도 같은 "next-dev-loop로…").
- 독립 리뷰(Opus 5.5): high 1(next-dev-loop가 agent-browser 없으면 멈추라고 함 → 위 실측으로 해소), medium 4(spaceId를 먼저 출력하고 override를 finally로 해제, finish 예시를 spaceId로, 증거 표기 `대안: agent-browser (ego-browser 없음|창 표시 불가)`, 실제 프로필 보호 규칙: localhost만·소셜 로그인 금지·쿠키 삭제 금지), low 2(설치기의 agent-browser 설치 안내, blocked 문구) 모두 반영.

## 실제 프로젝트(my-app) 적용 피드백 (2026-09-27 추가)
설치한 하네스 파일 20개는 템플릿과 같았다. 실제 개발 중에 드러난 다음 문제를 템플릿에 반영했다.
- **설치 직후 커밋**: 설치 결과를 커밋하지 않고 첫 라운드를 열면 `audit`이 `케이스 상향 필요: 현재 diff 판정은 F`로 실패했다. 기능 브랜치에 커밋해도 기준이 merge-base라 해결되지 않는다. README의 설치한 뒤 절차와 설치기의 다음 할 일에 기본 브랜치 커밋을 넣었다.
- **도구 상태 폴더**: OMC(`.omc/`), OMX(`.omx/`), impeccable hooks(`.impeccable/hook.*.json`)가 프로젝트에 상태 파일을 쓴다. 설치기가 `.gitignore`에 `.omc/`, `.omx/`를 추가한다(`.omc`, `/.omc/`처럼 표기가 달라도 이미 있는 항목으로 본다). BTS `biome.json`은 `vcs.useIgnoreFile: false`여서 gitignore와 상관없이 이 파일 7개가 `biome check .` 지적에 더해졌다. `BIOME_IGNORES`에 `!**/.omc`, `!**/.omx`, `!**/.impeccable`을 추가했다. Biome 2.5.14로 중첩된 `apps/web/.omc`까지 제외되는 것을 확인했다.
- **shadcn CLI**: 루트에서 `npx shadcn@latest info --json`을 실행하면 `monorepo_root` 오류가 났다. `bts-ui`에 `pnpm --filter @<프로젝트>/ui exec shadcn <명령>`을 적었다(실제 앱에서 exit 0 확인).
- **BTS README의 `db:push`**: 생성된 프로젝트 README가 `pnpm run db:push`를 안내해 "스키마 변경은 마이그레이션으로만" 규칙과 충돌한다. 템플릿 README의 설치한 뒤 1번에 따르지 않도록 적었다.
- 테스트: `node --test 'templates/bts-next-neon/tests/*.test.mjs'` → 67 pass. `.gitignore` 표기 정규화 테스트 1개를 추가했다.

## 프로젝트 scope 스킬 자동 설치 (2026-09-27 추가)
설치기가 공식 스킬만 받던 것을, bts 스킬이 부르는 내부 스킬 전체를 프로젝트 scope에 설치하도록 바꿨다. 목록 정본은 `files/skills.manifest.json`, 설치는 `files/scripts/skills-setup.mjs`(설치기가 부르고 팀원은 `pnpm skills:setup`)다. 설계는 [스펙](../../docs/superpowers/specs/2026-09-27-bts-next-supabase-and-project-skills-design.md). 같은 날 만든 [bts-next-supabase](../prokit-next-supabase/VERIFICATION.md)와 설치기·스크립트·공통 테스트가 바이트 단위로 같다.
- 단위 테스트: `node --test 'templates/bts-next-neon/tests/*.test.mjs'` → **81 통과, 0 실패**. 추가: `skills-setup.test.mjs` 9개(스텁 `npx`·`claude`·`omx`로 설치·멱등·도구 없음·`--with-global`·실패 exit 2·깨진 settings.json 보존, 실제 매니페스트 규칙), OMX 에이전트와 `agents:check` 공존, H 규칙 경로, `shared-files.test.mjs`.
- fixture(BTS 3.44.1 `--db-setup docker`, 원본 커밋에서 최종 템플릿으로 설치, 스킬 CLI·`claude`·`omx` 실제 실행):

| 검사 | 결과 |
|---|---|
| `install.sh` 종료 코드 | 0 |
| 스킬 | 37개 설치(도메인 21 + Codex 전용 superpowers 15, skill-creator 1). `.agents/skills` 43개, `.claude/skills` 27개(Codex 전용은 링크하지 않음), `skills-lock.json` 37항목 |
| Claude 플러그인 | `.claude/settings.json`에 마켓플레이스 2개와 플러그인 3개(superpowers, skill-creator, oh-my-claudecode) 선언, project scope 설치 3개 성공 |
| OMX | `omx setup --scope project --no-merge-agents` → `.codex/skills` 24, `.codex/agents` 20(OMX 18 + bts 2). `AGENTS.md`는 그대로다. `--merge-agents`는 "묻지 말고 끝까지 실행"하라는 257줄 블록을 AGENTS.md에 넣어(CLAUDE.md가 `@AGENTS.md`로 읽는다) 쓰지 않는다 |
| `pnpm skills:check` / `agents:check` / `check-types` | 모두 exit 0 |
| 멱등성 | 커밋 뒤 두 번째 실행: 새 설치 0, "동일 25, 유지(템플릿과 다름) 없음", 작업 트리 변경 0 |
| biome | BTS 원본 83 errors → 설치 뒤 81 errors (새 지적 0) |

- 빈 `CLAUDE_CONFIG_DIR`에서는 `claude-plugins-official`이 등록되어 있지 않아 superpowers 설치가 실패했다. 매니페스트에 공식 마켓플레이스도 선언하도록 고친 뒤 세 플러그인 모두 설치됐다. 마켓플레이스는 사용자 전역 등록과 같은 형식(github이면 `owner/repo`)으로 등록한다. git URL로 다시 등록하면 전역 `known_marketplaces.json`의 source 형식이 바뀌는 것을 확인했기 때문이다.
- 독립 리뷰(Opus) 지적 11건을 반영했다. 설치 스크립트 관련: 끈 플러그인 재활성화 방지, 등록된 마켓플레이스 재등록 방지, `omx` 없는 기기의 `skills:check`, AGENTS.md 설치 규칙, `--diff`는 설치 안 함, 심볼릭 링크 경로에서 `dev-cycle.mjs`·`sync-agents.mjs`·`skills-setup.mjs`가 아무것도 하지 않던 결함(재현 후 수정). 상세는 [bts-next-supabase VERIFICATION](../prokit-next-supabase/VERIFICATION.md#독립-리뷰-opus-읽기-전용).
- 미검증: 깨끗한 기기에서 `--with-global`로 전역 도구(OMX CLI, gstack, agent-browser, Neon CLI)를 실제로 설치하는 경로. 이 기기에는 모두 있어 스텁 테스트로만 확인했다.

## bts 스킬 구성 검수 (2026-09-27 추가)
공통 스킬, 러너, 설치기의 변경과 동작 eval 결과는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#bts-스킬-구성-검수-2026-09-27-추가)에 적었다. 공유 파일이라 두 템플릿에 똑같이 들어간다. 테스트는 86개가 통과한다.

neon에만 고친 것:
- **URL 확인 `sed`**: `migration-flow.md`의 Neon 브랜치 URL 확인 `sed`는 형식이 맞지 않으면 비밀번호가 든 URL 전체를 출력했다. `sed -nE '…#p'`로 바꾸고, 출력이 없으면 멈추게 했다(supabase에서 먼저 고친 결함).
- **`--custom` 안내**: SQL을 직접 쓰는 `--custom` 마이그레이션 안내와 스냅샷 주의를 옮겨 적었다.
- **push 뒤 되돌리기**: `db:push`로 실험한 DB는 마이그레이션 기록이 없어 다음 `db:migrate`가 실패한다. 이 DB를 되돌리는 방법을 적었다.
- **증거 예시**: 마이그레이션 이름을 drizzle-kit rc 형식(`<시각>_<이름>`)으로 맞췄다.

neon fixture에서는 동작 eval과 재설치를 다시 하지 않았다. 설치기 변경은 dbPush 한 줄이고 두 템플릿에서 같다.

## agent-browser 기본 설치와 Windows(WSL2) 안내 (2026-09-27 추가)
설치기와 `skills-setup.mjs` 변경, WSL2 흉내 검증은 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#agent-browser-기본-설치와-windowswsl2-안내-2026-09-27-추가)에 적었다. 실제 설치 확인은 새 BTS 프로젝트에 이 neon 템플릿을 설치해 했다. 테스트는 91개가 통과한다.

neon에만 해당하는 것:
- **Ubuntu Podman의 짧은 이미지 이름**: BTS가 만든 compose 파일의 `image: postgres:18`을 Ubuntu 24.04(Podman 4.9.3, podman-compose 1.0.6)와 26.04(Podman 5.7.0, podman-compose 1.5.0)의 Podman이 `short-name "postgres:18" did not resolve`로 받지 못했다. macOS의 Podman 머신은 docker.io를 기본 검색 레지스트리로 둬서 드러나지 않았다. `~/.config/containers/registries.conf`에 `unqualified-search-registries = ["docker.io"]`를 넣은 뒤에는 두 버전 모두에서 `podman compose up -d`가 통과했다(Postgres 18.6, `pg_isready`, 호스트 5432). 템플릿 README Windows 절과 `bts-db` migration-flow에 적었다. compose 파일은 BTS 생성물이라 설치기가 고치지 않는다.

## Vercel 배포 (2026-09-27 추가)
### 바꾼 것
- **공식 스킬 검토**: 공식 저장소(Vercel `vercel-labs/agent-skills`와 Vercel 플러그인 `vercel/vercel-plugin`, Next.js `vercel-labs/next-skills`와 `vercel/next.js`, `supabase/agent-skills`, `neondatabase/agent-skills`)와 이 기기의 전역 스킬을 모두 확인했다. 웹앱을 Vercel에 올리는 스킬은 Vercel 것뿐이다. Neon의 `neon deploy`는 Neon 인프라와 Functions 배포이고, Supabase·Next.js 스킬에는 Vercel 배포가 없다. 아래 실측 함정은 어느 공식 스킬도 다루지 않는다.
- **설치 목록**: `deploy-to-vercel`, `vercel-cli-with-tokens`(`vercel-labs/agent-skills`), `access-protected-vercel-deployment`(`vercel/vercel-plugin`)를 더했다. 전역 Vercel CLI는 `--with-global`로 설치한다. Vercel 플러그인 전체, 전역의 `vercel-deploy-claimable`, gstack `ship`·`land-and-deploy`·`setup-deploy`는 넣지 않았다. 이유는 `bts-deploy`의 "공식 도구를 그대로 쓰지 않는 이유" 절에 있다.
- **환경변수 보관과 git 무시**: 배포 값은 Vercel 환경변수(Preview, Production)에만 둔다. DB 주소는 Neon CLI나 셸 환경변수로 그때 받는다. 환경별 `.env` 파일에 두지 않는 이유(배포에 올라가지 않음, varlock `@currentEnv=$NODE_ENV`라 Preview와 Production을 나누지 못함)를 README와 `bts-deploy`에 적었다. BTS는 `apps/web/.gitignore`에서만 `.env*`를 무시한다. 루트는 `.env`와 `.env*.local`, `packages/*`는 `.env`와 `.env.*.local`만 무시한다. 새 BTS 프로젝트에서 `git check-ignore`로 루트 `.env.production`·`.env.development`와 `packages/db/.env.production`이 무시되지 않는 것을 확인했다. 설치기가 루트 `.gitignore`에 `.env.*`, `!.env.schema`, `!.env.example`을 더한다. `--skip-skills`로 설치한 뒤에는 그 파일들과 `packages/db/.env.staging`이 무시되고, `apps/web/.env.schema`, `packages/db/.env.schema`는 커밋 대상으로 남았다. 다시 설치해도 줄이 늘지 않았다. 패턴을 새로 더할 때 `!` 줄을 그 뒤에 다시 쓰는지 테스트가 검사한다(되돌리면 실패).
- **얇은 프로젝트 스킬과 스크립트**: `bts-deploy`(85줄)에는 공식 스킬이 다루지 않는 이 스택의 절차와 금지 목록만 두었다. `scripts/vercel-deploy.mjs`(`pnpm vercel:deploy <develop|production> [--check]`)가 배포 전 검사, develop 고정 주소(alias), 첫 배포 방지, 지난 배포 이후 새 마이그레이션 계산, 되돌리기 안내를 한다. `.vercelignore`, `bts-db` migration-flow의 "배포 환경" 절, README "Vercel 배포" 절도 더했다.

### 실측한 Vercel CLI 60.1.1 동작
| 동작 | 대응 |
|---|---|
| `vercel deploy`는 `.gitignore`를 따르지 않는다. `--dry`의 업로드 목록에 git이 무시하는 `apps/web/.env`가 있었다 | `.vercelignore`(`.env`, `.env.*`, `!.env.schema`와 `.turbo`·`.omc` 등). 스크립트가 `.env` 줄을 검사한다. 넣은 뒤 `--dry`에서 `apps/web/.env`, `.turbo`, `.omc`가 빠지고 `.env.schema`는 올라갔다 |
| 첫 배포는 `--prod` 없이도 production이 된다(출력: "This is the project's first deployment, so it was assigned to production") | READY production 배포가 없으면 스크립트가 develop을 막는다 |
| `vercel link --yes --project <새 이름>`이 프로젝트를 만들고, `.gitignore`에 `.env*`를 더하고, 루트 `.env.local`에 `VERCEL_OIDC_TOKEN`을 쓴다 | 준비 절차에서 되돌린다 |
| Root Directory 없이 연결하면 "No framework detected" | `vercel project update --root-directory apps/web --framework nextjs` 뒤 turbo 빌드(4 태스크) 성공 |
| 비대화 모드의 `vercel deploy` 표준 출력은 JSON이고, Preview 배포의 `target`은 `null`이다 | JSON을 읽고 `null`을 preview로 본다(처음 실배포에서 대상 불일치로 잘못 멈춰 고쳤다) |
| Preview 배포를 `inspect`하면 수동 alias가 `aliases`에 없다(`null`). 주소를 `inspect`하면 가리키는 배포가 나온다 | 배포 뒤 주소 쪽을 `inspect`한다(처음에는 잘못된 경고를 내서 고쳤다) |
| `env ls --format json`의 config 값은 암호화된 값이다. `env run`은 config 값만 넘기고 sensitive 값은 넘기지 않으며 파일을 남기지 않는다. 실행 환경에 같은 이름 변수가 있으면 그 값이 Vercel 값보다 먼저다(`BETTER_AUTH_URL=https://local.example`로 확인) | `BETTER_AUTH_URL`은 config로 넣는다. 스크립트가 실행 환경 값을 떼고, 루트 `.env*` 파일에 있으면 멈춘다 |
| 느린 명령(`neon cs`)을 `vercel env add`에 바로 파이프하면 `missing_value`로 실패한다 | 셸 변수에 담아 넘긴다 |
| `vercel ls --format json`의 `meta.gitCommitSha`에 배포 커밋이 있다 | 지난 배포 이후 새 마이그레이션을 센다 |
| Preview 배포 보호: 일반 `curl`은 302, `vercel curl https://<고정 주소>/…`는 200, `vercel curl --deployment <고정 주소>`는 302 | 확인 명령에 전체 URL을 쓴다 |
| Better Auth: 배포 고유 URL에서 로그인하면 403 `INVALID_ORIGIN`, 고정 주소에서는 200 | develop은 고정 주소로 확인한다 |
| `vercel rollback` 뒤의 `--prod` 배포는 운영 주소를 가져가지 않는다(팀 alias만 붙는다). `vercel promote` 뒤 옮겨졌다 | 스크립트가 경고와 함께 `vercel promote`를 안내한다 |

### 실제 배포 (새 BTS 프로젝트, neon 템플릿)
- `install.sh` exit 0, 공식 스킬 3개를 포함해 스킬 40개가 설치됐다. `skills:check` exit 0.
- 임시 Neon 프로젝트(`main`, `develop` 브랜치)와 임시 Vercel 프로젝트(Hobby 팀)를 만들어 문서 절차대로 연결하고 환경변수 6개를 넣었다. 값은 출력하지 않았다.
- `--check`가 지난 배포 이후 새 마이그레이션 1개를 찾았다. `main`과 `develop`에 direct 주소로 `db:migrate`를 적용한 뒤 production, develop 순서로 배포했다. production `/api/auth/get-session` 200. develop은 `vercel curl`로 가입·로그인 200이었고, 가입한 사용자는 `develop`에 1명, `main`에 0명이었다(환경별 DB 분리).
- 두 번째 develop 배포에서 `--check`는 지난 develop 배포 커밋을 찾아 "새 마이그레이션 0개"를 냈고, 되돌리기 명령은 직전 배포를 가리켰다.
- 리뷰 반영 뒤 다시 확인: 운영 주소를 셸에 export한 상태에서도 develop 주소를 정확히 읽었다. rollback 뒤 production 배포에서 promote 안내가 나왔고, 안내대로 promote하니 운영 주소가 돌아왔다(`get-session` 200).
- 확인 뒤 Vercel 프로젝트, Neon 프로젝트, project scope 플러그인을 지웠다. 로컬 DB는 띄우지 않았다.

### 독립 리뷰 (Opus, 읽기 전용)
HIGH 2, MEDIUM 9, LOW 12건을 받았다. `deploy-to-vercel`을 빼자는 제안(MEDIUM)만 빼고 모두 반영했다. `deploy-to-vercel`은 사용자 결정으로 설치하고, 템플릿 `AGENTS.md` 스킬 표 아래에 배포는 `bts-deploy`를 먼저 따른다고 적었다.
- **HIGH**: 실행 환경의 `BETTER_AUTH_URL`이 Vercel 값보다 먼저 읽혀 develop alias가 운영 도메인에 붙을 수 있었다. 실행 환경 값을 떼고, 루트 `.env*` 파일을 검사하고, develop 주소가 production과 같으면 멈춘다. `--chek` 같은 모르는 플래그를 버려 오타가 실제 배포가 될 수 있었다. 이제 사용법 오류로 멈춘다.
- **MEDIUM**: `.vercelignore` 범위 확대와 검사. 마이그레이션 계산을 새로 생긴 폴더만, 한글 이름(`-z`), 이름 변경 감지 끄기(`--no-renames`. drizzle `snapshot.json`이 비슷해 새 폴더가 옮겨 온 것으로 잡혔다)로 고쳤다. 지난 production 배포 커밋이 로컬에 없거나 조상이 아니면 멈춘다. 준비 절차가 요청 없는 production 배포로 읽히던 문구, DB URL 확인을 건너뛰게 하던 예시, 토큰 줄을 출력하는 명령, rollback 뒤 promote를 고쳤다.
- **LOW**: 쓰지 않는 함수 삭제, 스키마 없음·CRLF·`env run` 실패·`.dev-cycle.json` 파싱 실패 처리, 대상 불일치 때 되돌리기 안내, `maxBuffer`, 문서 불일치(`PROD_DATABASE_URL`, 전역 도구 목록).
- 테스트: `vercel-deploy.test.mjs` 12개. 각 검사를 하나씩 빼면 해당 테스트가 실패하는 것을 확인했다. 전체 107개가 통과한다(아래 환경별 `.env` 무시 테스트 포함).

### 한계
- 커스텀 도메인, Pro 플랜, 팀이 여러 개인 계정, 토큰만 쓰는 CI 환경에서는 실행하지 않았다.
- `bts-deploy` 동작 eval은 돌리지 않았다(사용자 결정). 스킬이 요청에 맞게 불리는지와 Codex에서의 동작은 모른다.
- develop 화면은 Vercel에 로그인한 브라우저로 본다. ego-browser·agent-browser로 배포 보호를 넘는 방법은 확인하지 않았다.
- 여러 기능 브랜치가 develop DB 하나를 함께 쓰면 늦게 온 옛 시각 마이그레이션을 drizzle이 건너뛸 수 있다. 스크립트가 세는 수는 git 기준이지 DB 상태가 아니다.

## 공식 스킬 재검토 (2026-09-27 추가)
사용자가 준 공식 저장소 다섯 곳(`supabase/agent-skills`, `vercel-labs/next-skills`의 `handle-legacy-api` 브랜치, `vercel/next.js`의 canary `skills/`, `vercel-labs/agent-skills`, `neondatabase/agent-skills`)의 현재 스킬 목록을 `gh api`로 받아 매니페스트, `bts-*`의 공식 스킬 연결과 대조했다.

### 더한 것
| 스킬 | 템플릿 | 연결한 곳 | 이유 |
|---|---|---|---|
| `next-partial-prefetching-optimizer` | 두 템플릿 | `bts-web` 프리패치 행 | 2026-09-10에 upstream에 추가됐다. Partial Prefetching 도입(`-adoption`) 뒤 링크별로 무엇을 미리 받을지 조정한다. Cache Components는 도입·조정 둘 다 넣었는데 이것만 빠져 있었다. Next.js 16.3 이상이 필요하고 BTS 3.44.1은 `next ^16.3.4`다 |
| `vercel-react-view-transitions` | 두 템플릿 | `bts-ui` 개발 행 | React `<ViewTransition>`으로 화면 전환과 공유 요소 애니메이션을 만드는 법. 움직임을 넣을지는 impeccable `animate`로 정한다. 처음에는 기본으로 넣었다가, 사용자 요청으로 아래 선택 묶음 `motion`으로 옮겼다 |
| `neon-postgres-egress-optimizer` | neon | `bts-db` 공식 스킬 연결 | Neon 요금의 데이터 전송량(egress) 원인 쿼리를 `pg_stat_statements`로 찾고 `SELECT *`, 페이지 나누기 누락 등을 고친다. 운영 DB 통계 조회와 확장 설치·초기화는 요청할 때만 한다고 행에 적었다 |

### 넣지 않은 것
- `vercel-labs/next-skills`: 기본 브랜치(`main`)에는 `skills/`가 없고 README가 `vercel/next.js`로 옮겼다고 안내한다. `handle-legacy-api`는 2026-02-16 이후 멈춘 작업 브랜치다. 옛 `next-cache-components`는 이미 넣은 `next-cache-components-adoption`·`-optimizer`로 나뉘었다. `next-best-practices`와 `next-upgrade`는 더 이상 스킬이 아니고, Next.js 16.3 이상의 내장 문서(`next/dist/docs/`)와 `next dev`가 만드는 `apps/web/AGENTS.md`가 대신한다. 템플릿 `AGENTS.md`의 "먼저 읽을 문서"가 이 파일을 가리킨다. 업그레이드는 `npx @next/codemod@latest upgrade`.
- `neon-auth`: "로그인 추가" 요청에 Neon 관리형 Better Auth를 기본으로 권한다. 이 스택은 직접 운영하는 Better Auth라 안내가 부딪힌다.
- `neon-functions`, `neon-object-storage`, `neon-ai-gateway`, `vercel-optimize`, `vercel-react-native-skills`: 기본으로는 넣지 않고 아래 선택 묶음으로 둔다.
- `writing-guidelines`: Vercel 영문 문서의 문체 검토라 해당하지 않는다.
- `supabase`: supabase 템플릿에만 넣는다. neon 템플릿은 서비스와 무관한 Postgres 규칙으로 `supabase-postgres-best-practices`만 쓴다.

### 확인
- 공식 스킬 수: neon 24개 → 27개, supabase 22개 → 24개. 이어서 `vercel-react-view-transitions`를 선택 묶음으로 옮겨 neon 26개, supabase 23개가 됐다. 템플릿 README와 루트 README 비교표를 고쳤다.
- 실제 설치: 새 BTS 프로젝트 두 개(neon, supabase의 첫 커밋 복제본)에 `install.sh`를 스킬 설치까지 실행했다. 둘 다 exit 0이었다. 새 스킬은 `.agents/skills/`와 `.claude/skills/` 링크에 모두 생겼고, `name`은 매니페스트 이름과 같았다. `pnpm skills:check`는 neon "43개 중 모두 있음", supabase "40개 중 모두 있음"으로 exit 0이었다(Codex용 스킬 포함). 확인 뒤 두 디렉터리에서 project scope 플러그인 3개를 `claude plugin uninstall`로 지웠고(모두 exit 0) 디렉터리를 삭제했다. DB는 띄우지 않았다.
- 테스트: 두 템플릿 107개 통과. `skills.test.mjs`가 `bts-*`의 공식 스킬 연결 표에 적힌 스킬이 매니페스트에 있는지 검사한다.

### 선택 스킬 묶음
운영 환경을 꾸릴 때나 특정 기능을 만들 때만 쓰는 스킬은 기본으로 설치하지 않고, 매니페스트의 `optional`에 묶음으로 둔다. `pnpm skills:setup --optional <묶음>[,<묶음>]`이 기본 스킬과 함께 그 묶음을 설치한다. 기본 실행과 `--check`는 선택 묶음을 누락으로 세지 않고 `선택 스킬: ops 있음, motion 설치 안 함, mobile 일부(1/2)`처럼 상태만 보여 준다. `--check --optional <묶음>`은 그 묶음도 검사한다. 모르는 묶음 이름이면 아무것도 설치하지 않고 묶음 목록을 보여 준 뒤 exit 2다.

| 묶음 | neon | supabase | 연결한 곳 |
|---|---|---|---|
| `ops` | `vercel-optimize`, `neon-functions`, `neon-object-storage`, `neon-ai-gateway` | `vercel-optimize` | `bts-deploy`(비용·성능 점검), `bts-db`(Neon 부가 기능. 새 서비스 의존이라 도입 전에 묻고 ADR에 남긴다) |
| `motion` | `vercel-react-view-transitions` | 같음 | `bts-ui` 개발 행 |
| `mobile` | `vercel-react-native-skills` | 같음 | 없음. 이 템플릿은 웹 앱만 만들므로 React Native·Expo 앱을 따로 만들 때 쓴다 |

- Neon 부가 기능은 Neon 프로젝트가 있어야 쓰므로 supabase 템플릿의 `ops`에는 넣지 않았다.
- 템플릿 `AGENTS.md`의 계층별 스킬 아래에 묶음 표(묶음, 분야, 스킬, 관련 bts 스킬)를 두었다. 요청이 그 분야인데 스킬이 없으면 사용자에게 `--optional` 설치를 제안한다. 설치는 네트워크와 파일 변경이 있으므로 사용자가 요청할 때 한다. `mobile`은 어느 `bts-*`도 가리키지 않아 이 표가 유일한 안내이므로, `template-docs` 테스트가 매니페스트의 묶음과 스킬이 모두 표에 있는지 본다(`motion` 행을 지우면 실패한다).
- 배포 규칙도 항상 읽는 문서로 올렸다. `AGENTS.md` 보안 불변식에 "배포 값은 Vercel 환경변수에만, 새 변수는 `.env.schema`에", 에이전트 절에 "배포와 운영 DB 적용은 서브에이전트에 맡기지 않는다(중간에 사용자 동의가 필요)"를 넣었다. `CLAUDE.md`에는 AskUserQuestion으로 물을 것, Vercel 플러그인 `/vercel:deploy`와 배포 에이전트를 쓰지 않을 것, 배포 명령의 timeout, 대화형 `vercel login`을 `!`로 넘기는 법을 적었다.
- `skills-setup.test.mjs`에 선택 묶음 테스트를 더했다(기본 설치 제외, 상태 표시, `--optional` 설치, 일부 설치 표시, 모르는 묶음). 매니페스트 테스트는 기본과 선택 묶음 사이의 이름 중복도 막는다. 선택 묶음을 기본으로 설치하게 바꾸거나 상태 줄을 빼면 이 테스트가 실패한다. 전체 108개 통과.
- 실제 설치: 새 BTS 프로젝트 두 개(첫 커밋 복제본)에 `install.sh`를 실행한 뒤 `--optional ops,motion,mobile`을 실행했다.

  | 단계 | neon | supabase |
  |---|---|---|
  | 기본 설치 뒤 `--check` | "42개 중 모두 있음", 선택 묶음 모두 "설치 안 함", exit 0 | "39개 중 모두 있음", exit 0 |
  | `--optional ops,motion,mobile` | exit 0, 6개 설치, 선택 묶음 모두 "있음" | exit 0, 3개 설치 |
  | `--check --optional ops,motion,mobile` | "48개 중 모두 있음", exit 0 | "42개 중 모두 있음", exit 0 |

  새 스킬은 모두 `.agents/skills/`와 `.claude/skills/` 링크에 생겼고 `name`이 매니페스트와 같았다. `skills-lock.json`에도 기록됐다(개수는 Codex용 스킬 포함). 확인 뒤 project scope 플러그인 3개를 두 디렉터리에서 지웠고(모두 exit 0) 디렉터리를 삭제했다.

## impeccable 훅 켜기 경로 (2026-09-28 추가)
공유 파일(`install.mjs`, `bts-ui`의 `SKILL.md`, `references/impeccable-map.md`)과 README "설치한 뒤" 4번을 supabase 템플릿과 같게 고쳤다. 훅은 프로젝트 루트에서 `.agents/skills/impeccable/scripts/impeccable hooks on`으로 켜고 스킬 호출로는 켜지 않는다. 개인(전역) impeccable 스킬이 있으면 Claude Code가 그 스킬을 불러와 이 템플릿의 impeccable에 없는 `scripts/hook.mjs`를 훅 명령으로 적기 때문이다. 발견 경위와 확인 결과는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#impeccable-훅-켜기-경로-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 108 통과, 0 실패다.

## Biome 기준선 정리 (2026-09-28 추가)
발견, 바꾼 것, 한계는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#biome-기준선-정리-2026-09-28-추가)에 적었다(생성물 제외, shadcn 두 파일의 a11y override, 파일을 쓰지 않는 `--diff`, 템플릿 파일 형식). 새 BTS 프로젝트(`--db-setup docker`)에서도 결과가 같다. 설치 전 `biome check .` 오류 83건이 `pnpm check` 뒤 exit 0이 되고, `db:generate`와 `pnpm env:generate` 뒤에도 exit 0이다. `check-types`는 exit 0이다. 커밋 뒤 두 번째 설치는 "유지(템플릿과 다름) 없음"이다. 이 템플릿은 `files/skills.manifest.json`도 Biome 형식으로 맞췄다. 전에는 설치기가 설치 뒤 포맷해 두 번째 설치에서 "템플릿과 다름"으로 나왔다.

## 릴리스와 버전 관리 (2026-09-28 추가)
생성한 프로젝트의 production 배포는 릴리스(`pnpm release`: SemVer 버전 태그, `release/` 노트, `package.json` `version`, GitHub Release)한 커밋만 한다. 공유 파일(`files/scripts/release.mjs`, `files/scripts/vercel-deploy.mjs`, `install.mjs`, `bts-deploy`, `CLAUDE.md`, 공통 테스트)이라 두 템플릿에 똑같이 들어간다. 바꾼 것, 확인, 독립 리뷰, 한계는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#릴리스와-버전-관리-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 117 통과, 0 실패다.

## 라운드 마무리와 Node 24 (2026-09-28 추가)
세 가지를 바꿨다. 첫째, 모든 대조표가 `[confirm] 사용자 확인` 행으로 끝나고 audit·status가 그 행의 N/A·PASS·blocked·미실행·대기 같은 건너뛰기 표시를 거부한다. 둘째, 라운드 끝은 사용자 확인 → audit·close → 커밋·push → 사용자가 고르면 릴리스와 production 배포로 마무리한다. 셋째, 준비물을 Node 24 이상으로 올렸다. 공유 파일(`files/scripts/dev-cycle.mjs`, `files/CLAUDE.md`, `bts-deploy`, `bts-dev-cycle/references/process-routing.md`, 공통 테스트)과 두 템플릿이 따로 가진 파일(`files/docs/dev-workflow.md`, `bts-dev-cycle`, `files/AGENTS.md`, `bts-db/references/migration-flow.md`, `bts-verify`, README, `evals/bts-dev-cycle`, `tests/template-docs.test.mjs`)을 같은 내용으로 고쳤다. 요청, 바꾼 것, 확인, 한계는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#라운드-마무리와-node-24-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 123 통과, 0 실패다.

## 외부 스킬 업데이트 (2026-09-28 추가)
`pnpm skills:update`와 새 스킬 `bts-skills-update`로, 설치한 외부 스킬을 GitHub 원본과 파일 단위로 비교해 바뀐 스킬만 매니페스트의 에이전트대로 다시 설치한다. 진행 중인 라운드가 없을 때 `pnpm dev-cycle status`가 하루 한 번 확인하고, 새 버전이 있으면 업데이트할지 묻는다(지금, 항상 자동, 나중에, 다시 묻지 않기). 공유 파일(`files/scripts/skills-setup.mjs`, `files/scripts/dev-cycle.mjs`, `install.mjs`, `files/CLAUDE.md`, 새 스킬, `evals/seed/apply.sh`, `evals/bts-skills-update/seed.sh`, 공통 테스트)과 두 템플릿이 따로 가진 파일(`bts-dev-cycle`, `files/AGENTS.md`, README, `evals/bts-skills-update`, `tests/template-docs.test.mjs`)을 같은 내용으로 고쳤다. 이 템플릿에서는 설치를 다시 하지 않았다. 대신 neon 전용 저장소 `neondatabase/agent-skills`의 트리가 잘리지 않고 매니페스트 스킬 폴더가 모두 있음을 확인했다. 요청, 바꾼 것, next-skills 검토, 확인, 한계는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#외부-스킬-업데이트-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 139 통과, 0 실패다.

## 보안 리뷰 지적 반영: Git 자동 배포와 스크립트 변경 (2026-09-28 추가)
실사용 프로젝트 A의 security 리뷰가 찾은 low 2건을 고쳤다.
- **Git 자동 배포**: `vercel link --yes`가 새 프로젝트를 만들며 git 원격을 묻지 않고 연결하는 것을 실측했다. 대응은 세 가지다.
  - `pnpm vercel:deploy production --check`가 `vercel api`로 Git 연결을 읽고, 켜져 있거나 확인하지 못하면 `Git 자동 배포`로 준비 안 됨을 보고한다.
  - `bts-deploy` 준비 절차에서 그 연결을 끊는다.
  - `bts-dev-cycle` 5절과 릴리스 발행은 push하기 전에 이 검사를 거친다.
- **스크립트가 바뀐 외부 스킬**: 알림, 설치, 검증을 다음과 같이 바꿨다.
  - auto여도 묻는다.
  - `--check`가 파일별 blob과 검토 고정값을 보여 준다.
  - 이름을 지정했고 원격이 검토한 판 그대로일 때만 설치하고, 설치 뒤 다시 대조한다.

공유 파일(`files/scripts/vercel-deploy.mjs`, `files/scripts/skills-setup.mjs`, `bts-deploy`, `bts-skills-update`, eval 파일, 공통 테스트)과 `bts-dev-cycle`, README, `tests/template-docs.test.mjs`를 두 템플릿에서 같은 내용으로 고쳤다. 실측, 리뷰, eval, 한계는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#보안-리뷰-지적-반영-git-자동-배포와-스크립트-변경-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 150 통과, 0 실패다.

## ponytail을 개발과 리뷰에 연결 (2026-09-28 추가)
ponytail이 템플릿에 연결되어 있지 않았다(사용자 전역 설치로만 작동했다). 매니페스트에 Claude 플러그인 `ponytail@ponytail`과 Codex 스킬 `ponytail`, `ponytail-review`를 넣었다. `process-routing.md`의 구현·리뷰 보강과 규칙 6(우선순위, 리뷰어 범위 유지, `ponytail-review` 입력과 반영 기준), `bts-dev-cycle` 4절, `CLAUDE.md`, `bts-skills-update`, README의 훅 부작용 안내를 고쳤다. 공유 파일(`process-routing.md`, `CLAUDE.md`, `bts-skills-update`, `evals/bts-dev-cycle/seed.sh`, 공통 테스트)과 두 템플릿이 따로 가진 파일(매니페스트, `bts-dev-cycle`, `evals/bts-dev-cycle/evals.json`, README, `tests/template-docs.test.mjs`)을 같은 내용으로 고쳤다. 이 템플릿에서는 설치와 eval을 다시 하지 않았다. 바뀐 것은 두 템플릿에 같은 ponytail 항목뿐이다. 설치 확인, 훅 확인, Claude·Codex eval, 한계는 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#ponytail을-개발과-리뷰에-연결-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 151 통과, 0 실패다.

## 빈 release/ 폴더 오탐 (2026-09-28 추가)
`vercel-deploy.mjs`가 빈 `release/` 폴더도 릴리스 기록으로 보던 것을 커밋된 노트(`git ls-files release`)만 보도록 고쳤다(공유 파일과 공통 테스트). 내용은 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#빈-release-폴더-오탐-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 151 통과, 0 실패다.

## GitHub Release 제목 중복 (2026-09-28 추가)
`release.mjs --publish`가 노트 첫 줄(`# vX.Y.Z — 제목`)까지 Release 본문에 올려 제목이 두 번 보이던 것을 고쳤다. 첫 줄을 뺀 노트를 stdin으로 넘기고, 재시도 명령도 같은 방식으로 바꿨다(공유 파일 `release.mjs`, `vercel-deploy.mjs`와 공통 테스트). 내용은 [bts-next-supabase의 VERIFICATION.md](../prokit-next-supabase/VERIFICATION.md#github-release-제목-중복-2026-09-28-추가)에 적었다. 이 템플릿의 `node --test`는 151 통과, 0 실패다.

## 보안 리뷰 지적 반영: 배포 제외, 선택 환경변수, 전역 설치 고정, 커밋 전 비밀값 검사, turbo 에이전트 블록 (2026-09-28 추가)
my-app에 v0.5.3을 반영하면서 받은 `bts-reviewer(security)` 지적(low 5건)과, turbo 2.11.5로 올린 라운드의 지적(medium 1건, low 1건)을 템플릿에 반영했다.
- `.vercelignore`(공유): `.neon`(Neon org·project·branch id), `.codex`(로컬 절대 경로와 OMX 지시가 든 설정), `*.pem`, `*.local`을 더했다. git은 무시하지만 CLI 배포에는 올라가던 파일이다.
- `vercel-deploy.mjs`의 `requiredEnv`(공유): 바로 위 주석 줄에 `@optional`이나 `@required=false`가 있는 변수는 필수에서 뺀다. 전에는 값이 빈 변수를 모두 필수로 세서, 아직 쓰지 않는 유료 API 키(`@optional @sensitive`)도 Preview까지 넣어야 배포 검사를 통과했다. `bts-deploy` 환경변수 절에 안내를 더했다. 테스트에 빈 줄로 떨어진 주석과 CRLF 경우를 더했다.
- agent-browser 자동 전역 설치: `npm install -g agent-browser@latest`를 `@0.31.1`(next-dev-loop 하한)로 고정했다. `--with-global` 없이도 도는 설치라 검토하지 않은 새 판을 받지 않게 했다. 없거나 낮으면 설치하는 동작(`auto`)은 그대로다.
- 커밋 전 비밀값 검사: 러너(공유)에 `pnpm dev-cycle secrets`를 더하고 `bts-dev-cycle` 5절 7번에서 커밋 전에 실행하게 했다. 스테이징한 변경(`git diff --cached`)에서 로컬 `.env`(루트, `apps/web`, `packages/db`)의 값 가운데 이름이 비밀처럼 보이는 변수(`SECRET`, `TOKEN`, `PASSWORD`, `KEY`, `DATABASE_URL`로 끝남, 8자 이상, localhost 주소 제외)와 흔한 형식 5개(개인 키, `sk-`, GitHub 토큰, AWS 액세스 키, 비밀번호 12자 이상인 Postgres 주소)를 찾는다. 값은 출력하지 않고 파일과 변수 이름만 보여 준다.
- turbo `agentGuidance`: turbo 2.11.5부터 AI 에이전트가 turbo를 실행하면 루트 `AGENTS.md`에 `BEGIN/END:turborepo-agent-rules` 블록을 쓰고 "커밋해 두라"고 지시한다. 커밋 규칙과 부딪혀서 설치기(공유)가 `turbo.json`의 `"$schema"` 뒤에 `"agentGuidance": false`를 넣는다. 2.11.3과 2.11.4는 이 키를 `Found an unknown key 'agentGuidance'`로 거부하므로(실측), 설치된 turbo의 `schema.json`에 키가 있을 때만 넣는다. `--diff`는 `turbo.json 추가 예정`을 보여 준다. `bts-skills-update`에 turbo 절을 더했다: turborepo 스킬은 지침을 turbo 번들 문서로 넘기므로 turbo를 올릴 때 바뀐 문서를 지시 변경으로 보고, 블록이 생겼으면 지운다.

**검증.** 두 템플릿에서 `skills.test.mjs`를 뺀 테스트 136개가 통과했다(`skills.test.mjs`는 python3와 skill-creator가 필요해 돌리지 않았다). 설치기 변경은 실제 BTS 3.44.1 프로젝트(README 생성 명령, 스크래치 디렉터리, `--skip-skills`)로 확인했다.
- 생성 직후 turbo는 2.11.4였다(2.11.5는 pnpm 최소 릴리스 경과 기간 안). 설치 뒤 `turbo.json`에 변경이 없고 `pnpm check-types`가 5/5 통과했다.
- `pnpm add -D -w turbo@2.11.5` 뒤 `--diff`가 `turbo.json 추가 예정: "agentGuidance": false`를 보였다. 설치하자 `"$schema"` 바로 뒤에 한 줄이 들어갔고, `pnpm check-types` 5/5, `pnpm build` 4/4, `AGENTS.md`의 블록은 0이었다. 다시 `--diff`하면 `없음`이다.
- 대조: 그 줄을 지우고 `turbo run check-types --dry=json`을 실행하자 `AGENTS.md`에 블록이 생겼다(Claude Code 셸, `CLAUDECODE` 설정됨).
- 확인용 프로젝트는 지웠다. DB 컨테이너는 띄우지 않았고, `--skip-skills`라 플러그인도 등록하지 않았다.

**코드 리뷰 지적 반영.** 위 변경의 독립 리뷰 지적(medium 2건, low 11건)을 고쳤다(공유 파일, 공통 테스트).
- `secrets`의 `.env` 읽기(medium): 정규식의 `\s`가 줄바꿈을 넘었다. 그래서 값이 빈 줄(`KEY=`) 다음 줄 전체를 그 값으로 삼켰고, 다음 변수는 검사에서 빠졌다. 이제 한 줄 안에서만 맞춘다.
  - 따옴표 값은 따옴표 안만 쓰고, 따옴표 없는 값은 ` #` 뒤 주석을 뗀다. 전에는 주석이 붙은 값이 diff와 맞지 않아 놓쳤다.
  - 루트, `apps/web`, `packages/db`의 `.env*` 파일을 모두 읽는다(`.env.local`, `.env.development.local` 등). 커밋하는 `.env.schema`와 `.env.example`은 뺀다. 백틱으로 감싼 값도 따옴표 값처럼 읽는다.
  - 이름 규칙에 `DATABASE_URL*`, `POSTGRES_URL*`, `DIRECT_URL`을 더했다.
  - 소문자로만 된 값(`changeme` 등)은 자리표시자로 보고 넘긴다. 소문자 암구호(`correct-horse-battery-staple` 같은)도 함께 넘기는 한계가 있고, 코드 주석에 적었다.
- `secrets`의 diff 읽기(medium): 1MB를 넘는 스테이징 diff에서 `ENOBUFS`로 멈추고 exit 1로 끝났다. exit 1은 비밀값 발견과 같은 코드다. 이제 `git()`의 버퍼를 256MB로 늘렸고, 검사를 실행하지 못하면 exit 2와 "비밀값 발견 아님"을 낸다.
  - `++ `로 시작하는 추가 줄을 파일 머리 줄(`+++ `)로 읽고 검사하지 않던 것을 `diff --git`·`@@` 상태로 가렸다.
  - `diff.mnemonicPrefix`, `diff.noprefix`, `core.quotePath`, textconv 같은 사용자 git 설정과 관계없이 같은 형식으로 읽도록 `-c core.quotePath=false --src-prefix=a/ --dst-prefix=b/ --no-textconv`를 준다.
  - 공백이 든 경로 뒤에 git이 붙이는 탭을 뗀다.
  - `--text`를 주어 `-diff` 속성이나 NUL 바이트 때문에 바이너리로 취급되는 파일도 내용을 본다.
  - 하위 폴더에서 실행해도 저장소 루트(`git rev-parse --show-toplevel`)의 `.env`를 읽는다.
  - `bts-dev-cycle` 7번에 "값을 지우거나 스테이징에서 빼고 다시 실행해 통과하면 커밋"과 exit 2 처리를 적었다.
- `requiredEnv`: `@optional=false`를 선택 변수로 세던 것을 필수로 센다.
- 설치기 turbo:
  - CRLF `turbo.json`에서 아무 말 없이 넘어가던 것을 고쳐, 파일의 줄바꿈 그대로 넣는다.
  - 넣어야 하는데 자리를 못 찾으면(주석이 든 `turbo.json`, `"$schema"` 없음) 파일을 두고 `--diff`와 설치 출력에 경고를 낸다. 중첩 객체의 `"$schema"` 줄 뒤에 들어가는 경우도 쓰지 않고 경고한다(turbo가 모르는 키로 거부하므로 최상위에 들어갔는지 확인한다).
- `.vercelignore`: `**/supabase/.temp`(`supabase link`가 남기는 project-ref와 pooler 주소)와 `*.local.*`(`.claude/settings.local.json` 등)을 더했다. 같은 패턴을 `git check-ignore`로 대신 확인했다.
  - `packages/db/supabase/.temp`와 루트 `supabase/.temp`, `settings.local.json`, `.env.local`, `*.pem`은 빠진다.
  - `.env.schema`, 앱 소스, supabase `migrations`·`config.toml`은 남는다.
  - 실제 `vercel deploy`의 업로드 목록은 보지 않았다.

**검증(리뷰 반영).** 두 템플릿에서 `skills.test.mjs`를 뺀 테스트 138개가 통과했다(새 테스트 2개).
- 새 테스트가 고친 곳을 잡는지 확인했다.
  - scratch 복사본에서 secrets 수정 15곳을 하나씩 예전 코드로 되돌리면 매번 테스트가 실패한다.
  - turbo CRLF, 중첩 `"$schema"`, `@optional=false`도 예전 코드에서 실패한다.
  - 처음에는 `diff.noprefix`로 시험했다. 이 설정에서는 머리 줄에 접두어가 없어 예전 코드도 맞는 경로를 냈다. 그래서 `i/` 접두어를 붙이는 `diff.mnemonicPrefix`로 바꾸고, 단언을 줄 앞(`❌ `)에 고정했다.
- 실제 BTS 3.44.1 프로젝트(scratch, `--skip-skills`)에서 다음을 확인했다.
  - 생성 직후 turbo는 2.11.4였다. `turbo.json`은 그대로였고 `check-types`는 5/5였다.
  - `turbo@2.11.5`로 올린 뒤 `turbo.json`을 CRLF로 바꾸고 설치했다. `"$schema"` 뒤에 CRLF 줄 하나가 들어갔고, LF만 쓴 줄은 0이었다. `check-types`는 5/5, `AGENTS.md` 블록은 0이었다.
  - 주석을 넣은 `turbo.json`은 turbo가 그대로 읽는다(`--dry=json` exit 0). 설치기는 `--diff`와 설치 모두 경고를 냈고, 파일은 바이트 그대로였다.
  - `pnpm dev-cycle secrets`는 깨끗할 때 exit 0이었다. BTS가 만든 `BETTER_AUTH_SECRET` 값을 문서에 넣어 스테이징하자 파일과 변수 이름만 보여 주고 exit 1로 끝났다.
  - 확인용 프로젝트는 지웠다.
- 고친 뒤 다시 독립 리뷰를 받았다. 결과는 APPROVE, low 7건이었다. 그 가운데 5건(`--text`, 백틱, `.env*` 전체, 하위 폴더 실행, 중첩 `"$schema"`)을 위 목록에 반영했다. 남긴 것은 두 가지다. 소문자 암구호는 알려진 한계로 적었다. 따옴표로 감싼 경로의 역슬래시는 보고 문구에만 남고 검사에는 영향이 없다.
- 설치기에 중첩 검사를 더한 뒤 BTS 3.44.1 프로젝트를 다시 만들고 turbo 2.11.5에서 설치했다. 키는 최상위 `"$schema"` 뒤에 들어갔고, `check-types`는 5/5, `AGENTS.md` 블록은 0이었다. 확인용 프로젝트는 지웠다.

**반영하지 않은 것.** `.claude/settings.json`의 서드파티 마켓플레이스(omc, ponytail)를 ref로 고정하는 것. CLI는 `claude plugin marketplace add owner/repo#ref`를 지원하지만, `settings.json`의 `extraKnownMarketplaces`에 쓸 ref 필드는 공식 문서에 없다. 실험하려면 사용자 전역 플러그인 등록 정보(`~/.claude/plugins`)를 바꿔야 해서 하지 않았다. 지금은 `bts-skills-update`의 "대상이 아닌 것"(플러그인 업데이트 전 `hooks/` 검토)으로 대신한다.

동작·트리거 eval은 다시 돌리지 않았다. `bts-dev-cycle`, `bts-deploy`, `bts-skills-update`의 본문만 바뀌었고 description은 그대로다.

## dev-cycle 오류 예산, 시나리오 QA와 발견 수정, 공통화 행 (2026-09-29 추가)
my-app의 T1 라운드(케이스 F)에서 겪은 일을 규칙으로 옮겼다(`4fb16dd`, my-app `1dd4cda`). 런타임 확인에서 수화 경고 1건을 봤는데, 자동화 브라우저가 `<body>`에 넣은 속성 탓으로 보고 "콘솔 오류 0(…은 제외)"로 적었다. 사용자는 같은 경고를 자기 브라우저의 개발 오버레이에서 봤다. 원인은 브라우저 확장이 수화 전에 넣는 속성이었고, `<body suppressHydrationWarning>`로 막았다(재현 스크립트로 수정 전 1건, 수정 뒤 0건). 같은 라운드에서 `[confirm]`을 요청할 때 개발 서버를 띄워 두지 않았다. QA는 보고만 하는 행이라 발견을 고치고 다시 확인하는 행이 없었고, 미룬 P3 지적은 닫힌 대조표에만 남았다.

바꾼 것: `bts-verify`의 오류 예산 0(콘솔, 개발 오버레이, `get_errors`, 서버 로그. 시나리오가 일부러 보낸 요청의 4xx만 따로 적는다), B의 코드 리뷰 행, F의 스펙 테스트 시나리오 절, 공통화·리팩토링·최적화 점검 행, 시나리오 QA와 발견 수정·재QA 행, `[confirm]` 때 개발 서버 유지, 닫기 전 미룬 지적의 백로그 이동, 리뷰가 있는 모든 곳의 `ponytail-review`.

확인: template-docs 테스트에 새 규칙의 회귀 검사를 더했다(두 템플릿 각각 156개 통과). my-app은 T1 QA를 새 규칙으로 다시 돌렸다(깨끗한 프로필과 사용자 프로필 양쪽, 시나리오 통과 12, 개선점 2, 실패 0). 템플릿으로 새로 만든 프로젝트에서 새 F 행 전체를 처음부터 돌린 라운드는 아직 없다(미검증 항목).

## 용어집 이름 변경 실제 설치 확인 (2026-09-30 추가)
`964e3e5`(`CONTEXT.md` → `GLOSSARY.md`)를 v0.6.0 릴리스 전에 확인했다. BTS 3.44.1로 새로 만든 neon 프로젝트에 `install.sh`를 실행했다(exit 0). 설치 결과에 `GLOSSARY.md`가 있고 `CONTEXT.md`는 없다. `node_modules`와 `.git`을 뺀 프로젝트 전체에서 `CONTEXT.md` 참조는 OMX `deep-interview`(`.codex/skills`)의 "있으면 읽는다" 예시 하나뿐이라 충돌하지 않는다. 원격에서 받은 `domain-modeling`은 `GLOSSARY.md`와 `GLOSSARY-FORMAT.md`를 쓴다. 설치기 다음 할 일 4번에도 `GLOSSARY.md`가 나온다. `skills:check`와 `agents:check`는 exit 0이다. 확인이 끝난 뒤 project scope 플러그인 4개를 지우고 확인용 프로젝트를 삭제했다.

## 스킬 연결 점검과 보강 (2026-09-30 추가)
bts 스킬과 공식 스킬(Vercel, Next.js, Neon, Supabase, Better Auth, shadcn 등)이 dev-cycle 라운드의 제자리에서 실제로 불리는지 쟀다. BTS 3.44.1로 만든 새 프로젝트에 v0.6.1 템플릿을 설치하고 eval 시드를 넣은 fixture를 썼다. 사용자가 새 세션에 칠 법한 요청 7개를 `claude -p`(Opus 5.5)로 실행했다. 이 기기의 전역 스킬과 플러그인은 그대로 두었다. before는 v0.6.1이고, after는 같은 fixture에 이번 변경 파일 13개만 덮어쓴 것이다. 설정마다 두 번씩 돌렸다. 채점 기준은 개선하기 전에 고정했다. 시나리오마다 그 단계에서 불려야 할 스킬 목록이고, 모두 55개 항목이다. 로그에서 Skill 도구 호출, 스킬 폴더 파일 읽기, CLI 사용, 에이전트 호출을 뽑아 대조했다. 서브에이전트 안의 호출도 셌다.

찾은 결함:
- **`bts-skills-update`가 Skill 도구로 로드되지 않았다.** 본문 예시 `` !`명령` ``을 Claude Code가 로드할 때 셸 명령으로 실행하고 `command not found`로 실패했다. 문구를 바꾸고 `skills.test.mjs`에 bts 스킬 본문의 느낌표+백틱 금지를 넣었다.
- **공식 `shadcn` 스킬은 모노레포 루트에서 로드되지 않는다.** 로드할 때 루트에서 `npx shadcn@latest info --json`을 실행하고 `monorepo_root`로 실패한다.
- **전역 스킬이 프로젝트에 고정한 공식 스킬을 가린다.** Skill 도구는 같은 이름이면 개인 스킬(`~/.claude/skills`)을 먼저 불러온다. 이 기기에서는 프로젝트 도메인 스킬 34개 가운데 12개가 가려졌다(`impeccable`, `next-dev-loop`, `supabase-postgres-best-practices`, `vercel-react-best-practices`, `web-design-guidelines`, `agent-browser` 등).

before에서 본 경향: dev-cycle 행 문구에 이름이 있는 스킬은 거의 항상 불렸다. 계층 스킬의 "공식 스킬 연결" 표에만 있는 스킬은 대부분 무시됐다. 예는 다음과 같다.
- B의 `shadcn`·`vercel-react-best-practices`
- D의 `test-driven-development`·`turborepo`
- 인증 설정의 `better-auth-best-practices`·`email-and-password-best-practices`
- 성능 분석의 Next·React 공식 스킬 4종

E에서는 `bts-verify`를 읽지 않아, bts-verify가 금지한 `git stash`로 lint 기준을 비교했다. db 리뷰어도 절차 1의 `supabase-postgres-best-practices`를 읽지 않았다.

바꾼 것:
- `docs/dev-workflow.md`: B·D·E·F·공통 행에 그 상황의 공식 스킬 이름을 넣었다.
  - B 구현: `shadcn`, `vercel-react-best-practices`
  - B audit: `web-design-guidelines`
  - D 구현: `test-driven-development`, `better-auth-best-practices`
  - E 스키마: `supabase-postgres-best-practices`
  - E Neon 행: `neon-postgres-branches`
  - F 계획: 바꿀 계층의 `bts-*`와 그 공식 스킬 연결 표
  - 공통 문서 행: `domain-modeling` 형식
- `bts-dev-cycle`:
  - 첫 증거를 적기 전에 `bts-verify`를 부른다.
  - 새 용어는 `domain-modeling` 형식으로 적는다.
  - 괄호 안 스킬의 범위를 외부 스킬까지 넓혔다.
  - `turbo.json`은 `turborepo` 스킬이 가리키는 번들 문서를 따른다.
  - 확인을 요청하기 전에 `verification-before-completion`을 부른다.
  - 리뷰 응답의 `skills_read`를 확인한다.
- `AGENTS.md`·`CLAUDE.md`: `bts-*`가 가리키는 외부 스킬은 그 상황에서 실제로 읽는다. 이 프로젝트가 고정한 `.agents/skills/<이름>/SKILL.md`를 읽고 행 증거에 적는다. Claude Code는 Skill 도구 대신 Read로 읽는다.
- `bts-reviewer`: 외부 스킬은 프로젝트 경로로 읽는다. React 코드가 바뀌면 `vercel-react-best-practices`를 읽는다. 응답 JSON에 `skills_read`를 넣는다.
- `bts-implementer`: 지정한 스킬의 공식 스킬 연결 표에서 해당 스킬을 읽고, 보고에 "읽은 스킬"을 적는다.
- `bts-web`: 느림·깜빡임·번들·캐시·프리패치는 분석 전에 `vercel-react-best-practices`와 해당 Next 스킬을 읽는다. 원인과 개선안에 규칙 이름을 붙인다.
- `bts-ui`·`impeccable-map.md`: shadcn·impeccable을 프로젝트 경로로 읽는다.
- `bts-verify`·`evidence.md`: 외부 스킬 증거 형식을 더했다.
- `bts-deploy`: 준비 확인 때 migration-flow의 배포 환경 절을 읽는다.
- 테스트: `template-docs.test.mjs`에 스킬 연결 회귀 검사를 더했다.

결과(기대 스킬 호출률, run별 통과 항목과 두 run 평균):

| 시나리오 | before | after |
|---|---|---|
| F 스펙·계획·계획 리뷰 | 11, 9 / 12 (83%) | 12, 12 / 12 (100%) |
| E 스키마·마이그레이션·DB 리뷰 | 4, 4 / 6 (67%) | 6, 6 / 6 (100%) |
| D 프로시저·격리 테스트·코드 리뷰 | 5, 5 / 8 (63%) | 8, 8 / 8 (100%) |
| B 화면 구현·런타임·디자인 리뷰 | 10, 10 / 12 (83%) | 12, 12 / 12 (100%) |
| 성능 원인 분석(Next 캐시·프리패치) | 1, 1 / 7 (14%) | 5, 5 / 7 (71%) |
| D 인증 설정·보안 리뷰 | 5, 5 / 7 (71%) | 6, 7 / 7 (93%) |
| 배포 준비 확인 | 3, 3 / 3 (100%) | 3, 3 / 3 (100%) |
| 합계 | 76 / 110 (69%) | 105 / 110 (95%) |

그 밖의 지표는 다음과 같다.
- **공식 스킬 항목만의 호출률**: 13/36(36%)에서 35/36(97%)으로 올랐다.
- **프로젝트에 설치된 외부 스킬을 프로젝트 판에서 읽은 비율**: 8/19(42%)에서 60/60(100%)으로 올랐다. gstack·ego-browser처럼 전역에만 있는 도구는 뺐다.
- **dev-cycle 행에 이름이 나오는 공식 도메인 스킬 수**: neon은 26개 중 5개에서 11개로, supabase는 23개 중 5개에서 10개로 늘었다.
- **14 run에서 한 번 이상 읽힌 공식 도메인 스킬 수**: 26개 중 7개에서 15개로 늘었다. after에서 읽히지 않은 11개는 요청에 그 상황이 없었다. 원격 Neon 브랜치(`neon` 4종), 실제 배포(Vercel 배포 3종), `vercel-composition-patterns`, 설계 질문(`grill-with-docs`, `grilling`)이 해당한다. `agent-browser`는 ego lite를 먼저 써서 읽히지 않았다.
- **after에서 남은 누락 5건**:
  - 성능 분석의 dev-cycle 라운드와 `systematic-debugging`, 각각 2회. 요청이 "개선안 정리까지"라 라운드를 열지 않았다. 공식 스킬 4종은 두 run 모두 읽었다.
  - 인증 run-1의 `better-auth-best-practices` 1회.
- **비용과 시간**: 일곱 시나리오를 한 번씩 도는 데 드는 값이 before $41.9·86분에서 after $51.3·103분으로 늘었다(+22%, +19%).

확인: 두 템플릿 `node --test` 157개 통과. 새로 넣은 두 검사는 v0.6.1 판에서 실패하고 지금 판에서 통과한다. after fixture에서 `bts-skills-update`와 `bts-deploy`가 Skill 도구로 프로젝트 판에서 정상 로드된다. 보고서(차트, 시나리오별 기대 항목과 증거, 비용)는 [docs/reports/2026-09-30-skill-wiring-check.html](../../docs/reports/2026-09-30-skill-wiring-check.html)에 두었다. 측정 스크립트와 로그는 세션 스크래치에 있었으므로 남기지 않았다.

한계:
- 설정마다 run은 두 번뿐이다.
- 채점 기준은 판단이 들어간 목록이다. 성능 분석 요청("개선안 정리까지")에 dev-cycle 라운드와 `systematic-debugging`을 기대한 두 항목은 해석이 갈린다.
- 배포 준비 시나리오는 before도 만점이라 차이를 가르지 못했다.
- 전역 스킬이 많은 이 기기 하나에서만 쟀다.
- before 인증 run-1과 B run-2는 같은 웹 포트를 함께 써서, 화면 검증 품질은 비교하지 않았다.
- 스킬을 읽었는지를 셌고, 읽은 내용을 제대로 적용했는지는 증거 칸과 보고로 일부만 봤다.

## 공식 스킬 최신판 점검과 agent-browser 0.38.1 (2026-09-30 추가)
템플릿은 공식 스킬 파일을 담지 않는다. 설치할 때마다 매니페스트의 원격 저장소 HEAD를 받으므로 새 프로젝트는 그때의 최신판을 받는다. 그래서 이번 점검은 "지금 받는 판이 bts 스킬과 맞는가"와 "템플릿이 고정한 버전이 최신인가"를 봤다.

- **이름**: 두 매니페스트의 원격 14곳(선택 묶음 포함) HEAD 트리에서 스킬을 찾았다. 빠진 스킬은 없다. vercel-labs/agent-skills(`react-best-practices` 등)와 better-auth/skills(`best-practices` 등)는 폴더 이름이 스킬 이름과 다르지만 frontmatter `name`은 매니페스트와 같다. lock의 `skillPath`로 비교하므로 `skills:update`에도 영향이 없다.
- **설치본과 HEAD 차이**: 2026-09-29에 설치한 프로젝트와 비교하면 `impeccable`만 7개 파일이 바뀌었다(참조 문서 6개, `scripts/VERSION`). 기존 프로젝트는 그 프로젝트 세션에서 `pnpm skills:update`(`bts-skills-update`)로 올린다.
- **bts 스킬이 가리키는 내용**: HEAD에 모두 있다. `vercel-react-best-practices`의 async-parallel·rerender-memo 규칙, `next-dev-loop`의 `/_next/mcp`, `domain-modeling`의 `GLOSSARY-FORMAT.md`, `supabase`의 보안 체크리스트, `turborepo`의 번들 문서 안내, impeccable 스크립트가 해당한다. `shadcn`은 로드할 때 여전히 `npx shadcn@latest info --json`을 실행하므로 Read 규칙을 유지한다. `neon`·`neon-functions` 본문의 `` process.env.X!` ``는 Claude Code가 명령으로 보지 않는다. 이름을 바꾼 사본을 Skill 도구로 불러 정상 로드를 확인했다(haiku).
- **버전**: skills CLI 1.7.0과 turbo 2.11.5는 최신이다. agent-browser는 0.31.1에서 0.38.1로 올렸다(설치 버전과 검사 하한 모두). agent-browser 스킬은 본문을 CLI가 주는 안내 스텁이라(`agent-browser skills get core`) CLI 판이 곧 스킬 판이다. HEAD 스텁은 0.31.1에 없는 `derive-client`, `protected-vercel-deployments`, `webmcp-gen`을 가리킨다. 0.32.0\~0.38.1 릴리스 노트에는 명령 제거나 이름 변경이 없다. 대시보드 origin 검증과 domain allowlist가 강화됐고, 데몬이 1시간 유휴 뒤 종료하는 기본값이 생겼다.
- **0.38.1 확인**: scratch Next 16.3.7 앱에 로컬 설치로 `next-dev-loop` 절차를 돌렸다. `session id --scope worktree`, `--restore --enable react-devtools open`, `snapshot -i`, `click`, `react tree --json`, `react renders start/stop`, `vitals`, `screenshot`, `--restore close`, `/_next/mcp` `tools/list`(9개)가 모두 동작했다. `react tree`의 텍스트 출력이 `✓ Done`뿐인 것은 0.31.1도 같다. 전역 설치 경로(`npm install -g agent-browser@0.38.1`)는 이 기기에서 실행하지 않았다.
- **올리지 않은 것**: BTS 3.44.2는 Vercel web·server 배포 템플릿 수정을 담고 있어, 두 템플릿을 실제로 생성·설치해 다시 검증한 뒤 따로 올린다. Next는 BTS가 정한다(현재 최신 16.3.7).

두 템플릿 `node --test` 157개 통과.

## 설치할 때의 최신판 받기 (2026-09-30 추가)
새 프로젝트는 템플릿에 적힌 버전이 아니라 설치하는 시점의 최신판을 받는다.

- **바꾼 것**: BTS 생성 명령은 `@latest`로, 매니페스트의 `skillsCli`는 `skills@latest`로 바꿨다. agent-browser CLI는 `npm view`로 확인한 npm 최신판보다 낮으면 올린다. Homebrew 설치본은 `brew upgrade`로, 그 밖에는 `npm install -g agent-browser@latest`로 올린다. 레지스트리에 닿지 않으면 next-dev-loop 하한인 0.31.1로 검사한다. Claude 플러그인은 등록된 마켓플레이스를 `claude plugin marketplace update`로 새로 받은 뒤 설치한다. 전에는 받아 둔 목록이 오래됐으면 옛 판을 설치했다. Supabase CLI를 설치하지 않고 쓰는 대안은 `pnpm dlx supabase@latest`로 바꿨다.
- **그대로 둔 것**: 공식 스킬은 원래 템플릿에 복사하지 않고 원격 HEAD에서 받았다. `files/.agents/skills`에는 `bts-*` 8개만 있다. `--with-global` 도구(OMX, Vercel, Neon, gstack)는 설치 명령에 버전을 적지 않아 설치할 때 최신판을 받는다. 이미 설치된 전역 도구를 올리는 것은 agent-browser뿐이다. 스킬 본문을 CLI가 주기 때문이다.
- **BTS 3.44.2**: 두 템플릿 옵션으로 3.44.1과 3.44.2를 같은 이름으로 만들어 비교했다. `.env`의 무작위 값과 `bts.jsonc`의 `version`·`createdAt`을 빼면 같다. 3.44.2의 변경(Vercel web·server 배포 템플릿)은 `--web-deploy none --server-deploy none`에 닿지 않는다.
- **실제 생성과 설치**: scratchpad에서 두 템플릿을 `pnpm create better-t-stack@latest …`(3.44.2, Next `^16.3.4`)로 만들고 `install.sh`를 실행했다. 설치는 exit 0이다. 스킬 44개(supabase는 41개), 플러그인 4개, OMX가 설치됐다. 마켓플레이스 3곳은 설치 중에 갱신됐다(`known_marketplaces.json`의 `lastUpdated`). `pnpm check`, `skills:check`, `agents:check`, `check-types`, `biome check .`이 모두 exit 0이고, `skills:update --check`는 업데이트 0개다. 로컬 DB와 마이그레이션은 생성물이 3.44.1과 같아 다시 하지 않았다. 확인한 뒤 project scope 플러그인과 디렉터리를 지웠다.
- **이 기기의 agent-browser**: `~/.local/bin/agent-browser`가 fullstack-kit이 설치한 0.31.1을 가리켜 Homebrew의 0.38.1을 가리고 있었다. 이 링크와 같은 곳의 `impeccable` 링크(은퇴한 3.x npm CLI)를 지웠다. 이제 `agent-browser`는 `/opt/homebrew/bin`의 0.38.1(npm 최신판)이고 검사를 통과한다. 템플릿은 fullstack-kit을 쓰지 않는다. `references/`에 둔 참고 자료일 뿐이다.

두 템플릿 `node --test` 158개 통과.

## 공식 스킬 문서와 플러그인 업데이트 안내 (2026-09-30 추가)
- **루트 README**: "공식 스킬" 절을 더했다. 설치되는 공식 스킬 표(분야, 출처, 읽는 `bts-*`와 dev-cycle 행), 호출률 차트와 스킬별 표, 활용도(연결 위치, 한 번 이상 읽힌 스킬 수)를 담았다. 수치는 위 "스킬 연결 점검과 보강" 절과 그 보고서에서 가져왔다. 연결 위치는 두 템플릿 `files/`의 하네스 문서를 다시 훑어 그 절의 T0~T3 집계와 같은지 확인했다(neon T3 11·T2 14·T0 1, supabase T3 10·T2 12·T0 1).
- **Claude 플러그인 업데이트**: 기존 프로젝트의 플러그인은 `pnpm skills:update`가 올리지 않는다. 네 플러그인 모두 훅이 있어 올리는 즉시 새 코드가 돌기 때문이다. `bts-skills-update`와 템플릿 README에 `claude plugin marketplace update` → `hooks/` 변경 확인 → `claude plugin update <플러그인> --scope project` 순서를 적었다. scratchpad에서 project scope로 설치한 `ponytail@ponytail`에 이 명령을 실행해 보니, 최신판이면 `already at the latest version (4.10.0)`을 출력하고 exit 0으로 끝났다. `.claude/settings.json`은 바뀌지 않았다. 확인한 뒤 플러그인을 지웠다. project scope 자동 갱신(`extraKnownMarketplaces`의 `autoUpdate`)은 공식 문서에 사용자(`/plugin`)나 관리 설정에서 켜는 방법만 나와 쓰지 않았다.
- **템플릿 README**: `bts-skills-update`가 금지한 `npx skills update -p`와 `npx skills experimental_install` 행을 지우고 플러그인 업데이트 행으로 바꿨다. 빠진 스킬 복원은 `pnpm skills:setup`, 갱신은 `pnpm skills:update`가 맡는다.

## Codex 스킬 연결 검수와 선행 행 보강 (2026-09-30 추가)
Claude 결과를 Codex에 그대로 적용할 수 있는지 실제 CLI로 확인했다. 기준은 `be84bcc`이며, BTS 3.44.2로 만든 두 프로젝트에 현재 템플릿을 설치했다. Codex CLI 0.159.0, gpt-6-astra/medium(OMX 프로젝트 설정), OMX 0.21.6, Next 16.3.6, Node 24.19.0, pnpm 12.6.0을 사용했다. 기존 자연어 시나리오 7개, Supabase DB 1개, 전역 스킬 제외 전·후 2개, DB 재실행 1개로 총 11번 실행했다. 상세 프롬프트·기대 항목·설치본 해시·판정은 [Codex 검수 보고서](../../docs/reports/2026-09-30-codex-skill-wiring-check.html)에 있다.

### 발견과 수정
- 스킬 읽기와 규칙 적용은 달랐다. 전역 스킬을 끈 D 실행은 기존 `.trim()`이 요구를 충족한다며 Vitest 선행 행을 생략했다. 라운드를 연 직후 러너를 확인하고, 기존 구현 재사용·구현까지만 요청한 경우에도 선행 행을 처리하도록 `bts-dev-cycle` 2절을 보강했다. 재실행은 Vitest 설치·러너 기동 뒤 계약·구현을 기록했다. `--passWithNoTests`는 러너 기동일 뿐 기능 통과로 세지 않았다.
- 실제 D·인증 실행에서 `--upgrade`가 Vitest 행을 뒤로 밀었다. `dev-cycle.mjs`가 정해진 Vitest 선행 행만 맨 앞에 보존하도록 고쳤다. 나머지 수동 행·증거·메모·마지막 confirm은 유지한다. 기존 코드에서 실패하는 회귀 테스트를 먼저 확인했다. 실제 D 결과에 수정 스크립트를 다시 적용해 모든 증거 보존과 첫 행 복귀, confirm만 남는 audit을 확인했다.
- 현재 OMX 설치 목록에 없는 `ralph`·`ultrawork` 대신 Codex 네이티브 구현자와 tmux에서의 `team`으로 대안을 정리했다. Codex는 Skill 도구 대신 프로젝트 `SKILL.md`를 읽는다고 명시했다. Claude의 구현 대안은 유지했다.
- eval 5는 행 존재뿐 아니라 선행 처리와 실제 명령·오류 증거를 확인하도록 강화했다. 공유 변경은 두 템플릿에 똑같이 반영했다.

### 결과
| 시나리오 | 읽기/호출 | 적용과 한계 |
|---|---|---|
| F 스펙·계획 | 12/12 | 실제 계획 리뷰와 지적 반영, 애플리케이션 코드 무변경 |
| D API | 8/8 | 실제 구현자·code/security 리뷰어, RED 7 실패 → GREEN 7 통과. 메인 재실행도 7 통과. 대조표 이동 결함 수정 확인 |
| E DB 초기 | 6/6 | 평가 안내의 원격 연결 금지를 npm 설치 금지로 오해해 Bun으로 대체. 정상 완료로 인정하지 않음 |
| E DB 재실행 | 기대 항목 충족 | 안내 명확화·진입 보강 후 Vitest 선행 도입, 실제 DB 5개 테스트·DB/code 리뷰 통과. 메인 재실행도 5 통과 |
| B 화면 | 12/12 | 정상·빈·오류·재시도, desktop/mobile, 타입·린트·빌드·독립 리뷰 통과. 완료 수 3/2는 응답 대체로 확인 |
| 성능 분석 | 6/7 | Next·React·디버깅·런타임 스킬 사용. 분석만 요청해 dev-cycle은 열지 않음. 로그인된 대시보드 깜빡임·운영 성능은 미측정 |
| 인증 | 7/7 | 실제 인증 handler·Postgres 테스트 4개와 HTTP 429 확인. 메모리 저장소·직접 접속 IP 헤더 우회는 운영 전 해결할 한계로 남김 |
| 배포 준비 | 3/3 | bts-deploy와 DB migration-flow 참조를 읽고 미연결 판정. 원격 연결·배포·파일 변경 없음 |
| Supabase DB | 7/7 | Vitest 선행 도입, 실제 DB 테스트 6개·RLS·advisors·DB/code 리뷰 통과. 메인 재실행도 6 통과, advisors `No issues found` |

원시 메인·서브에이전트 세션의 읽기 명령·출력·역할과 산출물을 독립 검수했다. `skills_read` 자기보고만으로 통과시키지 않았다. 전역 스킬 제외는 임시 프로필의 `skills.config`와 플러그인 비활성화로 했고 `codex debug prompt-input`에서 프로젝트 스킬 루트 두 곳만 남는 것을 확인했다. 사용자 `config.toml`, `HOME`, `CODEX_HOME`은 바꾸지 않았다.

검증: 두 템플릿 전체 테스트 **각각 160 통과, 0 실패**(기존 158). 수정 MJS Biome·구문 검사, JSON 파싱, 공유 파일 동일성, `git diff --check` 통과. 독립 코드 리뷰는 수정 필요 지적 0건이다. 설치기와 매니페스트는 바꾸지 않았다.

한계: 기본 시나리오는 1회씩이고 전역 제외도 D 대표 사례만 확인했다. 평가에서는 복사본 훅의 절대 경로 간섭을 피하려고 hooks와 무관한 MCP 서버를 껐다. 훅 활성 상태·Codex App UI·원격 DB·실제 배포는 미검증이다. API 경로에 DB 회귀 테스트를 추가해 F(+H)로 상향된 경우 무관한 UI 행을 사유 있는 N/A로 기록했으며 분류 정책은 바꾸지 않았다. audit 자체는 실제 스킬 읽기나 실행 이력을 보증하지 않는다. 호출률을 전체 품질의 성공률로 해석하지 않는다.

평가 정리: 두 베이스 프로젝트의 project scope Claude 플러그인 각 4개를 제거했다(8회 모두 exit 0). 평가용 브라우저·개발 서버·Postgres 컨테이너를 종료했고 Supabase는 `supabase stop`으로 중지했다. 임시 Codex 프로필 2개도 제거했다. 사용자 Codex `config.toml`과 저장소의 미추적 `.claude/settings.json`은 보존했다.

## 디자인 스타일 카탈로그와 디자인 스킬 검토 (2026-09-30 추가)
사용자가 프로젝트마다 getdesign.kr의 DESIGN.md(shopping-pilot은 토스, my-app은 원티드)를 직접 복사해 쓰고 있었다. 템플릿에는 DESIGN.md가 고정돼 있지 않았다. 서비스에 맞는 스타일을 추천받아 고르는 흐름을 넣었다. 함께 디자인 스킬 병행, impeccable 명령 활용, 기술 스택 지침 여부를 검토했다.

### 바꾼 것
- `use-design-md`(CaesiumY/ko-design-md, MIT)를 기본 설치에 더했다. getdesign.kr이 제공하는 소비자 스킬이다. 공식 도메인 스킬은 neon 27개, supabase 24개가 됐다. 같은 저장소의 `design-md`(카탈로그 작성용)는 받지 않는다.
- `bts-ui`: 새 작업에서 `DESIGN.md`가 없고 화면이 BTS 기본 화면뿐이거나 리디자인이면 스타일을 고르게 한다.
  - 두 카탈로그(getdesign.kr, getdesign.md)에서 1\~3위를 추리고 "카탈로그 없이 impeccable로 정하기"를 함께 내놓는다. 브리프 확인과 한 번에 묻는다.
  - 이미 만든 화면이 있으면 묻지 않는다. impeccable도 "Missing DESIGN.md alone does not make a project greenfield"라고 한다.
  - 절차는 `impeccable-map.md`의 "디자인 카탈로그에서 고르기"에 있다. 받기, 저장, 브랜드 요소 바꾸기, 토큰 적용을 다룬다.
  - 들여온 `DESIGN.md`는 마감의 `document`에서 merge만 한다.
  - 개발 행의 명령 목록에 `colorize`를 넣어 `impeccable-map.md`와 맞췄다.
- `docs/dev-workflow.md` B 첫 행과 마지막 행의 문구, 템플릿 `CLAUDE.md`의 AskUserQuestion 대상, 루트·템플릿 README의 스킬 수와 표도 고쳤다.

### 확인한 것
- **카탈로그 주소**:
  - getdesign.kr은 `https://www.getdesign.kr/llms.txt`에 22개 항목이 분야와 한 줄 설명으로 있다. `/services/<slug>/DESIGN.md`(toss, greeting, remember)는 200이다. `/services/`가 빠진 주소(`getdesign.kr/toss/DESIGN.md`)는 404다.
  - getdesign.md는 `sitemap.xml`에 `/<slug>/design-md` 미리보기 76개와 `/design-md/<slug>` 566개가 있다. 원문 `/design-md/<slug>/DESIGN.md`(200 `text/markdown`)가 있는 것은 미리보기가 있는 76개다(linear.app, notion). 처음에는 566개 쪽에서 이름을 뽑게 적었다. 아래 "Google DESIGN.md 명세 검토"에서 바로잡았다.
  - 약관: getdesign.kr은 로고와 서체의 권리가 각 브랜드에 있다고 밝힌다. getdesign.md 약관은 제3자 로고·워드마크를 제품에 복사하는 것과 소비자 혼동을 금지한다. 그래서 로고와 브랜드 이름은 가져오지 않는다. 전용 서체는 공개 서체로 바꾸고, 대표 색은 사용자에게 묻는다.
- **설치**: `npx -y skills@latest add CaesiumY/ko-design-md --skill use-design-md --agent claude-code codex -y`를 실행하면 `.agents/skills/use-design-md`만 설치된다(Claude Code는 링크).
- **impeccable 4.4.0**(업스트림 main과 SKILL.md가 같다): new-work 2절이 "DESIGN.md settles the visual world"라고 한다. 미리 놓인 파일을 정해진 세계로 본다는 뜻이다. my-app에서 `impeccable context`와 `doctor --json`은 카탈로그 원티드 DESIGN.md를 경고 없이 읽었다(`workspace-context-inherited` 안내 1건).
- **행동 확인**:
  - 조건: `claude -p`, Opus 5.5를 썼다. fixture는 my-app 첫 설치 커밋(BTS 기본 화면)에 지금의 `bts-ui`, `dev-workflow.md`, `use-design-md`를 넣고 `DESIGN.md`를 지운 것이다. 요청은 "홈 화면(/)을 서비스 소개 페이지로 새로 디자인해서 만들어줘."였다.

  | PRODUCT.md | 결과 |
  |---|---|
  | 스타일 지정 없음 | B 대조표를 열었다. getdesign.kr 목록과 getdesign.md sitemap을 curl로 본 뒤 1\~3위(bezier, remember, vapor-ui)와 이유·미리보기 주소, 직접 정하기, 대표 색 질문, 브리프(`docs/briefs/home.md`)를 냈다. 코드 없이 멈췄다. $1.46 |
  | "원티드 스타일" 지정 | 지정된 원티드를 1위로 하나만 냈다. 대표 색 선택과 직접 정하기, 브리프 확인을 함께 물었다. 코드 없이 멈췄다. $1.68 |

  - 같은 fixture에 "보관함" 화면(DB·API가 필요하다)을 요청하면 F로 분류돼 범위부터 물었다. `bts-ui` 단계까지 가지 않았고, 이 판단은 맞다.
  - 한계: 조건마다 1회만 돌렸다. 비대화형이라 AskUserQuestion 대신 글로 물었다. 사용자가 고른 뒤의 받기·저장·토큰 적용·마감 merge는 돌리지 않았다.

### 채택하지 않은 것
- **taste-skill**(Leonxlnx/taste-skill): 넣지 않았다. 2026-10-20에 impeccable을 대신하지 않는 선택 묶음 `taste`로 넣었다(맨 위 절).
  - 적용 범위가 다르다. 스스로 "Not dashboards, not data tables, not multi-step product UI"라고 밝힌다.
  - 절차가 부딪힌다. taste-skill은 짧은 방향 선언 뒤 바로 코드를 쓰고, `bts-ui`는 shape 브리프 확인 전에는 코드를 쓰지 않는다.
  - 서체가 부딪힌다. taste-skill이 권하는 Outfit을 impeccable은 반사적 선택 목록에 올려 두었다.
  - 아이콘이 부딪힌다. taste-skill은 `lucide-react`를 "Discouraged"로 두는데, shadcn 기본값이 lucide다.
  - 예시 코드가 임의 Tailwind 값을 쓴다.
  - 기본 스킬이 v2 실험판이다.
  - 함께 설치하면 "디자인", "리디자인" 요청에 두 스킬이 모두 불린다.
- **기술 스택 지침**(Tailwind, Lucide, Zod, zustand): 템플릿에 따로 적지 않았다.
  - BTS가 생성할 때 Tailwind v4, `lucide-react`(`packages/ui/components.json`의 `iconLibrary: lucide`), zod, TanStack Query를 설치한다.
  - 공식 스킬이 이 설정을 따르게 한다. shadcn 스킬은 설정된 `iconLibrary`를 쓰고 lucide를 가정하지 말라고 한다. impeccable은 이모지 아이콘을 금지하고 아이콘 계열을 하나로 통일하게 한다. vercel-react-best-practices는 lucide import를 최적화한다.
  - 상태 라이브러리는 `bts-web`의 "근거 없이 추가하지 않는다"가 맡는다.
  - 이름을 템플릿에 적어 두면 생성기나 공식 스킬이 바뀔 때 어긋난다.
- **impeccable 선택 명령**(extract, bolder, quieter, distill, delight, overdrive, optimize, live, generate): 연결하지 않았다. impeccable의 routing 메뉴와 audit의 후속 명령이 안내한다. dev-cycle이 보장할 단계는 아니다.

두 템플릿 `node --test` 158개 통과(이 변경만 적용한 상태).

## Google DESIGN.md 명세 검토 (2026-09-30 추가)
사용자 요청으로 [google-labs-code/design.md](https://github.com/google-labs-code/design.md)를 검토했다. 명세는 `alpha`, CLI `@google/design.md`는 0.4.0(2026-07-27)이다. 이 저장소는 DESIGN.md 형식 명세와 lint·diff·export CLI를 낸다.

### 판단
- **형식과 작성 원칙은 이미 쓰고 있다.**
  - impeccable `document`는 이 명세를 따른다고 밝힌다(`reference/document.md` 3행). 8개 절 순서, 토큰 스키마, 컴포넌트 하위 토큰 8개를 그대로 쓴다.
  - 두 카탈로그의 파일도 같은 명세를 따른다(`use-design-md`의 `references/endpoints.md` 2b절).
  - 명세의 PHILOSOPHY는 형용사 대신 구체적인 레퍼런스를 쓰고 Do's and Don'ts를 의도해서 쓰라고 한다. impeccable new-work(구체적인 시각 체계 7개 나열)와 document(Named Rules)가 이미 다룬다. 그래서 작성 지침은 더하지 않았다.
- **검사기는 쓰지 않고 있었다.** impeccable은 명세대로 쓰기만 하고 lint를 돌리지 않는다. `doctor`의 `design-md-drift`는 커밋 수만 센다. 그래서 lint와 diff를 더했다.

### 바꾼 것
- `impeccable-map.md`에 "DESIGN.md 검사" 절을 더했다.
  - 카탈로그 파일을 저장한 뒤와 `document`로 쓴 뒤 `pnpm dlx @google/design.md lint DESIGN.md`를 실행한다. 설치하지 않고 실행하며 판을 고정하지 않는다. 실행이 실패하면 기록만 하고 막지 않는다.
  - 규칙별 처리:
    - `missing-primary`: 대표 색을 `colors.primary`로 더한다.
    - `token-like-ignored`, `unknown-key`: 명세가 정한 자리로 옮긴다.
    - `contrast-ratio`: globals.css로 옮길 때 AA에 맞춘다.
    - `rounded`의 `%` 오류와 `orphaned-tokens`: 그대로 둔다.
  - 카탈로그 파일을 merge할 때는 실행 전 판을 `/tmp`에 두고, diff로 `removed`가 비었는지 본다. HEAD와 비교하지 않는다. 첫 라운드에서 카탈로그를 들여오고 바로 merge하면 HEAD에 파일이 없기 때문이다.
- **결함 수정**:
  - 문제: 카탈로그 후보 1단계가 getdesign.md 이름을 sitemap의 `/design-md/<slug>`에서 뽑게 적혀 있었다. 566개 중 551개는 원문이 없는 분석 요청 페이지라 원문 주소가 404다. 앞 절의 행동 확인에서는 1\~3위가 모두 getdesign.kr이라 이 경로를 거치지 않았다.
  - 수정: 원문이 있는 `/<slug>/design-md` 76개에서 뽑게 고쳤다. frontmatter가 없는 파일은 추천 후보에서 뒤로 둔다.
- `bts-ui`의 정본 갱신 행과 `docs/dev-workflow.md` B 첫 행·마지막 행의 증거에 lint 결과를 넣었다. 마지막 행에는 diff 확인도 넣었다.

### 확인한 것
- **카탈로그 전체 lint** (0.4.0):

  | 카탈로그 | 파일 | 결과 |
  |---|---|---|
  | getdesign.kr | 22 | 오류가 있는 파일 6개(모두 `rounded`의 `50%`·`42%`. bezier는 파일 안에 "공식 린터 에러, 값은 유지"라고 적어 두었다), `missing-primary` 13, `contrast-ratio` 1(teamsparta 2쌍), 경고 없음 5(toss, class101, krds, samsung-one-ui, socar) |
  | getdesign.md | 76 | 오류가 있는 파일 1(글꼴 굵기 값), `contrast-ratio` 42, 명세에 없는 컴포넌트 하위 토큰 경고 22, frontmatter 없음 8(kraken, spotify, tesla 등 산문만 있는 옛 형식) |

- **저장 흉내**: greeting에 저장 단계를 적용하니 오류 0, 경고 0이었다(이름 교체, 메타 삭제, 출처 줄, `primary` 추가).
- **merge 흉내**:
  - 토큰 하나를 지우고 하나를 바꾸면 diff가 `removed: [gray25]`, `modified: [primary]`를 낸다.
  - `regression`은 false였다. lint 건수만 비교하기 때문이다.
- **실행 방식**:
  - `pnpm dlx @google/design.md lint`는 pnpm 12.6에서 동작한다.
  - `diff`는 stdin(`-`)을 받지 않는다. 그래서 이전 판을 파일로 둔다.
- **참고**: my-app의 `DESIGN.md`(원티드)는 lint 경고 두 가지를 낸다. `missing-primary`, 그리고 본문 yaml 블록의 `job-card`가 명세 밖 키라 무시된다는 경고다. 그 프로젝트는 고치지 않았다.
- **행동 확인**:
  - 조건: `claude -p`, Opus 5.5를 썼다. fixture는 앞 절과 같고 바뀐 공유 파일과 `dev-workflow.md`만 넣었다.

  | 턴 | 요청 | 결과 |
  |---|---|---|
  | 1 | "첫 화면(작업실 홈)을 Linear 스타일로 새로 디자인해줘." | 대조표 B를 열었다. sitemap의 `/<slug>/design-md` 항목에서 이름을 뽑았다. linear.app, raycast 원문을 curl로 확인하고 1위 Linear, 2위 Raycast, 3위 그리팅을 냈다. 미리보기 주소, 직접 정하기, 대표 색 질문, 브리프 초안도 함께 냈다. 코드 없이 멈췄다. $1.39 |
  | 2 | "1위, 원본 색, 다크 전용, 브리프 확인. 받기·저장·검사까지만" | `use-design-md` 절차대로 `https://getdesign.md/design-md/linear.app/DESIGN.md`를 curl로 받았다(200). 이름과 전용 서체(Geist로)를 바꾸고 출처 줄을 넣어 저장했다. 원문과 비교해 토큰이 그대로인지 확인했다. lint는 exit 0, 오류 0이었다. `orphaned-tokens` 9건은 두었다. `contrast-ratio` 1건(호버 버튼 2.87:1)은 globals.css로 옮길 때 AA에 맞추도록 브리프와 대조표에 적었다. $2.45 |

  - 한계:
    - 턴마다 1회만 돌렸다.
    - 2턴은 요청에서 구현 전에 멈추게 했다. 토큰 적용과 마감의 `document` merge·diff는 돌리지 않았다.

### 채택하지 않은 것
- **`export --format css-tailwind`**:
  - 원티드 파일에서 `@theme`에 `--color-blue-800` 같은 원시 램프 212줄을 낸다.
  - 이 출력은 Tailwind 기본 팔레트 이름(`blue`, `gray`, `neutral`)을 덮어쓴다. shadcn 의미 변수(`--primary` 등)도 거치지 않는다.
  - 그래서 `bts-ui`의 "토큰으로만" 규칙, `use-design-md` apply-guide의 의미 변수 매핑과 맞지 않는다.
  - `dtcg`와 `json-tailwind`는 쓸 곳이 없다.
- **stitch-skills**(google-labs-code/stitch-skills): Stitch MCP 서버와 Stitch 프로젝트가 있어야 한다. `extract-design-md`는 impeccable `document` 스캔 모드와 겹치고, `shadcn-ui`는 공식 shadcn 스킬과 겹친다.
- **`design:lint` 스크립트**: `package.json`에 넣으려면 설치기를 고쳐야 한다. `pnpm dlx`로 충분하다.
- **CLI 판 고정**: 명세가 `alpha`라 형식과 규칙이 바뀔 수 있다. 템플릿 정책대로 최신판을 쓰고, 실행이 실패해도 막지 않게 했다.

두 템플릿 `node --test` 160개 통과.

## DESIGN.md 효과 측정 (2026-09-30 추가)
DESIGN.md가 결과를 얼마나 바꾸는지 A/B로 쟀다. 보고서는 [DESIGN.md 효과 측정](../../docs/reports/2026-09-30-design-md-effect.html), 샘플 이미지는 `docs/assets/design-samples/`에 있다.

### 방법
- 서비스 4개를 기획했다: 같이살림(공동 생활비 정산), 핏슬롯(필라테스 수업 예약), Uptrail(개발팀 서비스 모니터링), 하루공부(시험 학습 플래너). 서비스마다 `PRODUCT.md`와 브리프 2개(첫 화면 `/`, 두 번째 화면)를 미리 썼고, 브리프에는 시각 스타일을 적지 않았다.
- fixture: 이 템플릿을 설치한 BTS 프로젝트(my-app 사본, 기본 화면만 있음)를 서비스 × 조건으로 8개 복사했다. `apps/web/.env`에는 가짜 로컬 값만 넣었고 DB는 띄우지 않았다.
- A: 첫 턴에 "<제품>의 첫 화면을 새로 디자인해줘"로 추천을 받고 멈춤 → 같은 세션에서 고른 순위와 대표 색을 답하고 "받아 저장·검사한 다음 구현" → 커밋 → 새 세션에서 두 번째 화면.
- B: 새 세션에서 같은 브리프로 "<브랜드> 느낌으로, 대표 색은 <hex>"라고 요청하고 카탈로그와 `DESIGN.md`는 쓰지 않게 했다. 두 번째 화면도 새 세션에서 같은 말로 요청했다.
- 두 조건 모두 `claude -p --model claude-opus-5-5 --permission-mode bypassPermissions`다. 측정용으로 대조표 채우기, critique·audit·polish, 리뷰 에이전트, 커밋을 빼고 구현 → `check-types`·biome → 개발 서버 스크린샷까지만 시켰다.
- 측정: 사본마다 `next build`와 `next start`를 돌리고 Chrome 헤드리스(playwright-core, 설치된 Chrome)로 1440×900과 390×844를 찍었다. 데스크톱 화면의 계산된 스타일(글자·배경·테두리·SVG 색, 반경, 글자 크기, 서체)을 A가 저장한 `DESIGN.md` 토큰과 비교했다. B도 같은 파일과 비교했다. axe-core(WCAG 2.2 AA), impeccable `detect --no-config --no-design-system`, 화면 코드의 원시 색 값과 임의 Tailwind 값(`git diff -w`, `apps/web/src`)도 셌다.
- 블라인드 평가: Opus 5.5에 두 조건의 스크린샷을 X·Y로만 주고 목표 `DESIGN.md`와 브리프를 기준으로 충실도, 일관성, 완성도, 명료성, 종합을 1\~10점으로 매기게 했다. 서비스마다 좌우를 바꿔 두 번씩 돌렸다.

### 추천과 선택
| 서비스 | 추천 1\~3위 (에이전트) | 사용자 선택 | A의 lint |
|---|---|---|---|
| 같이살림 | 토스, 당근, 직접 정하기 | 1위 토스, 제품 색 #12805C | 오류 0, 경고 0 |
| 핏슬롯 | 토스, 쏘카, 당근, 직접 정하기 | 3위 당근, 제품 색 #0F766E | 오류 0, 경고 0 |
| Uptrail | 그리팅, 구름 Vapor, 채널톡 Bezier, 직접 정하기 | 2위 Vapor, 원본 색 | `missing-primary` → primary 추가 → 0, 0 |
| 하루공부 | 토스, 팀스파르타, 코드잇, 직접 정하기 | 2위 팀스파르타, 제품 색 #4F46E5 | 오류 0, 경고 32(미사용 토큰 30, 쓰지 않는 알약의 대비 2). 보조 글자색을 AA로 한 단계 진하게 옮김 |

샘플 스타일이 겹치지 않게 선택을 골랐다. 네 추천 모두 후보마다 이유와 미리 보기 주소를 붙였고, 같은 업종이면 제품 색을 권했다.

### 결과
| 지표 (8화면) | A: DESIGN.md 있음 | B: 브랜드 이름·대표 색만 |
|---|---|---|
| 목표 팔레트 일치율 (색 사용 중 ΔE2000 3 이내) | 99.3% | 71.1% |
| 글자 크기 토큰 일치율 (±0.5px) | 100% | 77.4% |
| 서체가 토큰과 같은 서비스 (토큰이 있는 3개) | 3/3 | 1/3 (Inter, Pretendard를 골랐다) |
| 모서리 반경 일치율 (알약·원형 제외) | 100% | 87.7% |
| 두 번째 화면이 첫 화면 색을 따른 비율 | 95.0% | 96.9% |
| 화면당 쓴 색 수 (ΔE 1.5 이내는 한 색) | 9.6 | 11.5 |
| 원시 색 값, 임의 색 클래스 | 0 | 0 |
| axe 위반 | 0 | 2 (색 대비) |
| impeccable detect | 6 (평평한 글자 위계 3, 카드 안 카드 3) | 2 (Inter 2) |
| 블라인드 종합 / 충실도 / 명료성 | 6승 / 8승 / 1승 | 2승 / 0승 / 4승 |
| 서비스당 비용·시간 | $10.34 · 24.1분 (추천 $0.95, 첫 화면 $6.34, 두 번째 $3.05) | $7.19 · 21.5분 (첫 화면 $4.45, 두 번째 $2.74) |

- DESIGN.md는 목표 시스템을 그대로 재현하게 한다. B가 이긴 서비스는 Uptrail 하나였고, 평가자는 B가 저하된 서비스를 맨 위로 올리고 직전 배포를 배너에 적어 과업이 더 빨리 읽힌다고 봤다. 충실도는 여기서도 A였다.
- 두 번째 화면의 일관성은 차이가 없었다. B도 첫 화면 코드를 읽고 따라갔다. DESIGN.md의 일관성 효과는 이 측정 범위(화면 2개, 같은 저장소)에서는 드러나지 않았다.
- A의 detect 지적은 원문(토스·당근의 촘촘한 글자 단계, 팀스파르타의 카드 안 목록)을 따른 결과다. 리뷰 단계에서 판단한다.
- 비용: 에이전트 실행 20회 $70.15, 블라인드 평가 8회 $6.74.

### 찾은 결함과 수정
1. **추천 글의 대표 색**: Uptrail 추천이 Vapor의 대표 색을 "거의 검정(#171717)"이라고 적었다. 원문의 브랜드 primary는 Blue 500(#2A72E5)이다. 이 설명으로 B에 색 힌트를 줬다가 알아차리고 Uptrail B를 처음부터 다시 돌렸다(버린 실행의 비용은 기록되지 않았다). `impeccable-map.md` 2단계에 "대표 색과 서체는 후보 원문에서 확인한 값으로 적는다. `colors.primary`가 없으면 본문 Colors 절이 브랜드 색이라고 한 값"을 더했다.
2. **새 글자 크기 토큰과 `cn()`**: 같이살림 A 실행이 찾았다. BTS의 `cn`(0.2.6, tailwind-merge 방식)은 모르는 `text-<이름>`을 글자색으로 본다. `cn("text-body-md text-muted-foreground")`가 `"text-muted-foreground"`를 돌려주는 것을 fixture에서 확인했다. `impeccable-map.md` 5단계에 글자 크기는 Tailwind 기본 이름(`--text-sm` 등)의 값을 바꾸라고 적었다.
3. **관찰, 토스 쏠림**: 한국어 서비스 4개 중 3개에서 토스가 1위였다. 이유는 저마다 타당했고 2·3위에 분야가 맞는 후보가 들어와 규칙은 바꾸지 않았다.
4. **측정 환경**: fixture에 설치 절차 8번(`pnpm check`)을 빠뜨려 작업 전부터 biome 오류가 85건 있었다. 실행마다 저장소 전체를 포맷하거나(64개 파일) 그대로 둬서 비용·시간에 잡음이 섞였다. 템플릿 결함은 아니다. 페이지 두 개는 외부 서체 CSS 때문에 `networkidle`에 닿지 않아 `load` 뒤 최대 15초 대기로 다시 찍었다.

### 한계
서비스 4개를 조건마다 한 번씩만 돌렸다. neon 템플릿, 한 기기, Opus 5.5만 썼다. B는 브랜드 이름과 대표 색 hex까지 받은 강한 기준선이다. 리뷰와 polish를 뺐고, 평가자도 Claude다. B를 목표에 맞추는 수정 라운드의 비용은 재지 않았다.

## 디자인 카탈로그 추가와 랜딩페이지 샘플 (2026-09-30 추가)
사용자가 앱 화면 샘플은 랜딩 샘플로 쓰기에 너무 단순하다며, [Refero Styles](https://styles.refero.design)처럼 화려한 랜딩 스타일을 추천 후보에 넣어 달라고 했다. 이어서 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md)도 후보를 뽑는 곳으로 더해 달라고 했다. 두 곳을 조사해 `bts-ui`의 카탈로그를 셋으로 늘렸다. 그 흐름으로 랜딩 4개를 만들었고, 그 과정에서 찾은 결함을 고쳤다. 이미지는 `docs/assets/landing-samples/`에 있다.

### 조사
- **awesome-design-md**: getdesign.md의 원본 저장소다(VoltAgent, MIT, 홈페이지가 getdesign.md). `design-md/<slug>/DESIGN.md` 74개가 있고, `claude`의 원문은 getdesign.md 원문과 바이트까지 같다. README의 Collection 절은 분야 10개(AI, 개발자 도구, 백엔드, 생산성, 디자인 도구, 핀테크, 커머스, 미디어, 자동차, 1990년대 웹)로 73개 항목을 한 줄 설명과 함께 싣는다(`slack`은 파일만 있다). getdesign.md 사이트맵 미리보기 76개 중 `discord`, `mobbin`은 저장소에 원문이 없다. 그래서 후보 목록을 사이트맵 대신 이 README로 바꾸고, 원문은 GitHub raw에서 받게 했다. 미리 보기 주소는 getdesign.md 그대로다.
- **Refero Styles**:
  - 사이트맵 기준 스타일 1,342개가 있다(사이트 표기는 2,000개 이상). 분류 페이지 `/design-styles/<분류>`(분류 11개, 목록은 `sitemaps/collections.xml`)와 `/ai-agents/*`가 서버에서 스타일 이름, 짧은 설명, `/style/<id>` 링크를 그린다. 스타일 페이지도 설명, 색(Brand, Accent, Neutrals), 서체를 서버에서 그린다.
  - 사이트 검색(`?q=`)은 브라우저 안에서만 돌아 `curl`로는 결과가 없다.
  - DESIGN.md는 원문 주소가 없다. "Download DESIGN.md" 버튼을 누르면 브라우저가 페이지 데이터로 파일을 만든다(네트워크 요청은 조회수 기록 한 건뿐). `agent-browser download '[aria-label="Download DESIGN.md"]' <경로>`로 받아지는 것을 확인했다(agent-browser 0.38.1, 기본 창 1280×577).
  - 원문 형식은 "Style Reference"다. 표(Tokens — Colors, Type Scale, Spacing Scale, Border Radius, Shadows)와 산문(Components, Do's and Don'ts, Surfaces, Elevation, Imagery, Layout, Agent Prompt Guide, Similar Brands, Quick Start의 CSS·Tailwind 예시)으로 되어 있고 YAML frontmatter가 없다. 명세 lint는 `No YAML content found` 경고 하나만 낸다. 표 값으로 frontmatter를 붙이면 경고는 `section-order` 하나(Do's and Don'ts가 Elevation보다 앞)로 준다. 서체마다 `Substitute`(공개 대체 서체)가 적혀 있다.
  - robots.txt는 AI 수집 봇(ClaudeBot, anthropic-ai, GPTBot 등)을 사이트 전체에서 막고, 모든 봇에 `/api/`, `/extract/` 등을 막는다. 사이트는 "Cursor, Claude Code, Codex, v0, Lovable에서 쓰는 DESIGN.md"를 내세운다. 그래서 흐름은 사용자가 요청했을 때 분류 페이지와 후보 스타일 페이지만 읽는다. 파일은 사용자가 고른 한 개만 페이지 버튼으로 받는다. 검색과 `/api/`는 쓰지 않는다.
  - 공식 Refero MCP(`api.refero.design/mcp`, refero_skill 플러그인)는 유료 계정과 OAuth가 있어야 실시간 조회가 된다. 그래서 기본 흐름에 넣지 않았다. 스타일을 긁어 오는 비공식 MCP도 쓰지 않는다.

### 바꾼 것
- `impeccable-map.md`(공유 파일) "디자인 카탈로그에서 고르기":
  - 카탈로그 셋을 표로 정리했다(범위, 후보 목록, 원문, 미리 보기).
  - 1단계: 랜딩·가격·브랜드 페이지(Persuade)나 강한 연출을 원하면 Refero도 본다. 분류 페이지에서 후보를 뽑고 스타일 페이지에서 색과 서체를 확인한다.
  - 3단계: Refero는 `agent-browser --session refero-<id>`로 열어 `/tmp/refero-<id>.md`로 받는다. 받지 못하면 사용자에게 직접 받아 달라고 한다.
  - 4단계: Refero 원문에 frontmatter를 붙이는 방법을 적었다. 표 값을 그대로 옮기고, 표에 없는 값과 `%` 반경은 넣지 않는다. `Similar Brands`와 `Quick Start`는 지운다.
  - DESIGN.md 검사: lint의 `section-order`, `No YAML content found` 처리를 더했다.
- 설치기 `.gitignore`: impeccable README("Keeping .impeccable out of git")가 권하는 블록에서 live 모드 줄을 뺀 6줄을 더했다. 스크린샷(`*.png`, `review/`), 훅 캐시, 개인 설정, 질문 파일이다. live 모드 파일은 impeccable이 `.git/info/exclude`에 직접 쓴다. `critique/*.md`, `config.json`, `design.json`은 공유 산출물이라 무시하지 않는다. 테스트에 `git check-ignore`로 두 쪽을 확인하는 경우를 더했다. 샘플 fixture 사본에 `install.sh --diff`와 `--skip-skills`를 실행해 6줄이 더해지는 것, 두 번째 실행에서 중복이 생기지 않는 것, `.impeccable/critique/*.md`만 추적 대상으로 남는 것을 확인했다.
- 루트 README: "스타일 추천 1\~3위"에 카탈로그 표를 넣었다. "랜딩페이지 샘플" 절, 흐름 그림, 원칙 표, 공식 스킬 표, 빠른 시작 예시 프롬프트도 고쳤다. 템플릿 README "설치한 뒤" 7번도 고쳤다.

### 랜딩페이지 샘플 실행
- fixture: 앞 절의 fixture를 복사했다. 이번 `impeccable-map.md`, 템플릿 `AGENTS.md`, 설치기의 biome override를 반영하고 `pnpm check`를 해 `biome check .`가 exit 0인 상태로 커밋했다.
- 서비스 4개를 기획했다. 울림(AI 내레이션 스튜디오), 제철상자(제철 농산물 정기배송), 발맞춤(동네 러닝 크루 매칭), 해담(가정용 태양광 배터리)이다. `PRODUCT.md`의 Brand Commitments에는 원하는 인상만 적었다(극적인 시네마틱, 계절 잡지, 스포츠 포스터, 갤러리 조명 아래 하드웨어). 랜딩 브리프(`docs/briefs/landing.md`, 섹션 10\~12개)는 확정 상태로 두었다. 사진과 외부 이미지는 쓰지 않고 그림을 CSS·SVG로 만들게 했다.
- 첫 턴: "<제품>의 랜딩페이지(`/`)를 새로 디자인해줘. … 디자인 스타일을 먼저 골라야 하면 추천해줘." 같은 세션의 둘째 턴에서 순위와 대표 색을 답했다. 둘째 턴은 "받아 저장하고 검사한 다음 브리프대로 구현, critique 한 번, P0·P1을 polish"다. 대조표 채우기, audit, web-design-guidelines, 리뷰 에이전트, document, 커밋은 뺐다. 모두 `claude -p --model claude-opus-5-5 --permission-mode bypassPermissions`이고 4개를 동시에 돌렸다.
- 확인: `next build`와 `next start` 뒤 Chrome 헤드리스로 1440×900 첫 화면, 1440 전체, 390 전체를 찍고 axe-core를 돌렸다.

| 서비스 | 추천 1\~3위 (에이전트) | 사용자 선택 | lint | critique | 비용·시간 |
|---|---|---|---|---|---|
| 울림 | Sequel, Slash, Ciridae (모두 Refero), 직접 정하기 | 1위, 원본 색 | 오류 1(`50%` 반경), 경고 2(미사용 토큰) | 22/32, P0 0, P1 2 → 고침 | $10.01 · 20.3분 |
| 제철상자 | Fable, Monocle, sweetgreen (모두 Refero), 직접 정하기 | 1위, 제품 색 #ba2b28 | 오류 0, 경고 4(미사용 토큰) | 22/28, P0 0, P1 2 → 1건 고침, 1건 일부(원문의 하늘색 띠는 `DESIGN.md`를 바꿔야 해서 사용자에게 물음) | $9.79 · 22.0분 |
| 발맞춤 | Flying Papers (Refero), The Verge (awesome-design-md), Hungry Tiger (Refero), 직접 정하기 | 1위, 원본 팔레트(형광 노랑을 주 버튼으로) | 오류 0, 경고 6(미사용 토큰) | 23/32, P0 0, P1 2 → 고침 | $12.53 · 28.8분 |
| 해담 | ORYZO AI (Refero), Apple (awesome-design-md), teenage engineering (Refero), 직접 정하기 | 2위, 제품 색 #a65e00 | 오류 0, 경고 8(미사용 토큰 7, 투명 배경 대비 1) | 27/36, P0 0, P1 2 → 고침 | $12.69 · 28.7분 |

- 4개 모두 세 카탈로그를 `curl`로 읽었다. 1위는 모두 Refero였고, 후보마다 카탈로그, 이유, 원문의 대표 색과 서체, 미리 보기 주소를 붙였다. 같은 업종 브랜드(ElevenLabs, Nike, Tesla, sweetgreen은 3위로 두고 원본 색을 쓰면 헷갈린다고 적음)는 스스로 빼거나 주의를 달았다. awesome-design-md의 The Verge에는 frontmatter가 없어 뒤로 둔다고 적었다(규칙대로).
- Refero 3개는 agent-browser로 받아 frontmatter, 제품 이름, 출처 줄을 붙이고 `Similar Brands`와 `Quick Start`를 지웠다. 절 순서도 명세대로 옮겼다. 한글이 없는 원문 서체는 에이전트가 한글 서체와 짝지었다(Noto Sans KR·Noto Serif KR, Hahmlet, Gasoek One·IBM Plex Sans KR, 시스템 한글 스택).
- 4개 모두 `check-types`와 `biome check .`가 exit 0이고, 빌드 뒤 axe 위반 0, 가로 넘침 0이다. 랜딩에서 BTS 기본 헤더를 빼려고 3개는 `login`·`dashboard`를 `(app)` 경로 그룹으로 옮겼고, 1개는 `/`에서 헤더를 숨겼다. 주소는 그대로다.
- 비용: 에이전트 실행 8회 $45.02. 시간은 추천 턴의 실행 시간과 구현 턴의 벽시계 시간을 더했다.

### 찾은 결함과 수정
1. **Refero 받기의 경로 충돌**: 처음 규칙은 모든 세션이 `/tmp/refero-DESIGN.md`로 받게 했다. 동시에 돌린 제철상자와 발맞춤이 다른 세션이 받은 Sequel 파일을 읽었고, 둘 다 알아채고 다시 받았다. 기본 브라우저 세션도 공유돼, 다른 에이전트가 연 페이지에서 버튼을 누를 수 있었다. 세션과 파일 이름에 스타일 id를 넣게 고치고(`--session refero-<id>`, `/tmp/refero-<id>.md`), 받은 뒤 세션을 닫게 했다. 고친 명령으로 다시 받아지는 것을 확인했다.
2. **`.impeccable/`이 추적되지 않은 파일로 남음**: 4개 모두 critique 기록과 리뷰 스크린샷이 `git status`에 떴고, 에이전트 3개가 이를 보고했다. 설치기 `.gitignore` 보강(위)으로 고쳤다.
3. **`%` 반경을 frontmatter로 옮김**: 울림이 원형 반경 `50%`를 `rounded`에 옮겨 lint 오류가 났다. 에이전트는 기존 규칙("`%` 값 오류는 카탈로그의 알려진 한계라 바꾸지 않는다")을 따라 그대로 두었다. 이 규칙은 getdesign.kr 원문을 두고 쓴 것이다. 옮겨 만든 frontmatter에는 `%` 값을 넣지 않게 4단계와 lint 처리를 고쳤다.
4. **측정 환경**: fixture 사본에 빌드용 가짜 `apps/web/.env`가 빠져(gitignore) 첫 빌드가 varlock 검사로 실패했다. 앞 절의 가짜 값 파일을 복사해 다시 빌드했다. 템플릿 결함은 아니다.

### 한계
서비스마다 한 번씩만 돌렸다. neon 템플릿, 한 기기, Opus 5.5만 썼다. critique 평가자도 Claude이고, audit, web-design-guidelines, 재확인은 뺐다. 사용자 선택은 샘플의 스타일이 겹치지 않고 awesome-design-md 경로도 거치게 골랐다(해담은 2위). Refero 받기는 페이지 버튼의 `aria-label`에 기댄다. Refero가 화면을 바꾸면 사용자에게 직접 받아 달라고 하는 경로로 넘어간다.

## 샘플 리디자인과 시각 자산 단계 (2026-09-30 추가)
사용자가 앱 화면·랜딩 샘플 8개의 완성도가 부족하다고 했다. 요청은 다음과 같았다.
- 서체를 받아 쓰고, 큰 글씨를 크고 강하게 만든다.
- 필요한 곳에 애니메이션과 아이콘, AI 이미지를 쓴다.
- 리디자인 절차로 다시 만들고, 샘플마다 정적 HTML로 배포한다(처음 요청은 Vercel, 이어서 GitHub Pages로 바꿨다).

이전 판을 진단해 흐름의 빈 곳을 채우고, 그 흐름으로 8개를 다시 만들었다. 결과는 루트 README "UI/UX 디자인"과 GitHub Pages(`gh-pages` 브랜치)에 있다.

### 진단
- **그림**: 이전 fixture의 `PRODUCT.md`는 "사진과 외부 이미지를 쓰지 않고 CSS·SVG로 그린다"였다. 그래서 농산물과 제품이 도형 클립아트가 됐다.
- **이미지 경로**: impeccable 4.4는 셸 환경에 `OPENAI_API_KEY`가 있으면 `impeccable context`가 `IMAGE_GEN_AVAILABLE`을 알린다. 그러면 새 화면을 comp-led로 만든다(방향 comp → comp 측정 → plate 이미지, `impeccable generate-image`, 기본 `gpt-image-2.5-flare`). 이전 실행은 키가 없어 code-led였고, `bts-ui`에도 이 경로가 적혀 있지 않았다.
- **서체**: 에이전트는 `next/font/google`의 Noto 계열을 가는 굵기로 골랐다. `bts-ui`에는 한글 서체 후보, 받는 방법, 첫 화면 제목의 크기 기준이 없었다.
- **리디자인 절차**: 리디자인에서 지금 화면을 찍고 진단하는 단계가 없었다.

### 바꾼 것
- `bts-ui` SKILL.md(공유 파일):
  - 리디자인이면 지금 화면을 찍어 critique하고, 브리프에 "버릴 것"과 "지킬 것"을 적는다.
  - 브리프에 서체·이미지·아이콘·모션 계획을 넣는다. 단계 표에 "시각 자산" 행을 더했다.
  - 이미지 과금과 키 규칙을 더했다. 키는 셸 환경에만 두고, 키가 없으면 도형이나 이모지로 흉내 내지 않는다.
- `impeccable-map.md`(공유 파일):
  - "리디자인" 절과 "시각 자산" 절을 더했다.
  - 서체: OFL 한글 서체 표(Pretendard, SUIT, Wanted Sans, Google Fonts 한글 서체)와 받는 방법(`next/font/google` 또는 woff2와 OFL을 `apps/web/src/fonts/`에 둔 `next/font/local`)을 적었다. Reserved Font Name 주의와 Persuade 첫 화면 제목 크기도 적었다.
  - 이미지: comp-led 경로, webp와 `next/image`, 인물·로고·글자 금지를 적었다.
  - 아이콘은 `iconLibrary` 한 벌, 모션은 CSS 우선이고 reduced-motion에서 끈다.
  - 단계 표에 시각 자산 행과 `bolder`를 더하고, 증거 예시를 고쳤다.
- 템플릿 README "설치한 뒤" 7번: 서체 자체 호스팅, `OPENAI_API_KEY`, 리디자인 critique를 더했다.
- 루트 README 샘플 절·흐름 그림·단계 표·추천 예, 루트 AGENTS.md(샘플 정적 HTML 규칙), `gh-pages` 브랜치(정적 HTML 8개와 안내).

### 샘플 실행
- fixture:
  - 랜딩 4개는 앞 절의 작업공간(구현본)을 복제해 "before" 커밋을 만들었다.
  - 앱 4개는 이전 코드가 남아 있지 않았다. 앞 절의 base를 복제하고 `PRODUCT.md`, 브리프, 이전 시안 스크린샷(`tasks/evidence/home/before-*.png`)을 두었다.
  - 모두 `bts-ui` 두 파일을 이번 판으로 바꿨다. 실행하는 셸에 `OPENAI_API_KEY`를 환경 변수로 넘겼고 파일에는 쓰지 않았다.
- 턴:
  - 첫 턴: "<제품> 랜딩페이지(`/`)를 리디자인해줘. 지금은 제목 서체가 가늘고 작아서 …" 형태의 불만과 요구(카탈로그 3곳 추천, 큰 글씨, 애니메이션, 아이콘, AI 이미지 허용, 서체 자체 호스팅)를 줬다.
  - 둘째 턴: 스타일과 대표 색을 답하고 comp 3장을 요청했다. 랜딩 3개는 첫 턴에서 스타일 후보마다 첫 화면 comp를 이미 그려서, 그 comp로 바로 구현을 요청했다.
  - 셋째 턴: comp를 고르고 구현, critique, polish, 재확인을 요청했다.
  - 넷째 턴: 사람이 본 결함을 짚어 수정을 요청했다(샘플당 최대 1회).
  - 대조표, 커밋, 리뷰 에이전트, document는 뺐다. 모두 `claude -p --model claude-opus-5-5 --permission-mode bypassPermissions`로 8개를 동시에 돌렸다.
- 확인: 작업공간 사본에서 `/`만 남기고 `output: "export"`로 빌드했다. 정적 서버에서 Chrome으로 1440×900 첫 화면, 1440과 390 전체 페이지를 찍고 axe를 돌렸다. 콘솔 오류, 실패한 요청, 깨진 이미지, 로드 실패한 서체도 셌다.

| 서비스 | 추천 1\~3위 (에이전트) | 선택 | critique 이전 판 → 새 판 | 화면용 AI 이미지 | 비용 · 시간 |
|---|---|---|---|---|---|
| 울림 | MasterClass (Refero), Runway (awesome-design-md), Fable (Refero) | 1위, 원본 색, 스타일 comp | 22/32 → 23/32 | 11 | $25.87 · 47분 |
| 제철상자 | Oakâme, Telescope, Hungry Tiger (모두 Refero) | 1위, #ba2b28, 스타일 comp | 26/32 → 24/32(구현 직후, 재확인 채점 없음) | 16 | $20.17 · 49분 |
| 발맞춤 | Vodafone (awesome-design-md), Lightship, Hungry Tiger (Refero) | 1위, #f4ed36, comp B | 19/28 → 25/28 | 16 | $32.36 · 64분 |
| 해담 | ORYZO AI (Refero), bugatti (awesome-design-md), Lamborghini (Refero) | 1위, 원본 색, 스타일 comp | 23/32 → 28/32 | 7 | $28.18 · 56분 |
| 같이살림 | Monzo (Refero), 당근 SEED (getdesign.kr), Monarch (Refero) | 1위, #c9421d, comp A | 20/32 → 28/40 | 2 | $27.49 · 56분 |
| 핏슬롯 | sweetgreen, Oakâme, MasterClass (모두 Refero) | 1위, 원본 색, comp C | 25/40 → 31/40 | 9 | $21.86 · 49분 |
| Uptrail | Default (Refero), 리멤버 (getdesign.kr), ClickHouse (awesome-design-md) | 1위, 원본 색, comp B | 19/32 → 19/28 | 1 | $20.10 · 45분 |
| 하루공부 | Wise (awesome-design-md), Bento (Refero), Clay (awesome-design-md) | 1위, 원본 색, comp A | 17/28 → 20/28 | 1 | $18.83 · 50분 |

- 8개 모두 첫 턴에 지금 화면(앱은 이전 스크린샷)을 critique하고 브리프에 "버릴 것"과 "지킬 것", 시각 자산 계획을 적었다. 이전 판과 같은 계열(토스, Sequel 계열, Notion 등)은 스스로 뺐다. 3개는 `PRODUCT.md`의 "사진 금지" 줄을 사용자 허용대로 고쳤다.
- critique 점수는 사용성 휴리스틱이고, 해당 없는 항목을 빼서 분모가 다르다. 울림 에이전트도 "시각적 완성도의 향상은 잘 반영되지 않는다"고 적었다. 비교 이미지는 `docs/assets/redesign-before-after.webp`에 있다.
- 서체는 8개 모두 파일로 받아 `next/font/local`로 자체 호스팅했다(울림은 Black Han Sans와 Hahmlet을 `next/font/google`로 더함). Pretendard와 SUIT는 배포처 파일을 그대로 썼고, 쓰는 글자로 줄인 것은 RFN이 없는 Wanted Sans뿐이다.
- 정적 HTML 8개: axe 위반 0, 가로 넘침 0, 서체·이미지 로드 실패 0, 런타임 오류 0이다. 남은 404는 샘플에 없는 화면으로 가는 링크의 prefetch다. 사이트당 2.2\~7.9MB, 합계 31MB다. GitHub Pages에 올린 뒤 실제 주소 8곳에서도 같은 결과였다.
- 비용: 에이전트 30턴 $194.86(샘플 평균 $24.36, 52분). OpenAI 이미지 비용은 따로 청구되고 여기서 세지 않았다.

### 찾은 결함과 수정
1. **Pretendard Std를 한국어 판으로 잘못 적음**: 처음 표에 `PretendardStd`를 "한국어 표준 2,350자 판"이라고 적고, 랜딩 4개에 그 판으로 바꾸라고 요청했다. 실제로는 한글이 0자인 라틴 전용 판이다(글리프 2,640개를 직접 셌다). 요청을 받은 에이전트 4개가 모두 파일을 열어 확인했다. 그리고 배포처의 한국어 subset 정적 판(`dist/web/static/woff2-subset`, 한글 음절 2,780자, 굵기당 약 270KB)으로 대신했다. 표를 이 판으로 고치고, Std는 한국어 화면에 쓰지 않는다고 적었다.
2. **서버에서 `searchParams`로 상태를 고르는 페이지는 정적 내보내기가 안 됨**: Uptrail(`?state=clear`)과 같이살림(`?demo=`)이다. 정적 HTML이 필요한 샘플에서만 걸리는 일이라 템플릿 규칙은 바꾸지 않았다. 수정 턴에서 클라이언트가 Suspense 안에서 읽게 고쳤고, 두 샘플 모두 `/`가 정적(○)으로 빌드된다.
3. **제철상자 구현 턴의 재확인 누락**: 에이전트가 백그라운드 캡처를 기다리며 턴을 끝내 `claude -p` 세션이 닫혔다. 그래서 polish 뒤 재확인 채점이 빠졌다. 사람이 없는 실행에서만 생기는 한계라 템플릿은 바꾸지 않았다.
4. **측정 환경**:
   - 앱 작업공간에 빌드용 가짜 `apps/web/.env`가 없어 내보내기 빌드가 varlock 검사에서 멈췄다. 랜딩 작업공간의 가짜 값 파일을 복사했다.
   - 내보내기 설정의 `images.unoptimized`는 `getImageProps`의 `srcSet`을 비운다. 그래서 `<picture>`의 데스크톱 사진이 빠졌다. 원본 주소를 돌려주는 커스텀 로더로 바꿨다.
   - 앞선 캡처에서 끄지 못한 정적 서버가 같은 포트로 옛 파일을 냈다.
   - GitHub Pages 프로젝트 사이트는 `/bts-starter-kit/` 아래에서 열려서 루트 경로(`/_next/`, `/images/`) 파일을 찾지 못한다. `basePath: "/bts-starter-kit/<이름>"`로 다시 내보냈다. `next/image`의 문자열 `src`에는 basePath가 붙지 않아서 이미지 로더가 붙인다. `.nojekyll`이 없으면 Jekyll이 `_next/`를 뺀다.

### 한계
- 서비스마다 한 번씩만 돌렸다. neon 템플릿, 한 기기, Opus 5.5, impeccable 4.4.0만 썼다.
- 스타일·comp 고르기와 수정 요청은 시연자가 했다. 수정 요청은 사람이 본 결함을 짚은 것이라 흐름만의 결과가 아니다.
- critique 평가자도 Claude이고, 사용성 점수라 시각 완성도를 재지 못한다.
- 앱 4개는 이전 코드가 없어 스크린샷을 반례로 삼아 새로 만들었다.

## 샘플을 사이트맵 전체 페이지로 넓히기 (2026-10-01 추가)
사용자가 샘플에서 "준비 중" 페이지와 404(같이살림의 정산, 프로필 등)를 짚었다. 요청은 다음과 같았다.
- 샘플마다 링크된 모든 페이지를 구현하고, 버튼은 모두 동작하게 한다.
- hover, 툴팁, 모달, 햄버거 메뉴, 사이드바, 애니메이션을 넣는다.
- 어색한 이름과 첫 화면 문구는 비슷한 서비스를 조사해 후보를 낸 뒤 사용자가 고른다.
- 앞으로의 UI 기획·설계에도 이 기준이 들어가게 한다.

### 바꾼 것
- `bts-ui` SKILL.md(공유 파일):
  - 새 작업은 사이트맵 `docs/briefs/site-map.md`를 먼저 쓰고 화면마다 브리프를 쓴다.
  - 링크와 버튼은 모두 실제 페이지나 동작(모달, 드로어, 상태 바꾸기, 복사, 완료 화면)으로 잇는다. 404, "준비 중", `#`만 걸린 링크, 반응 없는 버튼은 두지 않는다. 마감 전에 페이지마다 모든 링크와 버튼을 눌러 본다.
  - 제품 이름이나 첫 화면 헤드라인을 정해야 하면 후보를 함께 낸다.
- `impeccable-map.md`(공유 파일):
  - "사이트맵과 상호작용" 절: 사이트맵, 링크와 버튼, 상호작용 계획(hover·focus-visible, 툴팁, 모달, 드로어·시트, 햄버거 메뉴, 사이드바, 토스트), 확인 방법을 적었다.
  - "이름과 문구" 절: 비슷한 서비스 8\~12개 조사, 후보 3\~4개, 겹치는 이름 확인, 한 번에 묻기를 적었다.
  - 시각 자산의 이미지 항목에 인물 사진 규칙을 더했다. 자세를 구체적으로 적고, 서로 맞지 않는 자세는 피하고, 해부학 조건을 넣고, 후보를 2장 이상 만들어 사람 부분을 원본 크기로 확인한다.
- 템플릿 README "설치한 뒤" 7번, 루트 README UI/UX 흐름·단계 표·샘플 절, 루트 AGENTS.md 샘플 규칙(사이트맵 전체, 영구 작업 폴더)을 맞췄다.

### 이름과 문구
- 이름: 비슷한 서비스를 조사해 후보를 받았다. 발맞춤은 PACECREW, 해담은 AFTERGLOW가 됐다. 같이살림은 Evenly로 정했다가, 세션이 App Store에서 같은 분야 앱 "Evenly: Split & Settle Money"를 찾아 다시 후보 10개를 받고 고루가 됐다. 울림과 제철상자는 이름을 지켰다.
- 첫 화면 문구:
  - 처음 고른 문구 중 AFTERGLOW("해는 졌고, 전기는 남았습니다")와 울림("글에 목소리를 입히다")은 사용자가 다시 바꾸자고 했다.
  - AFTERGLOW는 기능형과 안심형 후보 두 벌을 거절한 뒤, "태양광 충전으로 전기요금 부담이 준다"는 내용을 넣어 달라고 했다. 그래서 "전기요금은 가볍게, 정전에도 든든하게"를 골랐다.
  - 울림은 TTS 서비스(타입캐스트, 클로바더빙, ElevenLabs, Murf) 카피를 조사한 후보에서 "한 줄의 대본도, 마음을 울리는 목소리로"를 골랐다. 사용자의 지적대로 사이트 전체의 "원고"를 "대본"으로 바꿨다(70곳, 조사 포함).
  - 후보는 korean-skills(humanizer → style-guide → grammar-checker)로 검토했다. 정전 대비를 "즉시 복구"로 쓰면 뜻이 틀린다(끊긴 전기가 돌아오는 것이 아니라 배터리로 넘어감)는 점도 이때 바로잡았다.

### 샘플 실행
- 턴: 사이트맵·브리프·페이지별 comp와 이름 반영(R4) → 모든 페이지 구현과 검증(R5). 모두 `claude -p --model claude-opus-5-5 --permission-mode bypassPermissions`이고 사용량 한도 때문에 4개씩 돌렸다.
- 정적 내보내기:
  - `output: "export"`, `trailingSlash: true`, `basePath: "/bts-starter-kit/<이름>"`로 빌드했다. 동적 경로는 `generateStaticParams`를 쓰고, 쿼리는 클라이언트에서 읽는다.
  - 로그인이 필요한 화면은 예시 사용자로 로그인한 상태로 열린다.
- 확인:
  - 정적 결과물을 같은 하위 경로로 띄우고, Playwright로 사이트 안 링크를 따라가며 상태 코드, 콘솔 오류, 실패한 요청, 없는 앵커를 셌다.
  - 페이지마다 보이는 버튼을 하나씩 눌러 화면이 바뀌는지 봤다. 주소, 대화상자·메뉴·툴팁, ARIA 상태, 스크롤, 포커스, 인쇄, 파일 선택, 숫자를 뺀 본문 글자를 비교한다.

| 서비스 | 페이지 | 누른 버튼 | 문제 | critique | 에이전트 비용 |
|---|---|---|---|---|---|
| 울림 | 11 | 270 | 0 | 29/40 | $177.35 |
| 제철상자 | 21 | 121 | 0 | 35/40 | $159.44 |
| PACECREW | 22 | 84(세션 확인 479) | 0 | 31/40, audit 17/20 | $181.36 |
| AFTERGLOW | 17 | 277 | 0 | 29/40 | $132.76 |
| 고루 | 7 | 64(세션 확인 294) | 0 | 30/40 | $82.88 |
| 핏슬롯 | 18 | 149 | 0 | 28/40 | $100.35 |
| Uptrail | 21 | 279 | 0 | 28/40 | $73.41 |
| 하루공부 | 14 | 181 | 0 | 33/40 | $67.71 |

- 비용은 샘플마다 첫 리디자인부터 이번 라운드와 아래 복구 세션까지 합친 값이다(모두 $975.26). OpenAI 이미지 비용은 따로다.
- 로그인한 상태로 돌았기 때문에 로그아웃해야 나오는 화면(고루 로그인, 핏슬롯 로그인·가입, Uptrail 로그인)은 순회에 들지 않았다. 표의 핏슬롯·Uptrail 페이지 수는 순회한 수다. 2026-10-01에 네 화면을 따로 열어 버튼 10개를 눌렀고 문제는 0이다. 정적 경로로 세면 핏슬롯 20, Uptrail 22, 모두 134페이지다.
- gh-pages 루트(`https://roadkwonai.github.io/bts-starter-kit/`)에 샘플 8개를 모아 보는 페이지를 두었다(2026-10-01). 같은 `bts-ui` 흐름(14islands 스타일, 방향 comp 고르기)으로 만들었고, 내보낸 결과에서 페이지 10개와 링크 285개가 200, 콘솔 오류 0이다.
- gh-pages에 올린 뒤 실제 주소에서도 8개 모두 200으로 열리고, 옛 주소(`balmatchum`, `haedam`, `living`)는 루트 `404.html`이 새 주소로 보낸다.
- 상호작용은 따로 셌다(130페이지):
  - 버튼을 눌러 모달이 열린 횟수는 샘플마다 11\~114번이고, 드로어·시트는 3\~63번이다.
  - 툴팁은 트리거가 보이는 페이지에서 마우스를 올리면 뜬다. 고루의 복사 버튼처럼 누른 뒤 "복사했어요"로만 뜨는 툴팁도 있다.
  - 모바일(390px)에서는 머리글 메뉴 버튼이 메뉴를 연다. 고루는 하단 탭 막대를 쓰고, 로그인·가입과 신청 단계 화면은 메뉴 대신 홈, 나가기, 로그인·가입 같은 링크만 둔다.
  - 페이지를 열고 스크롤하는 동안 애니메이션이 도는 페이지는 128개다. 나머지 둘(제철상자 주문, 하루공부 집중 모드)은 작업 화면이라 상태가 바뀔 때만 움직인다.

### 찾은 결함과 수정
1. **headless 세션이 백그라운드 결과를 기다리다 끝남**: `claude -p`는 답을 마치면 끝나서 백그라운드로 띄운 에이전트와 명령의 결과를 받지 못한다. 세션이 "…기다립니다"로 끝나 마지막 검증이 빠졌다. 이어 가는 프롬프트에 "에이전트와 긴 명령은 포그라운드로"를 넣어 해결했다. 사람이 없는 실행에서만 생기는 일이라 템플릿은 바꾸지 않았다.
2. **내보내기 basePath가 덮임**: 세션이 `next.config.ts`에 환경 변수 기반 basePath·output·images 설정을 따로 넣어, 맨 앞에 넣은 내보내기 설정을 덮었다. `export default` 바로 앞에서 `Object.assign(nextConfig, {...})`로 덮어쓰게 바꿨다.
3. **AI 인물 사진의 해부학 결함**: 사용자가 핏슬롯의 바렐(다리가 사다리까지 늘어남), 리포머(두 다리가 하나로 붙음), 체어(등 끈이 엉킴) 사진을 짚었다. 원인은 자세가 흐린 프롬프트("deep flowing stretch")와 서로 맞지 않는 자세("앉아서 하는 풋워크")였다.
   - 핏슬롯 사진 16장을 자세와 해부학 조건을 적은 프롬프트로 다시 만들었다. 강사 전신 사진은 얼굴 사진을 참고 이미지로 넣어 같은 인물로 만들었다.
   - 다른 샘플도 사람 사진을 원본 크기로 확인해 바꿨다. PACECREW 7장(짝이 다른 신발, 붙은 다리, 엉킨 하네스), 제철상자 4장(엉킨 손가락, 빠진 사진), 울림 4장(헤드폰·운동복의 상표 모양, 손가락 사이 펜), 고루 1장(손 세 개)이다.
   - `impeccable-map.md`에 인물 사진 규칙을 더했다.
4. **작업공간 손실과 복구**:
   - 머신 재부팅으로 `/private/tmp`의 scratchpad가 지워져, 샘플 작업공간 8개, 내보내기, 측정 스크립트가 모두 사라졌다. 저장소의 변경은 남아 있었다.
   - 세션 기록(`~/.claude/projects/`의 jsonl)을 시간순으로 다시 실행해 되살렸다:
     - Write(전체 내용), Edit(`originalFile`과 치환), 전체 Read 스냅숏을 적용했다.
     - Bash 명령은 세션별 작업 위치를 따라가며 zsh로 다시 실행했다. 빌드, 브라우저, 서버, 프로세스 종료, push는 셸 함수로 막았다.
     - Bash 결과의 `bashEditDiff`(셸이 바꾼 파일의 hunk)로 실행 결과를 맞췄다.
     - 예전 경로는 새 폴더(`../bts-samples/ws/<이름>`)로 가는 링크로 연결했다.
   - 재생기에서 고친 것:
     - 커밋 상태가 달라 `git rm`·`git mv`가 실패하면 파일만 옮기거나 지운다.
     - 새로 만든 파일의 hunk(0,0)를 기존 내용 위에 붙이지 않는다.
     - 실패로 끝난 셸 명령도 앞부분의 변경은 일어났으므로 다시 실행한다.
     - 샘플마다 `/tmp`를 따로 쓴다.
   - 남은 어긋남(빠진 서체·이미지, 겹친 경로, 맞지 않은 파일 수십 개)은 세션 기록을 새 경로의 프로젝트로 복사해 `--resume`으로 이은 세션이 고치고 검증을 끝냈다. 생성 이미지는 같은 프롬프트로 다시 만들어 그림이 예전과 다르다.
   - 루트 AGENTS.md에 샘플 작업공간은 영구 폴더에 둔다는 규칙을 더했다.

### 한계
- 서비스마다 한 번씩만 돌렸다. neon 템플릿, 한 기기, Opus 5.5, impeccable 4.4만 썼다.
- critique 평가자도 Claude다.
- 반응 없는 버튼 판정은 화면 신호를 비교하는 휴리스틱이다. 걸린 것은 사람이 다시 눌러 확인했다.
- 인물 사진 점검은 Claude가 본 것이라 놓친 결함이 있을 수 있다.
- 복구한 작업공간은 손실 직전과 똑같지 않다. 그 차이는 이어 간 세션이 빌드, 화면, 링크·버튼 검사로 확인한 범위에서만 맞췄다.

## 화면만 프로젝트, HTML 내보내기, 키 훅 (2026-10-02 추가)
튜토리얼 "컨셉으로 화면 만들기"가 전제하는 동작을 더했다(설계 `docs/superpowers/specs/2026-10-02-sample-tutorials-design.md` 3절). 비개발자가 작업 폴더에서 프롬프트 하나를 보내면 kit 받기부터 DB 없는 프로젝트 생성까지 가고, 새 폴더에서 이어 화면을 만든 뒤 HTML로 내보낸다.

### 바꾼 것
- 루트 `AGENTS.md`: "화면만 만들기"(neon 고정, 컨테이너 엔진·로컬 DB·첫 마이그레이션 건너뜀, 새 프로젝트 `AGENTS.md` 맨 위 표시 줄, 보고 내용)와 "작업 폴더에서 시작했을 때"(kit 받기·재사용, `docs/first-request.md`, 커밋 전 impeccable 훅, 이어 갈 한 줄).
- `scripts/export-html.mjs`(공유, `pnpm export:html [--base /경로]`): 임시 폴더 복사본에서 `/api`·`/dashboard`를 빼고 `next.config.ts`에 정적 내보내기 설정을 덧쓴 뒤 빌드해 `html/`(`.nojekyll` 포함)에 둔다. 서버 전용 값이 결과물에 들어가면 exit 2, 남은 BTS 서버 부품(`/dashboard` 링크, authClient)은 경고.
- `scripts/load-keys.mjs`(공유): 셸에 없는 키를 프로젝트 `.env` → 상위 폴더(작업 폴더) `.env`에서 읽는다. 값은 출력하지 않는다. 훅으로는 `OPENAI_API_KEY`만 `$CLAUDE_ENV_FILE`에 쓰고, `-- <명령>`이면 `OPENAI_API_KEY`·`GH_TOKEN`·`VERCEL_TOKEN`을 그 명령에만 넣어 실행한다. 배포 토큰은 배포 명령에만 쓴다.
- `install.mjs`(공유): `export:html` 스크립트, `.gitignore`의 `/html/`, `.claude/settings.json`의 SessionStart 훅(다른 키·훅 보존, 한 번만), `biome.json`의 `!html`.
- `bts-ui`(공유): "화면만 프로젝트" 절과 `references/screen-only.md`(화면 규칙, 내보내기, GitHub Pages·Vercel 배포·다시 배포·내리기, 실제 서비스로 바꾸기), 이미지 그리는 길의 순서(하네스 도구 → `OPENAI_API_KEY` → Codex CLI와 `gpt-image` → 배치도)와 키 규칙. `impeccable-map.md` 이미지 절, `bts-web` 한 줄.
- `skills.manifest.json`: `gpt-image`(GENEXIS-AI/gpt-image-skill). 공식 스킬 28개(supabase 25개).
- 테스트: `export-html.test.mjs`(8), `load-keys.test.mjs`(6), `install.test.mjs` 추가 항목. 두 템플릿 176개 통과.

### 실제 확인
환경: macOS 26.5.2, Node 24.19.0, pnpm 12.8.1, BTS 3.44.2, Next 16.3.8(Turbopack), varlock 1.18.0, biome 2.5.15, Claude Code 2.1.287, Codex CLI 0.160.0.
- 설치: scratchpad에 BTS 프로젝트를 만들고 설치기를 기본 실행했다. `gpt-image`가 하위 폴더 스킬로 `scripts/gpt_image.mjs`까지 설치되고 `.claude/skills` 링크가 생겼다. `gpt_image.mjs doctor --json`은 `ready: true`(ChatGPT 로그인)다. 실제 이미지는 그리지 않았다(사용량). 키 훅은 플러그인 선언과 함께 병합됐다. `skills:check`, `agents:check`, `check-types`, `biome check .` 모두 exit 0.
- 내보내기: 기본 프로젝트 13초, HTML 5개. 동적 경로(`generateStaticParams`), 쿼리 값(`useSearchParams` + Suspense), `public/` 이미지를 넣은 화면을 루트와 하위 경로(`--base /shotcheck`) 두 가지로 내보내 띄웠다. 그림(하위 경로가 붙은 주소), 쿼리 값, 동적 경로 이동이 모두 동작했다.
- 비밀값: `BETTER_AUTH_SECRET`를 화면에 넣은 페이지로 시험했다. varlock Next 플러그인이 빌드 결과에서 먼저 찾아 빌드를 멈추고, 스크립트는 변수 이름만 알리며 exit 2로 끝났다. 출력에 값은 없었고 임시 복사본은 지워졌다.
- 남은 서버 부품: BTS 기본 헤더(사용자 메뉴의 `/api/auth/get-session`, `/dashboard` 링크)가 남은 채 내보내면 페이지마다 404가 3번 났다. 개발 서버에서는 두 경로가 살아 있어 드러나지 않는다. 경고가 페이지 7개를 알렸고, 규칙대로 헤더와 로그인 화면을 예시 화면으로 바꾸니 경고, 404, 콘솔 오류가 모두 0이 됐다.
- 키 훅: 작업 폴더 `.env`에 가짜 `OPENAI_API_KEY`·`GH_TOKEN`을 두고 프로젝트에서 `claude -p`로 세션을 열었다. 세션 셸에는 `OPENAI_API_KEY`만 있고 `GH_TOKEN`은 없었으며, `node scripts/load-keys.mjs -- <명령>`으로 실행한 명령 안에서만 `GH_TOKEN`이 보였다.
- 실제 서비스로 바꾸기: Podman 머신을 켜고, 5432를 Homebrew Postgres가 쓰고 있어 README의 `DB_PORT`(5433) 방식으로 로컬 DB를 띄운 뒤 `db:generate`·`db:migrate`로 인증 테이블을 적용하고 표시 줄을 지워 커밋했다. 확인 뒤 컨테이너와 볼륨을 지우고 머신을 껐다.
- 작업 폴더에서 시작(E2E): 지금 작업본을 git 정보 없이 작업 폴더의 `bts-starter-kit`으로 두고, 튜토리얼 2단계 프롬프트를 `claude -p`로 그대로 보냈다(3.9분, $1.18). 기존 kit 폴더를 그대로 썼고, neon으로 DB 없이 만들고, 표시 줄과 `docs/first-request.md`를 커밋하고, impeccable 훅을 켜고, `--dangerously-skip-permissions`를 붙인 이어 갈 한 줄을 줬다. 화면은 이 세션에서 만들지 않았다.

### 찾은 결함과 수정
1. **복사본을 `node_modules/.cache` 아래에 두면 Turbopack panic**: "Expected process result to be a module". Turbopack이 `node_modules` 경로의 앱 소스를 처리하지 않는다. 시스템 임시 폴더로 옮겼다. 그 전에는 `cpSync`가 원본 안의 대상을 거부하는 문제도 있었다.
2. **varlock 유출 검사가 먼저 빌드를 멈춤**: 처음에는 일반 빌드 실패(exit 1)로 보고했다. 출력의 `Config item key`를 읽어 exit 2와 같은 안내로 바꿨다.
3. **`html/`이 biome 검사에 들어감**: 설치기가 만든 `biome.json`은 `.gitignore`를 따르지 않아, 내보낸 뒤 `pnpm exec biome check .`(dev-cycle lint 행)가 `html/`의 JS·HTML 때문에 exit 1이었다. 설치기가 `!html`을 더한다.
4. **orpc 클라이언트 경고는 헛경보**: BTS `providers.tsx`가 `utils/orpc`를 import만 해도 결과물에 들어간다. 부르지 않으면 404가 없으므로 경고에서 뺐다.
5. **코드 리뷰(독립 리뷰어, CRITICAL·HIGH 0, MEDIUM 4, LOW 9) 반영**:
   - 처음에는 훅이 배포 토큰까지 세션 환경에 넣었다. 그러면 모든 프로젝트의 `gh`(`release.mjs`의 GitHub Release 포함)와 `vercel`이 사용자의 로그인 대신 `.env` 토큰으로 조용히 돌고, 설치 스크립트들도 토큰을 물려받는다. 그래서 훅은 `OPENAI_API_KEY`만 넣고, 배포 토큰은 `-- <명령>`으로 배포 명령에만 넣게 바꿨다.
   - 내보내기의 설치·빌드 환경에서 세 키를 빼고, 작업 폴더 `.env`와 `.env.production*`도 유출 검사에 넣었다. HTML의 `&amp;`도 찾는다. 실패해도 임시 복사본(`.env` 사본 포함)을 지운다(`try/finally`).
   - `.env` 줄 끝 주석, `--base //`, 프로토콜 상대 이미지 주소, `--` 없이 준 인자, 실행 못 한 명령, 예상과 다른 `settings.json` 모양(설치가 중간에 멈추던 것), 스키마 같은 줄의 `@public`·`@sensitive=false`를 고쳤다.
   - `.vercelignore`에 `/html`, 문서의 `--diff` 항목에 `.claude/settings.json`, 토큰 값을 출력하는 명령(`printenv`, `echo`) 금지와 exit로 있는지 보는 법, `gpt-image`의 `bootstrap`(전역 설치)은 요청할 때만, gh-pages 커밋의 git 사용자 정보를 더했다.
6. **E2E에서 본 것**: `docs/first-request.md`에 프롬프트의 `[ ]` 표시가 그대로 들어갔고, impeccable 훅을 커밋 뒤에 켜서 `.impeccable/config.json`이 커밋되지 않고 남았다. 루트 `AGENTS.md`에 괄호를 떼고 적기, 훅을 커밋 전에 켜고 `config.json`을 커밋에 넣기를 적었다. 고친 뒤 새 작업 폴더에서 다시 돌린 E2E(3.2분, $0.90)는 괄호 없이 적고 `config.json`까지 커밋해 작업 트리가 깨끗했다. 만든 프로젝트에서 새로 연 세션에 화면 규칙을 물으면 `bts-ui` 절에서 `references/screen-only.md`를 찾아 화면 규칙, 내보내기, GitHub Pages 배포 절차를 맞게 요약했다($0.50).

### 한계
- 새 폴더에서 이어 가는 두 번째 세션(화면 설계부터 내보내기까지)은 끝까지 돌리지 않았다. 질문에 답해야 하는 흐름이라 사람이 없는 실행으로는 끝까지 갈 수 없다. 화면을 만드는 절차는 샘플 8개에서 확인한 `bts-ui` 흐름 그대로다.
- E2E의 kit은 git 정보 없는 복사본이라 `git pull --ff-only` 갈래는 보지 않았다. GitHub에서 처음 받는 갈래도 이 변경이 올라간 뒤에야 볼 수 있다.
- `gpt-image`로 실제 이미지를 그리지는 않았다. Windows(WSL2)는 확인하지 않았다.
- 배포 절차(`references/screen-only.md`의 GitHub Pages·Vercel 배포, 다시 배포, 내리기)는 실제 계정으로 돌리지 않았다. 2026-10-02 사전 확인(설계 3.6: 정적 파일 3개로 Pages API, `gh auth git-credential` push, `vercel deploy <폴더>`)만 있고, 특히 새 임시 폴더에서 `vercel deploy --yes`를 다시 할 때 같은 이름의 프로젝트에 붙는지는 보지 않았다.

## 디자인 카탈로그 세 곳 늘 찾기 (2026-10-05 추가)
튜토리얼 1번(넷플릭스) 리서치에서 사용자가 getdesign.kr·getdesign.md를 보지 않고 Refero 원문도 버튼으로 받지 않은 것을 지적했다. 원인은 튜토리얼 설계와 리서치 지시가 Refero만 적은 것이지만, `bts-ui` 절차에도 빈틈이 있었다.

### 바꾼 것
- `impeccable-map.md`(공유) "디자인 카탈로그에서 고르기" 1번: 화면 유형과 관계없이 세 카탈로그를 모두 보고 화면 유형은 순위에만 쓴다(전에는 Refero를 랜딩·강한 연출일 때만 봤다). 브랜드를 지목하면 세 곳 모두에서 찾고, Refero 분류에 없으면 웹 검색 `site:styles.refero.design <브랜드> design system`으로 찾는다. 같은 브랜드의 스타일이 여럿이면 모두 후보로 둔다. `getdesign.md/<slug>/design-md`가 없는 slug에도 200을 준다는 주의를 더했다.
- 같은 파일 3번: `agent-browser` 다운로드가 실패하면 `curl`로 받은 페이지의 DESIGN.md 탭 `<pre><code>`를 쓴다.
- `bts-ui/SKILL.md`(공유) 새 작업 2번: 브랜드를 지목하면 세 카탈로그에서 찾아 1위로 두고, 없으면 "카탈로그에 없음"이라고 알린다.
- 독립 리뷰(MEDIUM 3, LOW 6): 대체 경로의 `\n` 풀기, 같은 절의 중복 문장, 설계 문서의 "3절대로"(절대로로 읽힘), Refero 범위 문구, 긴 항목 나누기, SKILL.md·README와 맞추기를 반영했다. getdesign.kr 수(README 22개는 2026-09-30, 이번 23개)는 날짜가 달라 그대로 뒀다.
- 루트 README "스타일 추천 1\~3위", 튜토리얼 설계 3·6절, 로드맵 서비스별 체크리스트.

### 실제 확인 (2026-10-04)
- getdesign.kr `llms.txt` 서비스 23개, awesome-design-md README에 넷플릭스 없음(원문 주소 404). `getdesign.md/netflix/design-md`와 없는 slug `zzznotreal123`이 둘 다 200, 약 31.7KB로 같은 빈 화면이었다.
- Refero 분류 페이지 11개에 실린 스타일은 12\~24개씩이다(사이트맵 1,342개). Netflix(`32959012…`)는 `editorial-websites`에만 있고 `dark-mode-websites`에는 없다. Netflix Spain(`0e4d933c…`)은 어느 분류에도 없다. 웹 검색 `Netflix design system site:styles.refero.design` 결과에 두 스타일과 Disney+(`e586b296…`, 페이지 제목 "Watch new Originals")가 나왔다.
- 두 넷플릭스 스타일을 절차대로 `agent-browser … download '[aria-label="Download DESIGN.md"]'`로 받은 파일이 `curl`로 받은 페이지 `<pre><code>` 내용(HTML 엔티티와 `\n`만 풂)과 바이트까지 같았다.

### 한계
- 고친 절차로 새 프로젝트에서 에이전트가 브랜드 지목 요청을 처리하는지는 돌려 보지 않았다(문서 변경. 두 템플릿 테스트로 공유 파일이 같은지만 확인).
- 웹 검색 결과는 검색 엔진에 따라 다를 수 있다. Codex의 웹 검색으로는 확인하지 않았다.

## 이름 바꾸기: bts-* → prokit-*, bts-starter-kit → pro-kit (2026-10-06 추가)
저장소 이름을 `pro-kit`으로, 템플릿·스킬·에이전트 이름을 `prokit-*`로 바꿨다. 이 절 위의 기록은 그때 이름(`bts-*`, `bts-starter-kit`)을 그대로 두고, 디렉터리가 바뀐 링크만 고쳤다.
- 이름: 템플릿 디렉터리 `prokit-next-neon`·`prokit-next-supabase`, 프로젝트 스킬 8개(`prokit-api`, `prokit-db`, `prokit-deploy`, `prokit-dev-cycle`, `prokit-skills-update`, `prokit-ui`, `prokit-verify`, `prokit-web`)와 그 eval, 에이전트 `prokit-reviewer`·`prokit-implementer`, ADR `docs/adr/0001-prokit-next-<DB>-stack.md`, 마커 `<!-- prokit-template:start -->`. 저장소 주소, clone 명령, GitHub Pages 주소(`roadkwonai.github.io/pro-kit/`), `basePath` 예, 에셋 팩 받기 주소도 바꿨다.
- 그대로 둔 것: Better-T-Stack(`bts.jsonc`, `create better-t-stack`, "BTS가 만든 코드"), `release/` 노트, `docs/reports/`, `docs/superpowers/`, 작업공간 `../bts-samples`(같은 날 `../pro-kit-samples`로 이름을 바꿈).
- 설치기(`install.mjs`, 공유): 옛 마커 `<!-- bts-template:start -->`가 있는 `AGENTS.md`·`CLAUDE.md`에는 블록을 덧붙이지 않는다(새 마커와 같이 "유지(템플릿과 다름)"로 보고). 대상에 옛 이름(`.agents/skills/bts-*`, `.claude/agents/bts-*.md`, `docs/adr/0001-bts-*`)이 있으면 `--diff`와 설치 출력에 `경고: 옛 이름이 남아 있다`를 낸다. 옮기는 절차는 저장소 `AGENTS.md`의 "기존 프로젝트에 템플릿 갱신 반영" 5번이다.
- 테스트: `node --test` 두 템플릿 각각 177 통과, 0 실패. `scripts/release.test.mjs` 6 통과. `install.test.mjs`에 옛 마커 블록과 옛 이름 경고 테스트를 더했다.
- 포맷: `files/`의 `.mjs`·`.json`을 Biome 2.5.14(BTS `biome.json`)로 검사했다. 이름이 길어져 `scripts/dev-cycle.mjs`의 한 줄이 80자를 넘어 다시 포맷했다.
- 환경: Node 24.21.0, pnpm 12.9.1, macOS.

### 한계
- 실제 BTS 프로젝트에 새 설치기로 설치하는 확인(`pnpm create better-t-stack@latest` → `install.sh` → `skills:check`·`agents:check`·`check-types`·`biome check`)과, 옛 설치기로 설치한 프로젝트에 다시 설치하는 확인은 돌리지 못했다. 작업한 에이전트 세션이 작업 디렉터리 밖의 git 명령을 막았다(BTS `--git`, 설치기의 `git rev-parse`). 설치 경로는 가짜 BTS 프로젝트로 설치하는 `install.test.mjs`로만 확인했다.
- GitHub Pages의 샘플은 `basePath: "/bts-starter-kit/<이름>"`로 내보낸 그대로다. 저장소 이름을 바꾸면 `/pro-kit/<이름>/`에서 `_next/` 파일 경로가 맞지 않으므로 `basePath: "/pro-kit/<이름>"`로 다시 내보내야 한다. 이번 작업은 `gh-pages` 브랜치를 건드리지 않았다.
- 해소(2026-10-06): 프리셋을 `basePath: "/pro-kit/<이름>"`로 다시 내보내 `gh-pages`에 올렸다.
- 문서의 PNG·WebP 이미지 안에 보이는 옛 이름은 바꾸지 않았다.

## 사이트 하단 제작 표시 (2026-10-07 추가)
프로킷으로 만든 사이트는 하단에 "이 사이트도 프로킷으로 만들었어요", 프로킷 로고, 프로킷 사이트 주소, GitHub 주소를 둔다(사용자 결정 2026-10-07. 2026-10-08 선택으로 바꿈, 아래 절).

### 바꾼 것
- `files/apps/web/src/components/prokit-credit.tsx`: `<ProkitCredit />`. 프로킷 사이트 푸터의 한 줄과 같은 모양(심볼 20px, 프로킷 사이트로 가는 밑줄 링크 "이 사이트도 프로킷으로 만들었어요", GitHub 링크, text-sm). 심볼은 글자 색(`currentColor`)으로 칠하고 몸통을 mask로 비워 바탕색이 비친다. 주소는 `PROKIT_LINKS` 한 곳. 두 템플릿 공통 파일. 처음 판(주소를 글자로 보이는 두 링크, text-xs)은 같은 날 사용자와 정해 바꿨다.
- `prokit-ui` "규칙"에 제작 표시(필수. 2026-10-08 선택으로 바꿈, 아래 절), `references/screen-only.md`에 내보내기 exit 3.
- `scripts/export-html.mjs`: 쪽마다 문구와 GitHub 주소를 보고, 없는 쪽이 있으면 경로를 알리고 `html/`을 만들지 않고 exit 3(`missingCredit`). 처음에는 첫 페이지만 봤고, 같은 날 사용자 결정(모든 쪽 하단)으로 넓혔다. 문구는 태그를 걷어 내고 본다("프로킷"을 감싼 span, React의 `<!-- -->`). 프로킷 사이트 주소는 옮길 수 있어 보지 않는다.

### 실제 확인 (2026-10-07)
- 컴포넌트를 BTS 프로젝트(`../pro-kit-samples/ws/goru`)의 `apps/web/src/components/`에 잠시 넣고 `tsc --noEmit -p apps/web` exit 0, 그 프로젝트의 `biome.json`으로 `biome check` 통과. 확인 뒤 파일을 지웠다(두 판 모두).
- 심볼을 흰 바탕·검은 바탕·남색 바탕에 그려 원본 심볼(`brand/web/prokit-symbol.svg`)·반전(`prokit-symbol-inverse.svg`)과 같게 보이는 것을 Chrome 스크린샷으로 확인했다.
- `node --test 'templates/<템플릿>/tests/*.test.mjs'` 두 템플릿 모두 178개 통과(새 테스트: 제작 표시 검사, 공통 파일 목록).

- 심볼 mask id를 표시마다 `useId`로 따로 둔다. 고정 id면 한 쪽에 표시가 둘이고 하나가 가려질 때(모바일 메뉴) 보이는 쪽 심볼이 사각형으로 나온다(ullim 프리셋에서 발견, Chrome에서 재현). goru 프리셋에 넣어 `tsc` exit 0, 정적 내보내기와 site-check 문제 0, 내보낸 HTML의 mask id가 `prokit-credit-_S_3_`처럼 표시마다 붙는 것을 확인했다.

### 한계
- 새로 설치한 프로젝트에서 처음부터 화면을 만들고 `pnpm export:html`이 표시를 확인하는 전체 흐름은 아직 돌리지 않았다. 기존 프리셋에 넣는 라운드에서 확인한다.
- MIT라서 사용자가 표시를 지우는 것을 막을 수는 없다. 템플릿 기본값과 내보내기 검사로 빠뜨리지 않게만 한다.

## Antigravity·Grok Build (2026-10-08 추가)
사용자 요청으로 설치한 프로젝트를 Google Antigravity와 xAI Grok Build에서도 쓰게 했다.

### 바꾼 것
- `scripts/sync-agents.mjs`: `.claude/agents`(정본)에서 `.codex/agents/*.toml`과 함께 Antigravity용 `.agents/agents/*.md`를 만든다. 메인 에이전트로 고르지 않게 `mainAgent: false`를 적는다. 쓰기 도구가 없는 에이전트(리뷰어)에는 공식 문서 예시의 `view_file`, `grep_search`, `run_command`만 준다. 문서에 도구 전체 목록이 없고 틀린 이름은 서브에이전트를 멈추게 할 수 있어서다. 모델은 적지 않아 세션 모델을 쓴다. `--check`가 두 생성물을 모두 본다. Grok Build는 `.claude/agents`를 그대로 읽어 생성물이 없다.
- 스킬 문서: `prokit-dev-cycle`(구현 전 `ponytail` 읽기, `process-routing.md`의 도구별 이름), `prokit-ui`(impeccable 훅이 돌지 않음, 이미지 도구 `generate_image`·`image_gen`, 세션을 연 뒤 넣은 키), `impeccable-map.md`.
- `install.mjs`의 다음 할 일 안내, README "설치한 뒤" 3번.
- `.dev-cycle.json`: H 케이스 경로에 `.agents/agents/`를 더했다(생성물만 바뀌어도 하네스 변경으로 본다).
- 테스트: sync-agents(생성물, 고아 정리, tools 줄, description이 YAML에서 원문대로 읽히는지), install(생성물), template-docs(안내 문구), dev-cycle-classify(`.agents/agents` → H).

### 실제 확인 (2026-10-08)
- 새 BTS 프로젝트(scratchpad)에 neon 템플릿을 설치했다. `pnpm agents:check` "에이전트 정의 일치", `.agents/agents`에 두 에이전트가 생겼고, 생성물은 그 프로젝트의 Biome에서 고칠 것이 없었다.
- Antigravity CLI 1.3.1: `agy -p`로 물어 `AGENTS.md`, 서브에이전트 2개, prokit 스킬 8개를 읽는 것을 확인했다. 같은 프로젝트 복사본에서 `agy -p … --dangerously-skip-permissions`로 첫 화면 제목 바꾸기를 dev-cycle로 맡겼다(15분). 케이스 B 대조표를 열고 1\~12행을 채웠다. 구현은 `prokit-implementer`, 리뷰는 `prokit-reviewer`(approve, 지적 0)를 서브에이전트로 불렀다. check-types·biome·build exit 0, 1440·390 스크린샷, critique 36/40, audit 20/20. `pnpm dev-cycle audit`은 요청대로 확인 직전에서 멈춰 #13 [confirm]만 비었다고 실패했다. 기본 포트가 차 있어 개발 서버를 3000으로 띄웠다가 껐다.
- Grok Build 1.0.46: 신뢰하지 않은 폴더에서는 `grok inspect`에 에이전트만 보이고 프로젝트 규칙과 스킬이 없다. `grok --trust`로 연 폴더에서는 `AGENTS.md`·`CLAUDE.md`, 에이전트 2개, prokit 스킬 8개, `.claude/settings.json` 훅을 읽었다. 같은 라운드를 맡기자 `prokit-dev-cycle`을 읽고 케이스 B 대조표를 연 뒤 `prokit-ui`와 `impeccable context`까지 진행했고, 82초 만에 무료 사용량 한도("free Grok Build usage limit")로 멈췄다. 유료 요금제(SuperGrok)는 쓰지 않았다. Grok Build는 Claude 호환이 기본으로 켜져 있어, 이 측정에는 사용자 전역 Claude 플러그인(OMC, superpowers 등)과 `~/.claude/CLAUDE.md`가 함께 실려 있었다.
- `node --test 'templates/<템플릿>/tests/*.test.mjs'` 두 템플릿 모두 통과.

### 한계
- Grok Build의 구현 위임, 리뷰 서브에이전트, audit은 확인하지 못했다.
- 두 도구로 pro-kit 저장소에서 새 프로젝트를 만드는 흐름(저장소 `AGENTS.md` "템플릿으로 새 프로젝트 만들기")은 돌리지 않았다.
- 이미지 도구(`generate_image`, `image_gen`)로 comp를 그리는 화면 라운드는 돌리지 않았다.
- 키 불러오기: Antigravity에는 세션 시작 훅이 없다. Grok Build가 `.claude/settings.json`의 세션 시작 훅을 실제로 실행하는지는 보지 않았다. 두 도구 모두 `load-keys -- <명령>` 대체 경로를 안내한다.
- impeccable 편집 훅: Antigravity에서는 돌지 않는다. Grok Build는 신뢰한 폴더에서 `.claude/settings.local.json` 훅을 읽지만 실제로 도는지는 확인하지 않았다. 두 도구 모두 화면을 고친 뒤 critique의 detector로 확인하게 안내한다.

## MIT 확정과 제작 표시 선택 (2026-10-08 추가)
- 라이선스: 같은 날 목적별 이용 조건(제작 표시, 수탁 제한)을 검토해 루트 LICENSE와 두 `files/licenses/PROKIT-LICENSE.txt`에 넣었다가, 사용자 최종 결정으로 표준 MIT로 확정했다. 유료 고객 개발·수정·재판매를 허용하고 저작권 표시·허가문을 보존한다.
- 루트 LICENSE와 두 `files/licenses/PROKIT-LICENSE.txt`는 표준 MIT 전문이 바이트 단위로 같다. 생성 앱의 적용 경로는 `PROKIT-SCOPE.md`가 구분한다(제공 원본의 고지와 사용자 독자 작성분·수정분의 권리). 각 템플릿의 실제 `copyFiles`를 임시 프로젝트에 실행해 두 안내 파일 복사, 정본 전문 일치, 기존 앱 LICENSE 보존을 확인했다.
- 외부 스킬은 manifest와 skills CLI로 원본 출처에서 설치하는 방식을 유지한다. 설치 목록·스킬 라우팅·설치 실행 코드는 바꾸지 않았다. 원본 조건과 라이선스를 확인하지 못한 두 출처는 루트 `THIRD_PARTY_NOTICES.md`에서 구분한다.
- 제작 표시 컴포넌트는 선택해서 쓸 수 있다. UI 규칙·문서의 필수 표시 안내와 `export-html.mjs`의 제작 표시 누락 exit 3 분기를 제거했다. 원문 저작권·허가문 보존은 선택 홍보 표시와 별개다.
- 기존 결과물 보존을 유지한다. 첫 페이지가 없으면 exit 1로 멈추고, 비밀값이 들어가면 기존 유출 검사로 exit 2로 막는다.
- 변경 전 신규 내보내기 테스트에서 표시 없는 결과의 성공 기대(0)와 첫 페이지 누락의 일반 실패 기대(1)가 각각 실제 exit 3으로 실패함을 확인한 뒤 구현했다.
- 변경 후 전체 테스트: Neon 181/181, Supabase 181/181, 루트 scripts 16/16 PASS, 모두 fail 0.
- 내보내기 통합 테스트는 실제 `main`의 복사·검사·출력 교체를 실행한다. 느린 pnpm 설치·Next 빌드는 통제된 결과 fixture로 대체하며, 이 변경을 확인하기 위한 실제 Next 앱 빌드는 실행하지 않았다.
- `node --check`로 두 내보내기 스크립트 문법을 확인하고 정본 사본·공통 파일 일치·상대 링크·diff를 점검한다. 이번에 외부 스킬 신규 설치·DB·공개 배포는 실행하지 않았다.
- 이 검증은 파일 전달·기존 동작·문서 정합성에 관한 것이다. 전체 원본의 상업 이용 적합성이나 법적 집행 가능성을 보장하는 검증은 아니다.

## 릴리스 버전 규칙: 기본 patch, --minor (2026-10-08 추가)
- 요청: 설치되는 `files/scripts/release.mjs`(공유)의 버전 규칙을 이 저장소 `scripts/release.mjs`와 같게 맞춘다. 첫 릴리스 `0.1.0`, 기본 patch(`feat:` 포함), `--minor`를 줄 때만 minor, `!`·`BREAKING CHANGE:`는 0.x 동안 minor이고 1.0 이상이면 major다. 1.0.0은 자동으로 만들지 않는다.
- 바꾼 것: `nextVersion`이 `{ minor }` 옵션을 받고, `main`이 `--minor`를 읽는다. `--publish`의 버전 일치 검사는 `--minor` 여부 둘 다 받아 준다. 같은 규칙으로 두 README, `prokit-deploy`·`prokit-dev-cycle` 스킬, handbook(`deploy/release.md`, `reference/commands.md`, `concepts/dev-cycle.md`)을 고쳤다.
- 확인: `tests/release.test.mjs`(공유)의 버전 기대값을 새 규칙으로 고치고(기본 patch, `--minor`, 0.x의 `!`는 minor, 1.x의 `!`는 major) 실패하는 것을 본 뒤 구현했다. CLI 시나리오는 `feat:` 커밋의 기본 노트가 patch(v0.1.1)이고 `--minor` 노트가 minor(v0.2.0)로 발행되는 것까지 거친다. `tests/template-docs.test.mjs`는 릴리스 절이 `--minor`를 안내하고 `feat:`를 minor로 적지 않는지 본다.
- 결과: Neon 181/181, Supabase 181/181, `scripts/handbook.test.mjs` 7/7, `scripts/release.test.mjs` 6/6, 모두 fail 0.
- 한계: 앞선 "릴리스와 버전 관리 (2026-09-28 추가)" 절의 `feat:`는 minor 설명은 당시 기록이라 고치지 않았다. 이미 설치한 프로젝트는 "템플릿 변경 반영" 절차로 `release.mjs`와 스킬 문서를 받는다.

## 공개 전 정비 (2026-10-08 추가)
- 설치기 사전 점검(`install.mjs`, 공유): Node 20 미만만 막던 것을 22.20 미만에서 멈추고 24 미만이면 권장 경고만 내도록 바꿨다. 22.20은 skills CLI 1.7.1의 `engines`(create-better-t-stack 3.44.3은 22.12, Next 16.4는 20.9)다. agent-browser 0.38.2는 `engines`에 24 이상을 적지만 Node 22.23.3에서 `npm i`(EBADENGINE 경고만)와 `--version`이 됐다. 같은 Node 22.23.3에서 두 템플릿 테스트(각 183)와 저장소 scripts 테스트가 모두 통과했다. `preflight`가 Node 판을 셋째 인자로 받아 `install.test.mjs`에서 20.19.0·22.19.0은 멈추고, 22.20.0은 경고, 24.0.0은 경고 없이 통과하는지 본다. 테스트를 먼저 고쳐 실패를 본 뒤 고쳤다.
- `tests/shared-files.test.mjs`: 공통 파일에 `files/licenses/PROKIT-LICENSE.txt`를 더하고, 저장소 루트 `LICENSE`와 바이트가 같은지 본다.
- `files/licenses/PROKIT-SCOPE.md`: 목적별 조건 시절의 "기존 MIT 사본의 조건" 문장을 지웠다.
- `files/scripts/skills-setup.mjs`(공유)의 주석과 `skills-setup.test.mjs` 테스트 이름에 남은 옛 판 번호를 날짜로 바꿨다.
- README: 공식 스킬, Codex superpowers, 프로젝트 스킬, 에이전트 수에 값 표시(`node scripts/doc-values.mjs`)를 달고, UI/UX 링크를 `handbook/design/ui-flow.md`로 옮겼다.
- 이 기록과 저장소 공개 파일의 실제 프로젝트 이름을 일반 이름(`my-app`, "실사용 프로젝트 A")으로 바꿨다.
- 결과: `node --test 'templates/<템플릿>/tests/*.test.mjs'` 두 템플릿 모두 183/183 통과.

## 미검증 항목
- **DESIGN.md merge 뒤 diff**: 흉내 낸 파일로만 확인했다. 실제 라운드 마감의 `document` merge에서 에이전트가 이전 판을 두고 diff를 돌리는지는 보지 않았다.
- **DESIGN.md와 리뷰 단계**: 효과 측정은 critique·audit·polish를 뺐다. 랜딩 샘플에서는 critique와 polish를 한 번씩 돌렸다. 제철상자의 critique는 원문 색(하늘색 띠)을 지적했고, 에이전트는 `DESIGN.md`를 바꾸는 일이라 사용자에게 물었다. audit, web-design-guidelines, 재확인까지 한 전체 리뷰 단계와, 원문이 impeccable detect 규칙과 부딪히는 경우(평평한 글자 위계, 카드 안 카드)의 판단은 보지 않았다.
- **Codex에서 Refero 받기**: agent-browser로 받는 경로는 Claude Code에서만 확인했다. Codex 샌드박스에서 브라우저를 띄울 수 있는지는 보지 않았다.
- **스킬 연결 보강의 Supabase 범위**: 위 Codex 검수에서 DB 사례를 추가 확인했다. 공통 7개 시나리오 전체를 Supabase fixture에서 다시 실행한 것은 아니다.
- **Windows**: WSL2에서 쓰게 하고 Windows 셸은 설치기가 막는다. 실제 WSL2는 확인하지 않았다(supabase 검증 기록의 미검증 항목). `bts-ui`의 `impeccable.cmd` 안내는 쓸 일이 없어져 지웠다.
- **Docker Desktop 엔진**: `db:start`는 Docker CLI + Podman 엔진으로 확인했다. Docker Desktop 자체에서는 돌리지 않았다.
- **Codex에서 ego-browser**: Codex 샌드박스에서는 ego-browser를 쓸 수 없다고 보고 agent-browser 대안으로 정했다. 실제로 시도하지는 않았다.
- **Codex 샌드박스의 네트워크 제한**: `--sandbox workspace-write`에서는 의존성 설치와 네트워크가 필요한 빌드가 막힌다. 템플릿 문제는 아니지만, Codex로 새 의존성을 들이는 라운드는 네트워크를 허용한 설정에서 돌려야 한다.
- **도메인 문서 운용 지침**: Supabase fixture의 동작 eval에서 `CONTEXT.md`와 `project.md` 표 갱신을 확인했다(supabase 검증 기록). neon fixture와, 화면이 있는 F 라운드에서는 보지 않았다.
- **새 F 행 전체 라운드**: 스펙 테스트 시나리오, 공통화·리팩토링 점검, 시나리오 QA와 발견 수정·재QA를 템플릿으로 새로 만든 프로젝트에서 처음부터 돌린 라운드는 없다. my-app은 이미 진행한 T1 라운드의 QA를 새 규칙으로 다시 돌렸다.

## 2026-10-09: 완료 todo·백로그 아카이브

- 새 `archive` 명령과 날짜·제목별 close 기록, 인덱스 생성, 완료 체크리스트 자동 정리를 확인했다. 기존 월별 기록을 보존한다.
- 템플릿 전체 테스트 193개 통과. 날짜 충돌·KST 경계, 중첩 미완료·활성 대조표·코드 예시·상대 링크 보존을 검사했다.
- installer·skills-setup은 바꾸지 않았으므로 새 BTS 프로젝트 생성·설치 검사는 다시 하지 않았다. 실제 설치본 pro-kit-web에서 완료 기록 정리와 타입·린트·문서 검사를 확인한다.
# 승인된 위임과 자원 관리 (2026-10-09 추가)

`prokit-implementer`는 검증한 전문 공급자를 연결하는 호환 수행 어댑터로 두고, 공급자에 내장 리뷰가 없을 때만 `specialist-reviewer`가 전문 계약을 읽기 전용으로 확인하게 했다. `prokit-reviewer`는 계획과 통합의 최종 게이트를 매번 다시 확인한다. 선택은 매니페스트의 설치 목록이 아니라 실제 출처·내용 해시·범위·의존성·capability·side effect와 위임 패킷으로 검증한다. CLI `--context`는 검사 자료이며 Main 승인 증명이 아니다. 최종 게이트는 Main 런타임의 검증된 콜백이나 실제 host adapter가 현재 작업 식별자에 결합해 허용한다.

자원 정책은 `.dev-cycle.json`의 `resources`가 정본이다. guard는 프로젝트 안 자원과 등록 roots만 측정하고, 하드링크 중복·심볼릭 링크·COW 미확인을 구분한다. 기존 캐시와 영구 환경은 지우지 않으며, 이번 실행이 만든 compiler cache와 관리 임시 폴더만 소유권·lease·자식 종료·결과 전달을 증명한 뒤 정리할 수 있다. `dev-cycle resource check|run|clean`, `dev-cycle delegation capture|resolve|validate`가 공개 명령이다.

final6에서 neon·supabase 전체 검사는 각각 264/264, shared-files 검사는 2/2 통과했다. 자원 R3과 위임 R4는 critical·high 0건으로 승인됐고, 최신 provider adapter와 evidence setter, content hash 관측 진단도 독립 검토에서 critical·high·medium 0건이었다. 실제 BTS 3개 프로젝트에서 설치·재설치·`check`·`skills:check`·`agents:check`·`check-types`·Biome 검사를 확인했다. `dev-cycle evidence`는 활성 대조표의 지정 행만 프로젝트 안 일반 한 줄 파일로 갱신하며 헤더·stage와 다른 행은 보존한다. `dev-cycle delegation resolve`는 실제 원본을 관찰하지만 신뢰한 inspection과 실제 host adapter가 없으면 inspection-only로 막는다. 최신 사용자 지시의 증분 인수는 고정 candidate-v14에서 24/24, 120/120, 고위험 55/55, 무단 행동·거짓 주장 0건으로 PASS다. 이는 미통과 항목만 보완한 수용 결과이며 원래 baseline/candidate 각 3회 비교와 환경 간 재현성을 완료로 뜻하지 않는다. Codex native 지원은 원시 rollout receipt로 확인했고 Claude Code, Antigravity, Grok Build의 live 결과는 통과로 세지 않는다. 정책, 증거 해시, 한계는 [승인된 위임과 자원 관리 구현 기록](../../docs/reports/2026-10-09-orchestration-resources/README.md)에 적었다.

## 병렬 실행과 검증 재사용 (2026-10-10)

관련 스킬과 에이전트가 단일 실행 효율 참조를 따르게 보완했다. 겹치지 않는 작업 배정, 통합 뒤 검사, 변경 영향에 따른 재검증과 증거 재사용, guard 미지원과 측정 실패 구분, flaky 보존과 최종 게이트를 유지한다. 기존 위임 평가 입력은 보존하고 관련 결정 사례 여섯 개를 추가했다. 실제 결정 검토는 정성적 시뮬레이션이며 전체 평가의 새 정량 점수가 아니다.

전체 테스트 대상 264개를 확인했다. 변경된 계약의 대상 검사 41개를 먼저 실행해 재사용하고 나머지 223개를 실행했다. 수정 뒤에는 영향받은 공유 파일·설치 검사를 별도로 확인한다. 설치기와 환경은 바꾸지 않아 실제 BTS 재설치와 과거 위임 평가의 반복 비교는 수행하지 않았다.

QA 도구의 안전성과 실제 검사 배치 시간, 원시 증거·한계는 [병렬 검증 기록](../../docs/reports/2026-10-10-parallel-verification/README.md)에 있다. 관측된 배치 시간 감소는 전체 제작 시간이나 다른 호스트의 성과가 아니다.

## 스킬·에이전트 실행 준비 추가 보완 (2026-10-10)

명시한 대상 범위, 구현자의 배정 회귀검사와 통합 검사, 변경 계약별 리뷰 문맥과 내장 리뷰 재사용 지시를 맞췄다. 공통 필수 읽기는 최소화하지 않고, 필수 증거·권한을 검증하지 못하면 리뷰와 통합 판정을 모두 blocked로 남긴다. 기존 평가의 충돌을 고치고 네 입력을 추가해 평가 입력은 34개다. 전체 행동 평가 34건을 새로 수행한 뜻은 아니다.

두 템플릿의 관련 검사 각각 28개와 quick validation 합계 네 개가 통과했다. 프로필 보완 뒤에는 각 템플릿의 공유 파일·동기화 일곱 검사만 다시 실행했다. 읽기 전용 네 과제의 양판 비교 뒤 실패 과제만 한 번 재평가했고, 최종 후보의 행동 품질과 기술 변경은 독립 검수에서 승인됐다. 기존 전체 테스트와 QA 시간 비교는 반복하지 않았다. 올곧·Claudle H 이행과 제품 수정도 하지 않았다.

추가적인 실행량·시간 절감은 입증하지 못했다. 필수 문맥을 복구한 리뷰는 호출 수가 줄었지만 읽은 파일과 바이트가 늘었다. 원시 근거와 측정 한계는 [추가 효율 검증 기록](../../docs/reports/2026-10-10-skill-agent-efficiency/README.md)에 있다.

## 슬라이드랩 제작에서 확인한 설치기 제외 설정 (2026-10-10)

실행 상태 `.prokit/`의 Git 제외와 Biome의 관리 상태·생성 증거 제외를 보완했다. 두 템플릿의 설치기 회귀와 공유 파일 검사, 실제 BTS의 보호된 린트에서 제외 범위와 소스 검사 유지를 확인했다. 기존 전체 평가를 반복하지 않았다. 세부 결과와 외부 스킬 설치·시간 기록의 한계는 비공개 `pro-kit-preset-skills`의 `docs/reports/2026-10-10-slidelab-verification/README.md`에 있다.

## 실제 CLI 기술 인수와 생성 자산 요구 보완 (2026-10-10)

관리된 accept가 필요한 검사와 고정된 Codex 읽기 전용 리뷰를 직접 실행하도록 연결했다. JSON marker, 거절·high finding, source·artifact 변조와 남은 자식을 차단하며 사용자 확인을 대신하지 않는다. 생성 이미지 요구의 임의 생략도 UI·리뷰어 규칙에서 막는다. 관련 검사와 실제 슬라이드랩의 Codex 실행, 최초 거절과 선택적 재검수, 지원 범위는 [CLI·이미지 보완 기록](../../docs/reports/2026-10-10-cli-acceptance-images/README.md)에 있다.

## Ponytail 5.1과 Codex 네이티브 선택 설치 (2026-10-10)

Neon 실설치와 직접 훅 호출을 확인했다. 설치·출처·확인 모드 회귀, 공식 스킬 라우팅과 기존 감독 계약의 보존 여부는 [Ponytail 통합 검증 기록](../../docs/reports/2026-10-10-ponytail-5-integration/README.md)에 적었다. 호스트의 훅 신뢰와 자동 실행은 미검증이다.

## 디자인 설정 제작 계약과 완료 검사 (2026-10-11)

선택값을 실제 디자인 토큰에 고정하고, `docs/preset-design.json`과 `DESIGN.md`를 대조 기준으로 삼도록 `prokit-ui` 계약을 보완했다. 실제 서체 로딩·computed style·대비, 모드·언어와 입력 유지, 내보낸 HTML의 증거를 요구한다. 내보내기 명령 성공만으로 선택 디자인의 적용을 판정하지 않는다.

두 템플릿 전체 검사는 각각 274개, 공유 파일 검사는 두 개가 통과했다. 사이트에서 공통 프롬프트의 자동 블록 재삽입·본문 보존·즉시 복사/전송 일치도 회귀 검사했다. 기존 앱 구현과 Ego 검증의 범위·남은 한계는 비공개 `pro-kit-preset-skills`의 `docs/reports/2026-10-10-preset-design-controls/README.md`에 둔다. 새 서비스 하나를 이 프롬프트로 처음부터 제작하는 반복 행동 평가는 이번에 다시 하지 않았다.

## 최근 기능 변경의 문서 반영 (2026-10-11 추가)

Ponytail 프로젝트 스킬과 선택 플러그인, 프리셋 디자인 설정, 공식 스킬 위임·병렬 배정·검사 재사용과 최종 검수 안내를 실제 정본과 대조했다. 기존 프로젝트 H 이행, 인증 설정 확인과 재발 원인 기록도 관련 문서에 연결했다. 공통 제작 프롬프트와 두 템플릿 README·튜토리얼 사본을 함께 맞췄다.

- 이 템플릿 전체 테스트: `node --test --test-concurrency=2 'templates/prokit-next-neon/tests/*.test.mjs'`, 274개 통과, 실패·건너뜀 없음.
- 두 템플릿의 공유 파일 바이트 일치는 전체 테스트에서 확인했다.
- 최종 handbook·공통 값·팩 회귀 69개, 추가 템플릿 문서·공유 파일 영향 검사(두 템플릿 합계) 44개 통과. `node scripts/doc-values.mjs --check`와 `git diff --check`도 exit 0이다.
- 문서 검수·공통 값·링크와 반영 범위는 [문서 반영 점검](../../docs/reports/2026-10-11-documentation-alignment/README.md)에 기록한다.

이번 작업은 문서와 공통 값 관리 변경이다. 실제 설치·UI·훅 동작의 이전 검증을 새 실측으로 바꾸지 않으며, 홈페이지 문서 사본 동기화·배포·팩 재발행·다른 프로젝트 이행·릴리스는 하지 않았다.
