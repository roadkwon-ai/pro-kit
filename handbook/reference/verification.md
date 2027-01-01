# 검증 결과

> 한눈에: 프로킷의 <!-- v:templates.count.ko -->두<!-- /v --> 템플릿은 **실제 프로젝트에 설치하고 같은 일을 시켜 보며 확인했어요.** 2판은 같은 기능을 하네스 없이, 1판으로, 2판으로 만들어 시간과 비용, 숨은 검사, 이름을 가린 심사로 견줬어요. 화면 프리셋 <!-- v:presets.screen.count -->14<!-- /v -->개는 링크와 버튼을 눌러 확인했어요.

## 2판을 잰 결과 (2027-01-02)

같은 일을 시켰을 때 걸린 시간과 결과예요. 1판은 v0.3.16이에요.

| 일 | 하네스 없음 | 1판 | 2판 |
|---|---|---|---|
| **신규 기능** 하나(DB, API, 화면) | 5.1분, 5.4분 | 32.1분, 41.7분, 46.9분 | **9.7분, 10.7분, 14.1분** |
| 비용 | $1.01, $1.14 | $19.87\~$25.07 | **$3.24, $3.32, $3.72** |
| 숨은 검사 26개 | 26, 25 | 모두 26 | **모두 26** |
| 이름을 가린 코드 심사(10점) | 6.1 | 7.3, 7.3 | **8.2, 8.3, 8.7** |
| **작은 화면 버그** 하나 | 72초, 77초 | 457초, 588초 | **75초, 79초, 127초** |
| **작지만 위험한 변경** 하나 | 100초, 105초 | 307초, 393초 | **249초, 299초, 479초** |
| 숨은 검사 8개 | 모두 8 | 7, 8 | **모두 8** |
| **새 화면** 하나(디자인 방향이 정해진 것) | 154초, 188초 | 재지 않음 | **405초, 448초, 580초** |
| 이름을 가린 화면 심사(10점) | 5.8, 5.9 | 재지 않음 | **7.2, 7.3, 7.8** |

- **큰 일은 1판보다 세 배쯤 빨라졌고 비용은 6분의 1이에요.** 표를 채우고 증거를 적고 같은 글을 되풀이해 읽던 시간이 없어졌어요.
- **작은 일은 작게 끝나요.** 위험하지 않은 버그에는 다른 에이전트를 부르지 않아요.
- **위험한 일은 작아도 깊게 봐요.** 27줄을 고쳤지만 코드를 읽는 눈과 써 보는 눈을 모두 불렀어요. 479초에는 도구가 멈춰 있던 120초가 들어 있고, 그 원인을 고친 뒤가 299초와 249초예요.
- **새 화면은 두세 배 더 걸리고 더 나아요.** 차이가 가장 큰 항목은 “이 서비스만의 모습”이에요(6\~8점 대 3점). 찍은 화면을 디자이너의 눈으로 보게 한 것이 달랐어요.
- **하네스 없이 하면 가장 빨라요.** 작은 일은 결과도 같았어요. 큰 일에서는 더블클릭하면 신청이 취소되는 결함이 남았고, 심사에서 중간 크기 결함이 세네 개씩 나왔어요. 하네스는 일이 크거나 위험할수록 값을 해요.

## 어떻게 쟀나요

- **같은 바탕에서 시작했어요.** 새로 만든 작은 앱에 하네스만 바꿔 얹고, 글자 하나까지 같은 요청을 보냈어요. 중간에 사람이 답하지 않았어요.
- **시간과 비용**은 요청을 보낸 때부터 확인해 달라는 보고가 나올 때까지예요. 비용은 도구가 알려 준 API 환산값이에요.
- **숨은 검사**는 에이전트에게 알려 주지 않은 브라우저 검사예요. 둘이 동시에 마지막 자리를 신청하기, 늦게 온 답, 로그인 풀림 같은 것을 실제로 해 봐요.
- **이름을 가린 심사**는 누가 만들었는지 모르는 심사자 셋이 코드나 화면을 따로 채점한 평균이에요.

