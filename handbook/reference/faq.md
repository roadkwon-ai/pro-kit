# 자주 묻는 질문

> 한눈에: 프로킷을 처음 쓸 때 자주 묻는 질문과 답을 모았어요. 답마다 더 자세한 쪽으로 이어져요. 막혔을 때 붙여 넣을 프롬프트는 튜토리얼의 [막혔을 때](../../tutorials/reference/troubleshooting.md)에 있어요.

## 외부 스킬과 개발 자원

### 설치 목록 밖의 스킬도 쓸 수 있나요?

네. 지금 쓸 수 있는 사용자 지정 스킬이나 프로젝트별 스킬도 말하면 써요. 다만 이 프로젝트의 규칙(`AGENTS.md`)과 부딪히면 규칙을 따르고, 확인과 마무리는 프로킷의 순서로 해요. 새로 설치하거나 전역 설정을 바꾸는 일은 요청할 때만 해요.

### 빌드 캐시가 계속 커지지 않나요?

설치기가 `turbo.json`에서 개발 서버 파일을 캐시에서 빼 둬요. 이 파일이 섞이면 빌드할 때마다 캐시가 크게 늘고, 캐시를 되살릴 때 돌고 있는 개발 서버를 덮어요. 그래도 커졌다면 `.turbo`와 `apps/web/.next` 폴더를 지워도 돼요. 다음 빌드 때 다시 만들어요.

## 시작하기 전에

### 코드를 몰라도 쓸 수 있나요?

네. **평소 말로 요청하고 에이전트의 확인 질문에 답하면 돼요.** 무엇을 먼저 확인하고 어떤 테스트를 할지는 스킬이 정해요. 처음이라면 프롬프트를 붙여 넣으며 따라 하는 [튜토리얼](../../tutorials/README.md)부터 보세요.

### Claude Code와 Codex 중 무엇을 써야 하나요?

둘 다 돼요. 프로킷이 두 에이전트에 같은 규칙과 스킬을 설치하니 같은 프롬프트를 쓰면 돼요. Codex는 프로젝트를 신뢰(trusted)해야 리뷰·시험·디자인 에이전트를 불러오고, 훅은 `/hooks`에서 신뢰해야 돌아요. 조작 차이는 [Claude Code와 Codex](../../tutorials/reference/claude-code-and-codex.md)에 있어요.

### Antigravity나 Grok Build로도 쓸 수 있나요?

네. 두 도구도 Codex처럼 프로킷의 규칙과 스킬을 읽어요. Antigravity는 <!-- v:agent.agy.open -->agy -i "<요청>"<!-- /v -->, Grok Build는 <!-- v:agent.grok.open -->grok --trust "<요청>"<!-- /v -->로 열어요. Grok Build는 폴더를 신뢰해야 규칙과 스킬을 읽어요.

훅은 Claude Code, Codex, Antigravity용을 넣어요. Grok Build는 훅이 도는지 확인하지 않았어요. 훅이 없어도 `pnpm dev-cycle check`는 어느 도구에서나 같게 돌아요. Grok Build는 Claude 설정도 함께 읽어서, 전역에 설치한 Claude 플러그인이 같이 보일 수 있어요. 긴 작업에는 유료 요금제가 필요할 수 있어요.

도구마다 읽는 파일과 확인한 범위는 [지원하는 에이전트](../start/supported-agents.md)에 있어요.

<!-- edition:pro -->
### 이미 진행하던 프로젝트에도 쓸 수 있나요?

네. 초기 프로젝트(기획 자료와 프로토타입만 있음), 운영 중인 Next.js, 다른 스택에서 Next.js로 전환하는 프로젝트, 이렇게 세 유형을 지원해요. 새 프로젝트까지 합쳐 네 유형이에요. 에이전트가 먼저 파일을 읽기만 하면서 분석한 뒤 설정을 추천하고, **동의하기 전에는 프로젝트를 하나도 바꾸지 않아요**([기존 프로젝트에 도입하기](../start/adopt.md)).
<!-- /edition -->

### 비용은 얼마나 드나요?

