<p align="center"><a href="https://prokit.highvalue.kr/"><img src="docs/assets/brand/banner.png" alt="프로킷. AI 시대, 누구나 프로처럼." width="840"></a></p>

<h1 align="center">pro-kit</h1>

<p align="center"><strong>Better-T-Stack Next.js 개발 스타터 키트</strong></p>

<p align="center">
  <em>개발을 몰라도, AI로 처음 만들어 봐도 괜찮습니다. 전문 개발자처럼 튼튼한 앱을 만들 수 있습니다.</em>
</p>

<p align="center">
  <a href="https://prokit.highvalue.kr/"><strong>프로킷 사이트 보기 →</strong></a><br>
  <sub>이 키트로 만든 사이트 <!-- v:presets.count -->16<!-- /v -->개를 모든 페이지까지 열어 볼 수 있습니다.</sub>
</p>

<p align="center">
  <a href="https://github.com/roadkwon-ai/pro-kit/releases"><img src="https://img.shields.io/github/v/release/roadkwon-ai/pro-kit?style=flat-square&color=111111&label=release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-111111?style=flat-square" alt="MIT License"></a>
  <a href="https://www.better-t-stack.dev/"><img src="https://img.shields.io/badge/Better--T--Stack-latest-111111?style=flat-square" alt="Better-T-Stack latest"></a>
  <img src="https://img.shields.io/badge/Next.js-App%20Router-111111?style=flat-square" alt="Next.js App Router">
  <img src="https://img.shields.io/badge/stack-oRPC%20%C2%B7%20Better%20Auth%20%C2%B7%20Drizzle-111111?style=flat-square" alt="oRPC, Better Auth, Drizzle">
  <img src="https://img.shields.io/badge/DB-Neon%20%C2%B7%20Supabase-111111?style=flat-square" alt="Neon, Supabase">
  <img src="https://img.shields.io/badge/agents-Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Antigravity%20%C2%B7%20Grok%20Build-111111?style=flat-square" alt="Claude Code, Codex, Antigravity, Grok Build">
  <img src="https://img.shields.io/badge/node-%E2%89%A522.20-111111?style=flat-square" alt="Node 22.20 이상">
</p>

> **사용 전에**: 프로킷 자체 코드·스킬·문서는 [MIT License](LICENSE)로 제공합니다. 상업적 이용, 유료 고객 개발, 수정·재판매와 비공개 제품 개발을 허용하며, 재배포할 때 저작권 표시와 허가문을 함께 유지해야 합니다. 외부 스킬에는 [원래 조건](THIRD_PARTY_NOTICES.md)이 적용됩니다.

<p align="center">
  <strong>기획부터 배포까지 &middot; 기존 프로젝트 도입·전환 &middot; 템플릿 <!-- v:templates.count -->2<!-- /v -->종 &middot; 프로젝트 스킬 <!-- v:prokit.skills.count -->9<!-- /v -->개 &middot; 리뷰·사용·디자인·분석 에이전트 <!-- v:prokit.agents.count -->4<!-- /v -->개 &middot; 일마다 깊이가 달라지는 확인 &middot; 디자인 스타일 추천·DESIGN.md &middot; 공식 스킬 최신판 자동 설치 &middot; Vercel 배포</strong>
</p>

<p align="center">
  <a href="#프로킷이란">프로킷이란</a> &middot;
  <a href="#프로킷은-이렇게-일합니다">일하는 방식</a> &middot;
  <a href="#빠른-시작">빠른 시작</a> &middot;
  <a href="#만들어-본-예시">만들어 본 예시</a> &middot;
  <a href="#얼마나-걸리고-얼마-드나요">시간과 비용</a> &middot;
  <a href="#템플릿-두-개">템플릿</a> &middot;
  <a href="#지원하는-에이전트">지원하는 에이전트</a> &middot;
  <a href="#이미-만든-프로젝트-업데이트">업데이트</a> &middot;
  <a href="#옛-저장소에서-받았다면">옛 저장소</a> &middot;
  <a href="#문서-지도">문서</a> &middot;
  <a href="#라이선스">라이선스</a>