> [!NOTE]
> 과제마다 두세 번씩만 쟀고, Claude Code(Opus 5.6)로 neon 템플릿에서만 쟀어요. 같은 일도 실행마다 시간이 달라요. Codex, Antigravity, Grok Build에서는 같은 과제를 끝까지 돌려 보지 않았어요.

잰 방법과 원래 값, 재면서 찾아 고친 것은 [2판 측정 보고서](../../docs/reports/2027-01-02-harness-v2/README.md)에 있어요.

## 그 밖에 확인한 것

| 확인 | 무엇을 봤나요 | 기록 |
|---|---|---|
| 단위 테스트 | 확인 명령, 훅, 계획과 루프, 비밀값 검사, 설치기, 새 판으로 올리기, 스킬과 문서 규칙. <!-- v:templates.count.ko -->두<!-- /v --> 템플릿의 공유 파일이 바이트까지 같은지도 봐요 | 템플릿의 `tests/` |
| 스킬 평가 | 스킬 여섯 개의 요청 26개를 실제 대화로 돌리고, 다른 대화가 기대 항목 113개를 채점했어요. 110개를 지켰어요 | [neon](../../templates/prokit-next-neon/VERIFICATION.md#하네스-2판-2027-01-02) |
| 설치 | 실제 Better-T-Stack 프로젝트에 설치해 종료 코드, 설치된 스킬 수, 두 번 실행해도 바뀌지 않는지, 타입 검사를 확인 | [neon](../../templates/prokit-next-neon/VERIFICATION.md#fixture-설치) · [supabase](../../templates/prokit-next-supabase/VERIFICATION.md#fixture-설치-스킬-실제-설치) |
| DB | 실제 Neon DB와 로컬 Supabase DB(RLS)에서 마이그레이션과 두 계정 격리를 확인 | [neon](../../templates/prokit-next-neon/VERIFICATION.md#실제-neon-db-e2e-task-14) · [supabase](../../templates/prokit-next-supabase/VERIFICATION.md#로컬-supabase-db와-rls-podman) |
| 두뇌와 UI 스킬 | 고른 것만 설치하고 바꾸면 이전 것을 정리하는지, 설치 12개 구성과 9단계 전환이 모두 되는지 | [두뇌](../../templates/prokit-next-neon/VERIFICATION.md#두뇌과설계-방지-스킬-선택-설치-2026-10-20) · [전환](../../templates/prokit-next-neon/VERIFICATION.md#고른-스킬-실사용-검수와-자유로운-전환-2026-10-27) · [UI 스킬](../../templates/prokit-next-neon/VERIFICATION.md#ui-스킬을-골라-바꾸기-hallmark-기본-ai-중간-전환-2026-11-02) |
| 프로젝트 유형별 도입 | 새·초기·운영 중·전환 프로젝트에 들이는 흐름과 `--adopt` | [neon](../../templates/prokit-next-neon/VERIFICATION.md#프로젝트-유형별-도입-두뇌-확장-task-게이트-2026-10-22) |
| DESIGN.md 효과 | `DESIGN.md`가 있을 때와 브랜드 이름과 대표 색만 줬을 때의 디자인 일치율 | [neon](../../templates/prokit-next-neon/VERIFICATION.md#designmd-효과-측정-2026-09-30-추가) |

단위 테스트와 스킬 평가를 뺀 나머지는 1판에서 확인한 기록이에요. 설치기와 스킬 구성은 2판에서도 같은 방식으로 움직여요. 아직 확인하지 못한 항목은 각 기록의 “미검증 항목” 절에 있어요([neon](../../templates/prokit-next-neon/VERIFICATION.md#미검증-항목) · [supabase](../../templates/prokit-next-supabase/VERIFICATION.md#미검증-항목)).

## 스킬이 있을 때와 없을 때

프로킷 1판에서 같은 요청 <!-- v:eval.requests -->13<!-- /v -->개를 스킬이 있을 때와 없을 때로 나눠 에이전트(Sonnet 5)에게 맡기고, 체크 항목 <!-- v:eval.checks -->52<!-- /v -->개로 채점했어요. 채점은 Opus 5.5가 했어요. neon 템플릿의 첫 측정이에요. **여섯 스킬 모두 스킬이 있을 때 점수가 더 높았어요.**

| 스킬 | 요청 (체크 항목) | 스킬 있음 | 스킬 없음 |
|---|---|---|---|
| `prokit-dev-cycle` | 3 (14) | <!-- v:eval.dev-cycle.with -->93<!-- /v -->% | <!-- v:eval.dev-cycle.without -->27<!-- /v -->% |
| `prokit-api` | 2 (8) | <!-- v:eval.api.with -->100<!-- /v -->% | <!-- v:eval.api.without -->56<!-- /v -->% |
| `prokit-db` | 2 (7) | <!-- v:eval.db.with -->100<!-- /v -->% | <!-- v:eval.db.without -->38<!-- /v -->% |
| `prokit-web` | 2 (8) | <!-- v:eval.web.with -->88<!-- /v -->% | <!-- v:eval.web.without -->62<!-- /v -->% |
| `prokit-ui` | 2 (8) | <!-- v:eval.ui.with -->100<!-- /v -->% | <!-- v:eval.ui.without -->12<!-- /v -->% |
| `prokit-verify` | 2 (7) | <!-- v:eval.verify.with -->100<!-- /v -->% | <!-- v:eval.verify.without -->71<!-- /v -->% |

아래 그래프는 위 표의 값을 막대로 그린 거예요.

<!-- b:skill-effect-chart -->
```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#2a78d6, #8c929b"}}}}%%
xychart-beta
  accTitle: 스킬 효과
  accDescr: 여섯 분야의 규칙 준수율을 스킬 있을 때와 없을 때로 견줘요. 여섯 분야 모두 스킬이 있을 때 더 높아요.
  title "규칙 준수율, 스킬 있음(파랑)과 스킬 없음(회색) (%)"
  x-axis ["dev-cycle", "api", "db", "web", "ui", "verify"]
  y-axis "%" 0 --> 100
  bar [93, 100, 100, 88, 100, 100]
  bar [27, 56, 38, 62, 12, 71]
```
<!-- /b -->

> [!NOTE]
> 체크 항목은 프로킷의 규칙(증거, 데이터 주인 확인, 마이그레이션 순서, 설계 확인)을 지켰는지 봐요. 일반적인 코드 품질 점수가 아니에요.

이 값은 1판의 스킬을 잰 거라 2판의 점수가 아니에요. 2판에서 `prokit-verify`는 없어지고 그 일을 `check` 명령이 해요. 측정 방법과 실패 사례는 [neon 검증 기록](../../templates/prokit-next-neon/VERIFICATION.md#스킬-동작-eval-skill-creator-표준-절차)과 [supabase 검증 기록](../../templates/prokit-next-supabase/VERIFICATION.md#bts-스킬-구성-검수-2026-09-27-추가)에 있어요. supabase의 DB 스킬은 `AGENTS.md`에 같은 보안 규칙이 있어서, 없을 때 점수가 더 높았어요.

## 실제 에이전트 세션 시험 (2026-10-22)

프로킷 1판의 기록이에요. **프로젝트 유형별 도입과 진행 계획을 실제 에이전트 세션으로 시험했어요.** 질문에는 사용자 역할 모델이 답했고, 독립 에이전트가 대화, 도구 호출 기록, git 상태로 채점했어요. 기록 전체는 [neon 검증 기록](../../templates/prokit-next-neon/VERIFICATION.md#실제-프로젝트-시험-prokit-init과-정밀-분석진행-계획-2026-10-22-추가)에 있어요.

| 시험 | 결과 |
|---|---|
| `prokit-init` 시나리오 12개(새 프로젝트, 초기, 운영 중, 일반 Next.js, 전환 등) | 64/64. 원본 자료와 기존 코드가 그대로인 것을 해시와 git 이력으로 확인했어요 |
| 프로젝트 세션 9개(정밀 분석, 진행 계획, Task 라운드, 두뇌 바꾸기) | 49/53. 실패 4개는 고친 뒤 다시 돌려 통과했어요 |
| Claude Code, 고친 판 다시 시험 3개 | 23/23 |
| Codex(Codex CLI 0.163) 전환 프로젝트 | CX1 9/10, 고친 뒤 CX2 10/10 |
| Antigravity(Antigravity CLI 1.4.5, `gemini-3.8-flash-high`) 같은 전환 프로젝트 | AG1 5/10, AG2 7/10, AG3 10/10, 문구를 고친 뒤 AG4 7/10, 확인 지문을 넣은 뒤 AG8 10/10. 계획 전 급한 수정(AG5 7/10, 고친 뒤 AG9)도 돌렸어요 |

Codex와 Antigravity에서는 메인 대화를 리뷰 에이전트에게 모두 넘기거나, 계획을 보기 전에 받은 “진행해”로 확인을 대신하는 문제가 나왔어요. 2판은 사용자가 실제로 한 말을 명령이 대조해서 막아요. Grok Build는 무료 사용량 한도 때문에 끝까지 확인하지 못했어요([지원하는 에이전트](../start/supported-agents.md)).

## 자세히

### 화면 프리셋

화면 프리셋 <!-- v:presets.screen.count -->14<!-- /v -->개(랜딩페이지 <!-- v:presets.landing.count -->9<!-- /v -->개, 앱 화면 <!-- v:presets.app.count -->5<!-- /v -->개)의 화면을 확인했어요. 슬라이드랩과 스피커 포트폴리오의 전체 제작 시간·비용·critique 점수는 미측정이에요. 마루빌드와 pliko는 전체 제작 시간·비용을 재지 않았고, critique 점수는 마지막 수정본이 아니라 그 앞 판의 점수예요. 윤슬당한의원은 추천·comp 없이 원본 사이트를 직접 실측해 만들었고, 전체 제작 시간·비용은 싣지 않았으며, critique 점수는 그 뒤 고친 판을 다시 채점하지 않은 점수예요. 아래 추천·comp·비용 기록은 이 다섯 프리셋을 제외한 기존 프리셋의 기록이에요. 자세한 범위는 [슬라이드랩 제작 기록](../../tutorials/samples/slidelab.md#시간과-비용), [스피커 포트폴리오 제작 기록](../../tutorials/samples/speaker-portfolio.md#시간과-비용), [마루빌드 제작 기록](../../tutorials/samples/marubuild.md#시간과-비용), [pliko 제작 기록](../../tutorials/samples/pliko.md#시간과-비용), [윤슬당한의원 제작 기록](../../tutorials/samples/yunseul.md#시간과-비용)을 확인하세요. 클론 코딩 프리셋 <!-- v:presets.clone.count -->2<!-- /v -->개는 이 측정 밖이에요.

| 항목 | 결과 |
|---|---|
| 페이지 | 프리셋당 <!-- v:presets.screen.pages.range -->1\~22<!-- /v -->개, 올곧 프리셋은 <!-- v:preset.olgot.pages -->203<!-- /v -->개(<!-- v:preset.olgot.pageTypes -->48<!-- /v -->종), 모두 <!-- v:presets.screen.pages -->373<!-- /v -->개. 링크와 버튼은 모두 실제 페이지나 동작으로 이어지고, 404나 “준비 중” 페이지는 없어요 |
| 확인 | 공개 주소와 같은 하위 경로로 정적 HTML을 띄우고 페이지의 링크와 버튼을 눌렀어요. 404, 콘솔 오류, 반응 없는 버튼 모두 0이에요. 마루빌드는 처음 공개 때 쇼룸 데모 쪽에서 나온 2건(아이콘 링크가 없어 `/favicon.ico` 자동 요청이 404, “그룹 30회권” 카드가 선택 상태를 보조기기에 알리지 않음)을 고친 뒤 다시 쟀어요 |
| critique (40점 만점) | <!-- v:presets.design.critique.list -->윤슬당한의원 36, 제철상자 35, 하루공부 33, PACECREW 31, 고루 30, 올곧 30, 울림 29, AFTERGLOW 29, 스피커 포트폴리오 29, 핏슬롯 28, Uptrail 28, 슬라이드랩 28, 마루빌드 28, pliko 27<!-- /v -->. 마루빌드와 pliko를 뺀 프리셋은 P0·P1을 모두 고쳤어요 |
| 추천 | 1위는 <!-- v:presets.design.first.summary -->Refero Styles 6개, awesome-design-md 2개<!-- /v -->예요. 이전 판과 같은 계열(토스, Sequel 등)은 에이전트가 먼저 후보에서 뺐어요. 올곧 프리셋은 추천 없이 입시학원 사이트 한 곳을 실측해 만든 `DESIGN.md`를 썼어요 |
| comp | gpt-image-2.5-flare로 그렸어요. 첫 화면은 방향 comp 3장 중에서 골랐고, 나머지 페이지는 고른 comp를 참고로 페이지마다 한 장씩 그렸어요. 올곧 프리셋은 첫 화면 comp 3장만 ChatGPT로 로그인한 Codex(`gpt-image` 스킬)로 그렸어요 |
| 시각 자산 | 서체는 프리셋 <!-- v:presets.screen.count -->14<!-- /v -->개 모두 파일로 받아 프로젝트에 직접 넣었어요(자체 호스팅: Pretendard, Wanted Sans, SUIT, JetBrains Mono, Black Han Sans, Hahmlet, Paperlogy, Outfit, Noto Sans KR, MaruBuri). 사진과 일러스트는 AI로 만들었고, 아이콘은 lucide예요. 사람이 나오는 사진은 원본 크기로 팔다리와 손을 확인해 이상한 사진을 다시 만들었어요. 모션은 마루빌드를 뺀 프리셋 모두 reduced-motion(움직임 줄이기) 설정에서 꺼져요. 마루빌드의 움직임 줄이기는 확인하지 않았어요 |
| 비용 (추천부터 모든 페이지 확인까지) | 에이전트 비용은 프리셋당 $68\~$181, 모두 약 $1,090예요(중간에 작업공간을 기록으로 되살린 세션 포함). OpenAI 이미지 비용은 따로 청구돼요 |

클론 코딩까지 프리셋 <!-- v:presets.count -->16<!-- /v -->개는 [프로킷 사이트](https://prokit.highvalue.kr/)에서 모든 페이지를 열어 볼 수 있어요.

### 측정 보고서

- [2판 측정](../../docs/reports/2027-01-02-harness-v2/README.md)
- [실제 CLI 기술 인수와 생성 이미지 보완](../../docs/reports/2026-10-10-cli-acceptance-images/README.md): 연결·차단 검사와 실제 Codex 리뷰, 이미지 생성·선택적 재검수를 기록했어요.
- [스킬 연결 점검 보고서](../../docs/reports/2026-09-30-skill-wiring-check.html)
- [Codex 검수 보고서](../../docs/reports/2026-09-30-codex-skill-wiring-check.html)
- [DESIGN.md 효과 측정 보고서](../../docs/reports/2026-09-30-design-md-effect.html)

GitHub에서는 HTML 원문이 그대로 보이니 내려받아 브라우저로 열어 보세요. claude.ai 게시본은 [스킬 연결 점검](https://claude.ai/artifact/BHpjS12NRAzY36xBxbArBN)과 [DESIGN.md 효과 측정](https://claude.ai/artifact/2tp355rbvt6QC2dBbfBHzb)이고, DESIGN.md 쪽은 공유받은 계정만 열려요.

## 관련 문서

- [공식 스킬과 연결](../skills/official-skills.md)
- [DESIGN.md](../design/design-md.md)
- [prokit 스킬 <!-- v:prokit.skills.count -->9<!-- /v -->개](../skills/prokit-skills.md)
