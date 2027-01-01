# 공식 스킬과 연결

> 한눈에: 공식 스킬은 Next.js, Vercel, Better Auth처럼 도구를 만든 곳이 직접 관리하는 에이전트 스킬이에요. 프로킷은 새 프로젝트를 만들 때 그 최신판을 설치해요. **늘 읽지는 않고, 그 분야에서 평소와 다른 일을 할 때만 열어요.**

## 처음에는 읽지 않아도 돼요

이 쪽은 어떤 공식 스킬이 설치되고 언제 쓰이는지 찾아보는 참고 쪽이에요. 설치와 연결은 프로킷이 알아서 해요.

- **왜 필요한가**: 에이전트는 학습한 시점의 지식으로 일해서 자주 바뀌는 도구를 옛 방식으로 쓰기 쉬워요. 도구를 만든 곳이 쓴 스킬을 읽으면 지금 방식으로 만들어요([용어](../../tutorials/reference/glossary.md#도구)).
- **왜 늘 읽지 않나**: 버튼 하나를 고치면서 설명서 여러 개를 읽으면 느려지기만 해요. 평소에 필요한 규칙은 `AGENTS.md`에 모아 두었어요.
- **내가 할 일**: 보통 없어요. 새 버전은 에이전트가 알려 주고([설치와 업데이트 구조](install-and-update.md#status가-알려-주는-것)), 빠진 스킬은 `pnpm skills:check`로 확인해요.

## 설치되는 공식 스킬

기본으로 <!-- edition:pro -->neon은 <!-- v:skills.official.neon -->25<!-- /v -->개, supabase는 <!-- v:skills.official.supabase -->24<!-- /v -->개를 설치해요(`--adopt` 설치는 이보다 적어요). 기준 목록은 각 템플릿의 `files/skills.manifest.json`이에요.<!-- /edition --><!-- edition:ui 설치하는 공식 스킬의 기준 목록은 `files/skills.manifest.json`이에요. --> UI 스킬(`impeccable`, `hallmark`)은 이 목록에 없고 고른 것만 설치해요.

### 화면과 Next.js

| 분야 | 스킬 | 출처 | 여는 때 |
|---|---|---|---|
| React 성능 | `vercel-react-best-practices` | vercel-labs/agent-skills | 리렌더, 번들 크기, 줄줄이 이어지는 요청을 고칠 때 |
| 부품 설계 | `vercel-composition-patterns` | vercel-labs/agent-skills | 부품의 props가 불어날 때 |
| 접근성 점검 | `web-design-guidelines` | vercel-labs/agent-skills | 접근성만 점검해 달라고 할 때 |
| Next.js 캐시 | `next-cache-components-adoption`, `next-cache-components-optimizer`, `next-partial-prefetching-adoption`, `next-partial-prefetching-optimizer` | vercel/next.js | Cache Components나 Partial Prefetching을 켜거나 조정할 때 | <!-- edition:pro -->
| 개발 서버 안 보기 | `next-dev-loop` | vercel/next.js | 화면만 보고는 원인을 알 수 없는 오류 | <!-- edition:pro -->
| 부품 더하기 | `shadcn` | shadcn/ui | `packages/ui`에 부품을 더할 때 |
| 디자인 카탈로그 | `use-design-md` | CaesiumY/ko-design-md | 첫 화면이나 리디자인에서 고른 스타일을 받을 때 |
| 이미지 그리기 | `gpt-image` | GENEXIS-AI/gpt-image-skill | Claude Code에서 ChatGPT 요금제로 그림을 그릴 때 |
| 브라우저 | `agent-browser` | vercel-labs/agent-browser | 카탈로그 파일을 받거나 브라우저를 직접 다뤄야 할 때. `check`는 Playwright로 따로 봐요 |
| UI 스킬 없음 | `frontend-design` | anthropics/skills | UI 스킬을 고르지 않았을 때 새 화면의 방향을 정하면서 |

<!-- edition:pro -->
### 데이터베이스와 인증

| 분야 | 스킬 | 출처 | 여는 때 |
|---|---|---|---|
| 인증 | `better-auth-best-practices`, `better-auth-security-best-practices`, `email-and-password-best-practices` | better-auth/skills | 로그인 설정, 플러그인, 비밀번호 재설정을 다룰 때 |
| Postgres | `supabase-postgres-best-practices` | supabase/agent-skills | 타입, 제약, 인덱스를 정하거나 느린 질의를 고칠 때 |
| Neon (neon만) | `neon`, `neon-postgres` | neondatabase/agent-skills | 원격 연결, 브랜치, 요금을 다룰 때 |
| Supabase (supabase만) | `supabase` | supabase/agent-skills | RLS, 보안 점검, CLI를 다룰 때 |
<!-- /edition -->
<!-- edition:ui 인증과 데이터베이스 스킬(`better-auth-*`, `supabase-postgres-best-practices` 등)도 함께 설치되지만, 화면만 만드는 프로젝트에서는 읽지 않아요. -->

### 모노레포, 질문, 배포

| 분야 | 스킬 | 출처 | 여는 때 |
|---|---|---|---|
| 모노레포 | `turborepo` | vercel/turborepo | `turbo.json`을 고칠 때 |
| 용어와 질문 | `domain-modeling`, `grilling`, `grill-with-docs` | mattpocock/skills | 기획하며 묻고 용어를 정할 때 |
| 스킬 만들기 | `skill-creator` | anthropics/skills | 이 프로젝트에만 있는 절차를 스킬로 만들 때 |
| Vercel 배포 | `deploy-to-vercel`, `vercel-cli-with-tokens`, `access-protected-vercel-deployment` | vercel-labs/agent-skills, vercel/vercel-plugin | 배포를 준비하거나 확인할 때 |

<!-- edition:pro -->
> [!NOTE]
> `--adopt`로 하네스만 들인 기존 프로젝트는 Better-T-Stack 전용 스킬(`better-auth` 셋, `neon` 둘, `turborepo`)을 설치하지 않아요([설치와 업데이트 구조](install-and-update.md)).
<!-- /edition -->

일부 프로젝트만 쓰는 스킬은 [선택 스킬 묶음](optional-bundles.md)에 따로 모아 두었어요.

## 어떻게 읽나

- **프로젝트에 설치된 판을 읽어요**: `.agents/skills/<이름>/SKILL.md`예요. Claude Code의 Skill 도구는 이름이 같은 개인 스킬(`~/.claude/skills`)을 먼저 불러오므로, 공식 스킬은 파일로 읽게 했어요.
- **Next.js는 설치된 판의 문서가 먼저예요**: `node_modules/next/dist/docs`를 봐요.
- **부딪히면 `AGENTS.md`가 먼저예요**: 공식 스킬의 일반 권고보다 이 프로젝트의 규칙을 따라요.
- 어느 스킬이 어떤 공식 스킬을 여는지는 `prokit-*` 스킬 끝의 표에 있어요.

## 함께 설치되는 도구

| 이름 | 무엇인가 | 설치 |
|---|---|---|
| 두뇌 | 기획, 계획, 막혔을 때를 이끄는 스킬 묶음 | 고른 것만. 기본은 없음이에요([두뇌와 선택 스킬](brains.md)) |
| 과설계 방지 스킬 | 요청하지 않은 기능과 추상화를 막는 스킬 | 고른 것만. 기본은 없음이에요 |
| 응답 방식(`i-have-adhd`) | 다음 행동부터 짧게 답하게 하는 스킬 | 고를 때만 설치하고, `/i-have-adhd`로 켤 때만 움직여요 |
| Playwright | `check`가 화면을 찍고 시나리오를 돌리는 도구 | 설치기가 프로젝트에 `@playwright/test`를 더해요 |
| agent-browser CLI | 명령으로 브라우저를 다루는 도구. 이 도구가 받은 Chrome을 `check`도 써요 | 전역. <!-- v:policy.agentBrowser.cell -->없거나 npm 최신판보다 낮으면 기본으로 최신판을 설치<!-- /v --> |

Vercel CLI, <!-- edition:pro -->Neon CLI, Supabase CLI, <!-- /edition -->GitHub CLI처럼 배포에 쓰는 명령줄 도구는 [프로킷이 쓰는 기술과 도구](../reference/tech-stack.md)에 있어요.

### Ponytail 사용하기

과설계 방지 스킬로 ponytail을 골랐을 때의 규칙이에요.

- 늘 켜져 있어요. 끄고 싶으면 `stop ponytail`이라고 해요. 끈 것을 에이전트가 다시 켜지 않아요.
- `/ponytail-review`는 한 번의 검토예요. `prokit-reviewer`를 대신하지 않아요.
- `ponytail-audit`은 저장소 전체를 봐 달라고 할 때, `ponytail-debt`는 미뤄 둔 한계(`shortcut:` 주석)를 모아 볼 때 써요. 요청할 때만 해요.
- `ponytail-gain`은 Ponytail 원본 저장소의 벤치마크를 보여 줄 뿐, 프로킷의 절감값을 뜻하지 않아요.

<!-- edition:pro -->
## 전에 잰 것

2026-09-30에 공식 스킬을 읽게 만들면 얼마나 읽는지 쟀어요. 연결 표를 보강해 호출률을 전체 69%에서 95%로 올렸어요([스킬 연결 점검 보고서](../../docs/reports/2026-09-30-skill-wiring-check.html)). 그런데 2027-01-01에 같은 기능을 만드는 시간과 결과를 견줘 보니, 많이 읽은 쪽이 더 느렸고 숨은 검사의 통과 수는 같았어요. 그래서 읽었는지 추적하는 대신 결과로 확인하고, 필요할 때만 읽게 바꿨어요([검증 결과](../reference/verification.md)).
<!-- /edition -->

## 관련 문서

- [스킬 구조 한눈에](skill-map.md)
- [prokit 스킬](prokit-skills.md)
- [선택 스킬 묶음](optional-bundles.md)
- [설치와 업데이트 구조](install-and-update.md)
- [템플릿 고르기](../templates/choose.md)