</p>

---

## 프로킷이란
AI 코딩 에이전트가 일할 개발 환경을 프로젝트에 설치하는 생성기입니다. 새 프로젝트는 한두 문장의 설명만 있으면 만듭니다. PRD가 있으면 그것으로 설정을 추천하고, 없으면 만든 뒤 에이전트가 물어 가며 함께 씁니다. 이미 진행하던 프로젝트(기획 자료와 프로토타입만 있는 초기 프로젝트, 운영 중인 Next.js, 다른 언어에서 Next.js로 옮길 서비스)는 먼저 분석한 뒤 맞는 설정을 추천하고, 동의를 받아 적용합니다. 에이전트가 요구사항 정리, 직접 실행해 확인, 독립 리뷰, 비밀값 관리 같은 전문 개발자의 순서를 지키며 일하게 하고, 사용자는 "할 일에 마감일 붙여줘"처럼 평소 말로 요청하고 확인 질문에 답하면 됩니다. <!-- v:templates.count.ko -->두<!-- /v --> 템플릿 모두 실제로 설치해 확인했고, 결과는 [검증 결과](handbook/reference/verification.md)에 있습니다.

에이전트 하나가 코드를 직접 쓰고, 기계가 볼 수 있는 것은 명령 하나가 모두 확인하고, 판단이 필요한 것만 다른 에이전트가 봅니다. 작은 수정은 빠르게 끝나고, 위험한 변경은 작아도 반드시 한 번 더 봅니다([하네스 엔지니어링](handbook/concepts/harness.md)).

더 알아보기: [프로킷이란](handbook/start/what-is-prokit.md) · [이런 분께 추천해요](handbook/start/who-is-it-for.md) · [처음 한 시간](handbook/start/first-hour.md) · [처음 보는 용어](tutorials/reference/glossary.md)