Claude Code와 Codex는 각자의 유료 요금제로 써요. Antigravity와 Grok Build도 각자의 요금제를 따라요. 요금제마다 사용량 한도가 있고, 화면 디자인과 모든 페이지 만들기는 사용량이 많은 작업이에요. 이미지를 OpenAI API 키로 그리면 그 비용은 따로 나가요. 요금제와 시간·비용을 읽는 법은 [비용과 키](../../tutorials/reference/costs-and-keys.md)에 있어요. 만드는 순서와 단계마다 실제로 걸린 시간은 [만드는 과정과 걸리는 시간](../../tutorials/reference/process-and-time.md)에 있어요.

### Windows에서도 되나요?

> [!WARNING]
> WSL2의 Ubuntu 안에서만 돼요. PowerShell이나 Git Bash에서는 설치가 멈춰요.

준비 순서는 [Windows 준비](../../tutorials/reference/windows.md)에 있어요.

## 만들 때

### DB 없이 화면만 만들 수 있나요?

네. 프롬프트에 “화면만”, “DB는 쓰지 않아”를 넣으면 DB 없이 예시 데이터로 모든 화면을 만들고, 요청하면 HTML로 내보내요. 컨테이너 엔진도 필요 없어요([빠른 시작: 화면만 만들기](../start/quickstart-screens.md)).

<!-- edition:pro -->
### 화면만 만든 걸 나중에 실제 서비스로 바꿀 수 있나요?

네. “실제 서비스로 바꿀 거야”라고 하면 로컬 DB와 첫 마이그레이션을 더하고, 로그인과 저장 같은 기능은 하나씩 이어서 만들어요([화면만 프로젝트와 HTML 내보내기](../design/screen-only.md)).
<!-- /edition -->

<!-- edition:pro -->
### neon과 supabase 중 무엇을 골라야 하나요?

기능을 바꿀 때마다 DB의 테스트용 복사본(브랜치)을 만들어 확인하고 싶으면 neon, 이미 Supabase를 쓰고 있으면 supabase예요. 앱 코드 구성은 같아요([템플릿 고르기](../templates/choose.md)).
<!-- /edition -->

### PRD 없이 프로젝트를 만들 수 있나요?

네. 무엇을 만들고 싶은지 한두 문장만 말하면 프로젝트를 먼저 만들어요. 그다음 새 폴더에서 `기획부터 해줘`라고 하면 고른 두뇌가 물어 가며 PRD를 쓰고, 설계와 Task 계획으로 이어 가요. PRD가 있으면 빈 곳만 묻고 추천도 더 정확해져요([PRD 정하기](../start/prd.md), [기획과 진행 계획](../concepts/project-plan.md)).

### 두뇌를 여러 개 쓸 수 있나요?

네. `--brain openspec,superpowers`처럼 쉼표로 이어요. 첫 번째가 주 두뇌예요.

> [!WARNING]
> 진행 순서를 강제하는 두뇌(superpowers, gstack, oh-my)를 둘 이상 고르지는 마세요. 맡는 단계가 덜 겹치는 조합을 권해요([두뇌와 선택 스킬](../skills/brains.md)).

### 진행 중에 두뇌를 바꿀 수 있나요?

네. “두뇌 바꿔줘”, “openspec도 같이 쓰고 싶어”처럼 요청하면 `prokit-skills-manage` 스킬이 `pnpm skills:setup --brain …`으로 바꿔요. 고르지 않은 두뇌의 도구 파일은 지우지만 `openspec/`, `specs/`, `.specify/memory/` 같은 명세 문서는 남겨요([두뇌와 선택 스킬](../skills/brains.md)).

### UI 스킬을 고르거나 바꿀 수 있나요?

네. 화면 디자인 단계를 맡는 UI 스킬은 impeccable(기본)과 hallmark 중에서 고르고, 둘 다 고를 수도 있어요. 첫 번째가 주 UI 스킬이에요. 고르지 않으면 기본 AI가 `frontend-design` 스킬과 게슈탈트 지침으로 화면을 만들어요. “UI 스킬을 hallmark로 바꿔줘”처럼 요청하면 `prokit-skills-manage` 스킬이 `pnpm skills:setup --ui-skill …`으로 바꿔요. 바꿔도 `PRODUCT.md`, `DESIGN.md`, 화면 설계, 토큰은 그대로 쓰고, 다시 디자인해 달라고 하지 않으면 새 시각 방향을 내지 않아요([두뇌와 선택 스킬](../skills/brains.md)).

