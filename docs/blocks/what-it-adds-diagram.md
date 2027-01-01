<!-- handbook/templates/what-it-adds.md "뼈대와 그 위에 더하는 것"의 흐름도(mermaid). 스킬 수와 에이전트 수는 값으로 채운다 -->
```mermaid
---
config:
  flowchart:
    wrappingWidth: 220
    rankSpacing: 25
---
flowchart TB
  accTitle: 템플릿이 더하는 것
  accDescr: Better-T-Stack이 만든 뼈대 위에 템플릿이 규칙 문서, 스킬, 에이전트, 기계 확인과 루프, 배포를 더해 에이전트와 바로 개발할 수 있는 프로젝트가 돼요.
  subgraph BTS["Better-T-Stack이 생성"]
    direction TB
    B1["apps/web<br/>Next.js App Router"]
    B2["packages/<br/>api · auth · db · ui"]
    B3["Turborepo · Biome · pnpm"]
  end
  subgraph TPL["템플릿이 설치"]
    direction TB
    T1["규칙 문서<br/>AGENTS.md · CLAUDE.md<br/>GLOSSARY.md"]
    T2["프로젝트 스킬 prokit-* {{v:prokit.skills.count}}개<br/>에이전트 {{v:prokit.agents.count}}개"]
    T3["dev-cycle<br/>기계 확인 check<br/>Task 루프 · 훅"]
    T4["공식 스킬과 고른 스킬<br/>skills.manifest.json<br/>선택 묶음은 --optional"]
    T5["Vercel 배포와 릴리스<br/>pnpm vercel:deploy<br/>pnpm release"]
  end
  B1 ~~~ B2 ~~~ B3
  T1 ~~~ T2 ~~~ T3 ~~~ T4 ~~~ T5
  BTS -->|그 위에 더해요| TPL
  TPL --> APP["에이전트와 바로<br/>개발할 수 있는 프로젝트"]
```