## 프로킷은 이렇게 일합니다
이 저장소는 생성기입니다. [Better-T-Stack](handbook/templates/what-it-adds.md#better-t-stack이란)이 만든 앱 뼈대(Next.js, oRPC, Better Auth, Drizzle 모노레포)에 아래 하네스를 설치하고, 개발은 그렇게 만든 새 프로젝트 폴더에서 합니다([폴더 구조](handbook/reference/project-structure.md)).

시작할 때는 에이전트가 먼저 어떤 프로젝트인지 점검합니다. 아직 코드가 없으면 새 프로젝트, 기획 자료나 프로토타입만 있으면 초기 프로젝트, 운영 중인 Next.js면 운영 중 도입, 다른 언어로 만든 서비스면 전환입니다. 새 프로젝트는 만들 것의 설명이나 PRD로, 기존 프로젝트는 폴더를 읽기만 하는 초기 분석으로 설정을 추천하고, 기존 프로젝트는 동의를 받은 뒤 적용합니다([기존 프로젝트에 도입하기](handbook/start/adopt.md)). 일 하나는 이렇게 흘러갑니다([일 하나가 끝나기까지](handbook/concepts/dev-cycle.md)).

```mermaid
flowchart LR
  A["요청"] --> B["읽고 정하기"] --> C["만들기"] --> D["기계 확인<br/>check 하나"]
  D -.->|크거나 위험하면| E["다른 에이전트의 눈<br/>한 번에 함께"]
  E -.-> C
  D --> F["내 확인"]
  F -.->|말하면| G["커밋 · 배포"]
```

큰 일은 기획과 Task 계획부터 세우고, Task마다 이 순서를 돕니다. 끝날 때까지 이어서 돌리거나 자는 동안 돌릴 수도 있습니다([기획과 진행 계획](handbook/concepts/project-plan.md), [루프](handbook/concepts/loops.md)).

| 하네스를 이루는 것 | 하는 일 |
|---|---|
| 진입 문서 | `AGENTS.md` 한 쪽에 일하는 순서와 늘 지킬 규칙이 있습니다. 용어집과 프로젝트 소개를 함께 읽어 새 세션도 이어서 일합니다 |
| 기계 확인 | `pnpm dev-cycle check` 하나가 포맷, 타입, 린트, 빌드, 테스트, 비밀값, 바뀐 화면의 사진과 측정, 사용 시나리오를 함께 봅니다. 무엇이 모자란지와 다음에 할 일을 한 줄로 알려 줍니다. [기계 확인과 사용자 확인](handbook/concepts/audit-and-confirm.md) |
| 다른 에이전트의 눈 | 코드를 읽는 눈, 앱을 써 보는 눈, 화면을 보는 눈, 기존 프로젝트를 분석하는 눈 <!-- v:prokit.agents.count -->4<!-- /v -->개가 있습니다. 바뀐 코드가 크거나 위험할 때만 부릅니다. 만든 에이전트는 자기 것을 심사하지 않습니다. [글쓴이 하나와 남의 눈](handbook/concepts/agent-roles.md) |
| 필요할 때 여는 스킬 | 기획과 계획, 새 화면, 로그인, DB, 배포처럼 가끔 하는 일의 방법은 전용 스킬 <!-- v:prokit.skills.count -->9<!-- /v -->개에 있습니다. 도구 제작사의 공식 스킬도 설치합니다. [prokit 스킬](handbook/skills/prokit-skills.md) · [공식 스킬과 연결](handbook/skills/official-skills.md) |
| 훅 | 세션을 열 때 지금 상태를 알려 주고, 확인하지 않은 채 끝내거나 커밋하는 것을 막습니다. 사용자가 한 말을 남겨 확인을 지어내지 못하게 합니다. [하네스 엔지니어링](handbook/concepts/harness.md) |
| 루프 | 만들기, 남의 눈, Task, 되풀이되는 지적, 청소마다 멈추는 조건이 있습니다. 끝났는지는 에이전트의 말이 아니라 명령의 결과로 봅니다. [루프](handbook/concepts/loops.md) |

화면은 스타일 추천부터 `DESIGN.md`, 모든 페이지까지 [UI/UX 흐름](handbook/design/ui-flow.md)을 따르고, 배포는 요청할 때 내 컴퓨터의 Vercel CLI로 develop과 운영에 올리며 릴리스를 남깁니다([Vercel 배포와 되돌리기](handbook/deploy/vercel.md)). 전체 그림은 [하네스 엔지니어링](handbook/concepts/harness.md)에 있습니다.

프리셋 제작 프롬프트에 고른 서체·색상·모드·언어를 반영하고, 실제 서비스에는 선택한 디자인을 고정합니다([프리셋 디자인 설정](handbook/design/ui-flow.md#프리셋)). 두뇌(진행을 주도하는 스킬 묶음)는 하나를 권하되 여럿을 함께 쓸 수 있고(OpenSpec, Spec Kit, Compound Engineering 포함), 과설계 방지 스킬(ponytail 추천)은 하나를 고르거나 고르지 않습니다. 화면 디자인 단계를 맡는 UI 스킬은 impeccable(기본)과 hallmark 중에서 고르고, 고르지 않으면 기본 AI가 만듭니다. 이 선택은 진행 중에 바꾸거나 더하거나 뺄 수도 있으며, 고르는 법은 [두뇌와 선택 스킬](handbook/skills/brains.md), ponytail의 일회성 검토 방법은 [공식 스킬과 연결](handbook/skills/official-skills.md#ponytail-사용하기)에 있습니다.

그냥 AI에게 맡길 때와 이렇게 다릅니다.

- 작은 수정은 빠르게 끝나고, 한 줄이어도 위험한 변경은 다른 에이전트가 봅니다. 깊이는 에이전트의 판단이 아니라 바뀐 코드가 정합니다.
- 테스트와 화면 검사를 실제로 돌리지 않으면 끝났다고 하지 않습니다.
- 마지막 확인은 내가 실제로 한 말로만 받습니다. 커밋, push, 배포는 내가 말할 때만 합니다.
- 비밀값은 커밋과 배포에서 걸러 내고, 운영 DB는 요청할 때만 마이그레이션 파일로 바꿉니다.

전체 비교는 [그냥 AI에게 맡길 때와 다른 점](handbook/start/what-is-prokit.md#그냥-ai에게-맡길-때와-다른-점)에 있습니다.

## 빠른 시작
> **PRD가 없어도 시작할 수 있습니다.** 무엇을 만들고 싶은지 한두 문장이면 프로젝트를 만들고, 첫 세션에서 에이전트가 물어 가며 PRD를 함께 씁니다. PRD가 있으면 파일이나 글로 주세요. 그것으로 스킬 구성을 추천합니다([PRD 정하기](handbook/start/prd.md)).

준비물은 Node <!-- v:node.min -->22.20<!-- /v --> 이상(<!-- v:node.recommended -->24<!-- /v --> 권장), pnpm, git입니다. 서비스를 만들려면 컨테이너 엔진(Podman 또는 Docker)이 더 필요하고, supabase는 Supabase CLI <!-- v:supabaseCli.min -->2.117<!-- /v --> 이상도 필요합니다([준비물](handbook/start/requirements.md)). Windows는 WSL2의 Ubuntu에서 엽니다. 이 폴더에서 에이전트를 열고 요청합니다. 에이전트마다 여는 명령은 [지원하는 에이전트](handbook/start/supported-agents.md)에 있습니다.

```bash
cd pro-kit
claude
```

pro-kit 폴더가 아직 없으면 `git clone https://github.com/roadkwon-ai/pro-kit`로 받거나, 아래 "화면만 만들기"처럼 작업 폴더에서 연 에이전트에게 받기부터 맡깁니다. 처음 열 때 나오는 질문(폴더 신뢰, 명령 허락, 스킬 고르기)과 첫 요청부터 확인까지의 순서는 [처음 한 시간](handbook/start/first-hour.md)에 있습니다.

### 화면만 만들기 (DB 없이)
코드를 몰라도 됩니다. 작업 폴더(예: `~/projects`)에서 에이전트를 열고 프롬프트 하나를 보내면, 이 저장소를 받는 일부터 화면 만들기와 HTML 내보내기까지 이어집니다.

> https://github.com/roadkwon-ai/pro-kit 을 이 폴더에 받고, 그 안의 AGENTS.md대로 화면만 만들 프로젝트를 pro-kit 옆에 living 폴더로 만들어줘. DB는 쓰지 않아. 없는 준비물은 설치해줘. 같이 사는 사람들이 함께 쓴 생활비를 적고, 월말에 누가 누구에게 얼마를 보내면 되는지 알려 주는 서비스를 만들고 싶어. 필요한 화면을 모두 예시 데이터로 만들어줘. 로그인이나 저장 같은 기능은 빼고 화면만 만들어. 시스템·라이트·다크 모드 전환과 한국어·영어 전환을 모든 페이지의 기본 기능으로 넣어줘. 화면 문구는 같은 키를 가진 두 언어의 번역 사전에서 관리하고, 전환해도 현재 페이지와 입력을 유지해줘. 개발 화면과 HTML로 내보낸 결과에서 모든 페이지의 전환과 상태 유지를 실제로 확인해줘. 디자인 스타일은 서비스에 어울리는 걸로 추천해주고, 다 만들면 HTML 파일로 내보내줘.

프롬프트에서 서비스를 설명한 문장이 PRD를 대신합니다. 끝에 "GitHub Pages에 배포해줘"나 "Vercel에 배포해줘"를 붙이면 인터넷에 올립니다. 나중에 "실제 서비스로 바꿀 거야"라고 하면 로컬 DB와 로그인·저장이 되는 개발로 이어집니다. 자세히: [빠른 시작: 화면만 만들기](handbook/start/quickstart-screens.md), 단계별 안내는 [튜토리얼](tutorials/README.md).

### 서비스 만들기 (로그인과 DB)
무엇을 만들지, DB 종류, 프로젝트 이름(영어 소문자와 하이픈)을 넣어 요청합니다. DB 종류를 빼면 에이전트가 차이를 설명하고 묻습니다. PRD가 있으면 경로를 함께 적고, 없으면 적지 않아도 됩니다. Claude Code에서는 `/prokit-init <만들 것이나 PRD 경로>`로 바로 불러도 됩니다.

> supabase 템플릿으로 my-app 프로젝트 만들어줘. PRD는 [~/Documents/my-app-prd.md]에 있어.

에이전트가 맞는 두뇌와 스킬 구성을 추천해 고르게 하고, 앱 뼈대를 만들어 템플릿을 설치한 뒤, 내 컴퓨터에 개발용 DB를 띄우고 첫 마이그레이션과 커밋까지 마칩니다. 프로젝트는 이 저장소 옆(`../my-app`)에 만들어지고, 원격 DB 연결, 배포, GitHub 올리기는 요청할 때만 합니다. 자세히: [빠른 시작: 서비스 만들기](handbook/start/quickstart-service.md). 완성된 프리셋을 되살려 시작하려면 [프리셋 팩으로 시작하기](handbook/start/quickstart-pack.md)를 봅니다.

### 기존 프로젝트에 도입하기
이미 진행하던 프로젝트도 들일 수 있습니다. 에이전트가 그 프로젝트를 읽기만 하며 분석하고, 맞는 설정을 추천한 뒤 동의를 받아 적용합니다. 동의하기 전에는 아무것도 바꾸지 않습니다.

> https://github.com/roadkwon-ai/pro-kit 을 이 폴더에 받고, 그 안의 AGENTS.md대로 [~/work/shop] 프로젝트에 프로킷을 적용해줘. [Next.js로 만들어 운영 중인 쇼핑몰이야.]

초기 프로젝트는 같은 폴더에 Next.js를 적용하고, 운영 중인 Next.js는 앱 코드를 두고 새 브랜치에 하네스만 설치하며, 다른 언어의 서비스는 새 폴더에 Next.js 프로젝트를 만들어 기능 단위로 옮깁니다. 적용한 뒤에는 새 세션에서 정밀 분석을 하고, 진행 계획을 Task로 나눠 하나씩 끝냅니다. 자세히: [기존 프로젝트에 도입하기](handbook/start/adopt.md), [기획과 진행 계획](handbook/concepts/project-plan.md).

### 만든 뒤: 새 프로젝트에서 개발하기
개발은 **새 프로젝트 폴더에서 연 새 세션**에서 합니다. 전용 스킬과 에이전트는 그 세션에서만 불러옵니다.

```bash
cd ../my-app
claude
```

"수업 예약 화면을 만들고 싶어. 기획부터 해줘"처럼 평소 말로 요청하면 됩니다. 에이전트가 결과를 바꾸는 것만 묻고, 만들고 확인한 뒤 해 볼 순서를 알려 줍니다. 작은 일은 바로 말하고, 큰 일은 "계획부터 세워줘"라고 하면 Task로 나눠 차례로 진행합니다. 예시 프롬프트는 [만든 뒤 개발하기](handbook/start/after-create.md), 요청 크기 고르기와 이어 갈 때 보낼 말은 [요청하고 이어 가는 법](handbook/start/ask-well.md), 일 하나가 실제로 어떻게 흘러가는지는 [일 하나 따라가 보기](handbook/concepts/round-example.md)에 있습니다. 직접 고쳐도 되는 파일은 [고쳐도 되는 파일](handbook/reference/what-to-edit.md), 처음 인터넷에 올리는 순서는 [처음 배포하기](handbook/deploy/first-deploy.md)에서 봅니다.

## 만들어 본 예시
프로킷으로 만든 사이트 중 대표 예시 4개입니다. 화면 예시는 사이트맵의 모든 페이지를 갖춰 링크와 버튼이 모두 동작하고 404나 "준비 중" 페이지가 없으며, 디자인 추천과 사이트맵은 에이전트가 낸 그대로이고 고르기와 수정 요청은 사용자가 직접 했습니다([만든 과정](handbook/design/ui-flow.md#프리셋), [검증 결과](handbook/reference/verification.md#화면-프리셋)).

<table>
<tr>
<td width="50%" valign="top"><a href="https://prokit.highvalue.kr/pro-kit/goru/"><img src="docs/assets/design-samples/goru.webp" alt="고루 9월 살림 홈 화면, 데스크톱과 모바일"></a><br><strong><!-- v:preset.goru.title -->고루<!-- /v --></strong> · <!-- v:preset.goru.kindLabel -->앱 화면<!-- /v --> · <!-- v:preset.goru.field -->공동 생활비 정산<!-- /v --> · 페이지 <!-- v:preset.goru.pages -->7<!-- /v -->개 · <a href="https://prokit.highvalue.kr/pro-kit/goru/">HTML</a> · <a href="tutorials/samples/goru.md">만들어 보기</a><br><sub>위 "화면만 만들기" 프롬프트와 같은 생활비 정산 컨셉으로 실제로 만든 앱</sub></td>
<td width="50%" valign="top"><a href="https://prokit.highvalue.kr/pro-kit/olgot/"><img src="docs/assets/design-samples/olgot.webp" alt="올곧 첫 화면, 데스크톱과 모바일"></a><br><strong><!-- v:preset.olgot.title -->올곧<!-- /v --></strong> · <!-- v:preset.olgot.kindLabel -->앱 화면<!-- /v --> · <!-- v:preset.olgot.field -->입시학원 수강 신청·상담<!-- /v --> · 페이지 <!-- v:preset.olgot.pages -->203<!-- /v -->개(<!-- v:preset.olgot.pageTypes -->48<!-- /v -->종) · <a href="https://prokit.highvalue.kr/pro-kit/olgot/">HTML</a> · <a href="tutorials/samples/olgot.md">만들어 보기</a><br><sub>이만큼 큰 사이트도 모든 페이지를 같은 흐름으로 만들고 검사합니다</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://prokit.highvalue.kr/pro-kit/pacecrew/"><img src="docs/assets/landing-samples/pacecrew.webp" alt="PACECREW 랜딩페이지 첫 화면, 데스크톱과 모바일"></a><br><strong><!-- v:preset.pacecrew.title -->PACECREW<!-- /v --></strong> · <!-- v:preset.pacecrew.kindLabel -->랜딩페이지<!-- /v --> · <!-- v:preset.pacecrew.field -->동네 러닝 크루 매칭<!-- /v --> · 페이지 <!-- v:preset.pacecrew.pages -->22<!-- /v -->개 · <a href="https://prokit.highvalue.kr/pro-kit/pacecrew/">HTML</a> · <a href="tutorials/samples/pacecrew.md">만들어 보기</a></td>
<td width="50%" valign="top"><a href="https://prokit.highvalue.kr/pro-kit/nextflix/"><img src="tutorials/01-nextflix/assets/nextflix-home-desktop.webp" alt="Nextflix 홈 화면, 데스크톱"></a><br><strong><!-- v:preset.nextflix.title -->Nextflix<!-- /v --></strong> · <!-- v:preset.nextflix.kindLabel -->클론 튜토리얼<!-- /v --> · <!-- v:preset.nextflix.field -->영상 구독 서비스<!-- /v --> · <a href="https://prokit.highvalue.kr/pro-kit/nextflix/">HTML</a> · <a href="tutorials/01-nextflix/README.md">튜토리얼</a><br><sub>유명 서비스를 본뜬 연습용. 화면을 다 만든 뒤 로그인, DB, 기능을 붙여 배포합니다</sub></td>
</tr>
</table>

전체 <!-- v:presets.count -->16<!-- /v -->개(화면 <!-- v:presets.screen.count -->14<!-- /v -->개, 클론 <!-- v:presets.clone.count -->2<!-- /v -->개)는 [프로킷 사이트](https://prokit.highvalue.kr/)에서 모든 페이지까지 열어 보고, 화면은 [컨셉으로 화면 만들기 목록](tutorials/samples/README.md), 클론은 [튜토리얼](tutorials/README.md)에서 만들어 봅니다.

## 얼마나 걸리고 얼마 드나요
<!-- v:limit.pro5h.plans -->Claude Pro · ChatGPT Plus(Codex)<!-- /v --> 같은 구독 요금제로 만들 수 있습니다. 사용량이 <!-- v:limit.window -->5시간<!-- /v --> 한도에 걸리면 안내된 시간이 지난 뒤 "하던 작업 이어서 해줘"로 이어 갑니다. 위 예시를 만드는 데 걸리는 시간은 이렇습니다.

- <!-- v:preset.goru.title -->고루<!-- /v -->(페이지 <!-- v:preset.goru.pages -->7<!-- /v -->개, 프리셋 팩으로): <!-- v:preset.goru.pack.time.text -->한 번에 완성하면 약 1시간\~2시간(여러 번 고쳐 달라고 하면 약 3시간까지)<!-- /v -->
- <!-- v:preset.olgot.title -->올곧<!-- /v -->(페이지 <!-- v:preset.olgot.pages -->203<!-- /v -->개, 프리셋 팩으로): <!-- v:preset.olgot.pack.time.text -->한 번에 완성하면 약 3시간 55분\~7시간 50분(여러 번 고쳐 달라고 하면 약 11시간 45분까지)<!-- /v -->
- <!-- v:preset.nextflix.title -->Nextflix<!-- /v -->: 화면까지 <!-- v:preset.nextflix.screens.time.cell -->약 2시간 25분\~4시간 50분 (여러 번 고치면 약 7시간 15분까지)<!-- /v -->, 로그인·DB·기능까지 <!-- v:preset.nextflix.full.time.cell -->약 5시간 15분\~10시간 30분 (여러 번 고치면 약 15시간 45분까지)<!-- /v -->

여러 번 고치면 왜 늘어나는지, 토큰과 API 요금 환산, 이미지 키는 [시간과 비용 읽는 법](tutorials/reference/costs-and-keys.md#시간과-비용-읽는-법)에 있습니다. 레퍼런스 사이트 리서치부터 어떤 순서로 만들고 단계마다 실제로 얼마나 걸렸는지는 [만드는 과정과 걸리는 시간](tutorials/reference/process-and-time.md)에 있습니다.

## 템플릿 <!-- v:templates.count.ko -->두<!-- /v --> 개
운영 DB로 고릅니다. 앱 코드 구성은 같습니다. 고르기 어려우면 DB 종류를 빼고 요청하세요. 에이전트가 차이를 설명합니다.

| | [prokit-next-neon](templates/prokit-next-neon/README.md) | [prokit-next-supabase](templates/prokit-next-supabase/README.md) |
|---|---|---|
| 운영 DB | Neon | Supabase |
| 이럴 때 | PR마다 DB 브랜치(테스트용 복사본)로 확인하고 싶을 때 | 이미 Supabase를 쓰고 있을 때 |
| 검증 기록 | [neon](templates/prokit-next-neon/VERIFICATION.md) | [supabase](templates/prokit-next-supabase/VERIFICATION.md) |

로컬 DB, 병합 전 확인, 공식 스킬 수까지 비교한 표와 도식은 [템플릿 고르기](handbook/templates/choose.md), 템플릿이 더하는 것은 [템플릿이 더하는 것](handbook/templates/what-it-adds.md), 설치 옵션은 [설치기와 옵션](handbook/templates/installer.md)에 있습니다.

## 지원하는 에이전트
프로킷은 <!-- v:agents.list -->Claude Code, Codex, Antigravity, Grok Build<!-- /v --> <!-- v:agents.count -->4<!-- /v -->개를 지원합니다. 어느 것으로 열어도 같은 규칙과 스킬로 일하고, 도구마다 읽는 파일 위치, 서브에이전트, 이미지 그리기 도구, 여는 명령만 다릅니다. 표와 확인한 범위는 [지원하는 에이전트](handbook/start/supported-agents.md)에 있습니다.

## 이미 만든 프로젝트 업데이트
pro-kit 폴더를 최신으로 받은 뒤(`git pull`) 명령 하나로 올립니다. 먼저 `--diff`를 붙여 무엇이 바뀌는지 보고, 그다음 떼고 실행합니다. 하네스 파일만 바꾸고, 프로젝트가 채운 문서와 앱 코드는 건드리지 않습니다.

```bash
bash templates/prokit-next-neon/install.sh ../my-app --upgrade --diff
```

"프로킷을 새 판으로 올려줘"라고 그 프로젝트에서 연 에이전트에게 말해도 됩니다. 1판(v0.3.16까지)으로 만든 프로젝트는 대조표와 라운드가 없어지고 에이전트와 스킬이 줄어듭니다. 자세히: [갱신 반영](handbook/templates/update-existing.md).

## 옛 저장소에서 받았다면
2026-10-08에 저장소를 `roadkwon-ai`로 옮기며 이력을 새로 시작했습니다. 그 전에 받은 사본(옛 주소 `github.com/roadkwonai/pro-kit`이나 옛 이름 `bts-starter-kit` 폴더)은 `git pull`로 이어 받을 수 없으니, 폴더 이름을 `pro-kit-old`로 바꾸고 새로 받으세요. 에이전트에게 "그 폴더 이름을 pro-kit-old로 바꾸고 새로 받아줘"라고 해도 됩니다.

```bash
mv pro-kit pro-kit-old
git clone https://github.com/roadkwon-ai/pro-kit
```

옛 이름 `bts-starter-kit` 폴더면 첫 줄을 `mv bts-starter-kit pro-kit-old`로 바꿉니다.

## 문서 지도
| 어디 | 무엇이 있나요 |
|---|---|
| [문서(handbook)](handbook/README.md) | 묶음 <!-- v:handbook.sections.count -->7<!-- /v -->개, 쪽 <!-- v:handbook.pages.count -->48<!-- /v -->개. [시작하기](handbook/start/README.md), [핵심 개념](handbook/concepts/README.md), [템플릿](handbook/templates/README.md), [스킬과 에이전트](handbook/skills/README.md), [디자인](handbook/design/README.md), [배포와 릴리스](handbook/deploy/README.md), [레퍼런스](handbook/reference/README.md) |
| [튜토리얼](tutorials/README.md) | 코드를 몰라도 프롬프트를 붙여 넣으며 화면을 만드는 단계별 안내. [시작하기](tutorials/start/README.md), [컨셉으로 화면 만들기](tutorials/samples/README.md), [Nextflix](tutorials/01-nextflix/README.md), [Claudle](tutorials/02-claudle/README.md), 비용과 키·배포·용어·문제 해결·Windows 가이드. [프로킷 사이트](https://prokit.highvalue.kr/tutorials/)에서도 읽을 수 있습니다 |
| 템플릿 README와 검증 기록 | 명령과 옵션의 정본은 템플릿 README([neon](templates/prokit-next-neon/README.md) · [supabase](templates/prokit-next-supabase/README.md)), 검증 결과와 한계는 VERIFICATION.md([neon](templates/prokit-next-neon/VERIFICATION.md) · [supabase](templates/prokit-next-supabase/VERIFICATION.md)) |
| [AGENTS.md](AGENTS.md) | 에이전트가 새 프로젝트를 만들거나 기존 프로젝트에 도입할 때 따르는 절차와 이 저장소의 규칙 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 저장소 관리자용. 저장소 구조, 템플릿 수정, 테스트, 공통 값, 릴리스, 프리셋 팩 인덱스 |
| [docs/reports](docs/reports/) | 측정 보고서 |

## 라이선스
프로킷의 독자 코드·스킬·문서는 [MIT License](LICENSE)로 제공합니다. 외부 스킬은 설치 목록을 통해 원본 출처에서 별도로 받으며, [제3자 안내](THIRD_PARTY_NOTICES.md)에 명시한 원래 조건이 적용됩니다. 생성 앱 전체나 사용자 독자 작성 코드의 저작권은 프로킷 사용만으로 바뀌지 않습니다. 별도 프리셋 팩은 해당 팩에 동봉·명시된 조건을 확인합니다.