### 에이전트가 갑자기 다른 에이전트를 불러요

정상이에요. 바뀐 코드가 크거나 위험하면 만들지 않은 에이전트가 읽고, 써 보고, 화면을 봐요. 작은 변경이면 부르지 않아요. 누구를 부를지는 `check`가 정해요([글쓴이 하나와 남의 눈](../concepts/agent-roles.md)).

### 간단한 일인데 오래 걸려요

`pnpm dev-cycle status`로 어디에 있는지 봐요. 위험한 줄을 건드리면 한 줄이어도 리뷰와 시험을 거쳐요. 급하면 `리뷰 없이 닫아. 이유는 …`라고 말해도 돼요. 까닭이 기록에 남아요.

### 스킬을 직접 불러야 하나요?

아니요. 평소 말로 요청하면 에이전트가 맞는 스킬을 스스로 불러요. 직접 부르고 싶을 때만 Claude Code는 `/prokit-ui`, Codex는 `$prokit-ui`처럼 써요([prokit 스킬](../skills/prokit-skills.md)).

### 프리셋과 같은 프롬프트로 만들면 똑같이 나오나요?

100% 똑같지는 않을 수 있어요. 같은 프롬프트라도 에이전트, 모델, 그날의 판단에 따라 디자인과 문구가 조금씩 달라져요. 프리셋 팩(화면 구성, 디자인, 예시 데이터, 그림을 묶은 재료)을 쓰면 더 가깝게 만들 수 있어요([프리셋으로 만들어 보기](../../tutorials/samples/README.md#프리셋으로-만들어-보기)).

## 만든 뒤

### 새 세션을 열면 프로젝트를 다시 설명해야 하나요?

아니요. 에이전트는 시작할 때 `AGENTS.md`, `GLOSSARY.md`(용어집), `docs/domain/project.md`(프로젝트 소개)를 읽고, `pnpm dev-cycle status`로 진행 중인 작업<!-- edition:pro -->과 진행 계획의 다음 Task를<!-- /edition --><!-- edition:ui 을 --> 이어받아요. “하던 작업 이어서 해줘”라고 하면 돼요([만든 뒤 개발하기](../start/after-create.md)).

### 이미 만든 프로젝트에 템플릿의 새 내용을 넣을 수 있나요?

네. 명령 하나로 올려요. 그 프로젝트에서 연 세션에 `프로킷을 새 판으로 올려줘`라고 하면 바뀔 것을 먼저 보여 주고 올려요. 내가 쓴 문서와 코드는 건드리지 않아요([기존 프로젝트에 갱신 반영](../templates/update-existing.md)).

### 실제 서비스에서도 미리보기처럼 디자인을 바꿔 가며 쓸 수 있나요?

실제 서비스에는 처음 만들 때 프롬프트로 고른 서체와 색을 고정해요. 서체·팔레트 선택 도구와 미리보기 연결은 프로킷이 프리셋을 만들 때만 써요. 고른 값을 기록하고 실제로 적용됐는지 확인하는 법은 [프리셋 디자인 설정](../design/ui-flow.md#프리셋)을 따라요. 서비스의 화면 모드(밝게·어둡게)나 언어 전환은 그 프로젝트에 필요한지 보고 정해요.

### Ponytail 플러그인을 설치했는데 훅도 켜진 건가요?

꼭 그렇지는 않아요. 설치와 훅 허용은 따로예요(과설계 방지 스킬로 ponytail을 고른 프로젝트에 해당해요). Codex에서는 신뢰한 프로젝트의 `/hooks`에서 훅이 허용됐는지 확인하고 새 세션을 열어요. 플러그인이 없어도 에이전트가 프로젝트 스킬을 읽어 같은 검토를 할 수 있어요. 사용자가 직접 끈 모드는 다른 경로로도 다시 켜지 않아요([Ponytail 사용하기](../skills/official-skills.md#ponytail-사용하기)).

<!-- edition:pro -->
## 기존 프로젝트와 진행 계획

### 기존 프로젝트에서 바로 기능을 시켜도 되나요?

네. 다만 처음에는 정밀 분석부터 하는 것을 권해요. 지금 구조와 위험을 알아야 어디를 고칠지 정확해져요. 급한 버그는 먼저 고쳐 달라고 하면 돼요([기획과 진행 계획](../concepts/project-plan.md#기존-프로젝트는-분석부터)).

### Task의 순서를 바꾸거나 뺄 수 있나요?

네. `T3를 먼저 해줘`, `T4는 빼줘`라고 말해요. 에이전트가 계획 문서부터 고치고 이어 가요. 앞 Task의 결과에 기대는 Task면 그것을 먼저 알려 줘요([기획과 진행 계획](../concepts/project-plan.md)).
<!-- /edition -->

## 파일과 설정

### 어떤 파일을 직접 고쳐도 되나요?

**용어집과 서비스 소개 문서, 내 컴퓨터의 `.env` 값만 직접 고치고, 코드와 디자인 파일은 에이전트에게 시켜요.** `.dev-cycle.json`과 생성 파일은 건드리지 않아요([고쳐도 되는 파일](what-to-edit.md)).

### 확인하지 않은 코드가 있다며 커밋이 막혀요

정상이에요. 커밋할 코드가 마지막으로 통과한 확인과 내용이 다를 때 git 훅이 막아요. `확인하고 커밋해줘`라고 하면 에이전트가 `pnpm dev-cycle check`를 통과시킨 뒤 커밋해요([일 하나가 끝나기까지](../concepts/dev-cycle.md#마무리)).

### 설정 파일은 어디서 보나요?

고른 스킬과 확인 명령은 프로젝트 루트의 `.dev-cycle.json`에 있어요. 읽는 법은 [`.dev-cycle.json` 설정 읽기](dev-cycle-config.md)에 있고, 두뇌와 스킬 목록은 `skills.manifest.json`, 설치한 스킬의 출처와 판은 `skills-lock.json`이에요([폴더 구조](project-structure.md)).

## 안전과 되돌리기

### 에이전트가 엉뚱한 일을 하면 어떻게 멈추나요?

Claude Code와 Codex는 **`Esc`를 눌러 하던 일을 바로 멈춰요**([Claude Code와 Codex](../../tutorials/reference/claude-code-and-codex.md)). Antigravity와 Grok Build의 중단 키는 각 도구의 안내를 확인하세요. 프로킷은 운영 DB 적용, 배포, push 같은 큰 일 앞에서는 늘 사용자에게 물어요.

> [!TIP]
> 멈춘 뒤에 무엇이 바뀌었는지 “방금 바꾼 파일을 알려줘”라고 물어보고, 원치 않는 변경은 “그 변경을 되돌려줘”라고 시켜요. 이미 저장(커밋)한 것은 에이전트가 새 커밋으로 정리해요.

<!-- edition:pro -->
### 에이전트가 운영 DB나 배포를 마음대로 하나요?
<!-- /edition -->
<!-- edition:ui
### 에이전트가 배포를 마음대로 하나요?
-->

아니요. <!-- edition:pro -->원격 DB 연결과 <!-- /edition -->전역 도구 설치는 요청할 때만 해요. 예외로 agent-browser CLI와 고른 두뇌의 도구(gstack, OMX CLI, OpenSpec CLI)는 설치기가 설치해요. 커밋, push, 배포는 사용자가 요청할 때만 해요. Task를 이어서 끝까지 해 달라고 하면 Task마다 커밋하지만 push는 하지 않아요.

<!-- edition:pro -->
> [!IMPORTANT]
> 운영 DB에 마이그레이션을 적용하기 전에는 목록을, 운영에 배포할 때마다 버전과 릴리스 노트를 보여 주고 동의를 받아요([Vercel 배포와 되돌리기](../deploy/vercel.md)).
<!-- /edition -->

### “완료했어요”라는 말을 믿어도 되나요?

**말보다 `check`의 결과를 보세요.** 결과는 에이전트가 쓰는 글이 아니라 명령이 남긴 사실이에요. 보고에는 확인하지 못한 것도 적혀 있어요. 마지막 확인은 내가 써 보고 해야 일이 끝나요([기계 확인과 사용자 확인](../concepts/audit-and-confirm.md)).

## 관련 문서

- [프로킷이란](../start/what-is-prokit.md)
- [막혔을 때](../../tutorials/reference/troubleshooting.md)
- [처음 배포하기](../deploy/first-deploy.md)
- [처음 보는 용어](../../tutorials/reference/glossary.md)
