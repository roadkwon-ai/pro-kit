<!-- handbook/reference/project-structure.md "폴더 한눈에 보기"의 폴더 트리. UI 판에도 들어가서 판마다 다른 스킬 수는 적지 않는다 -->
```text
my-app/
├── apps/web/                   Next.js App Router: 화면, /api/rpc, /api/auth          (Better-T-Stack)
├── packages/
│   ├── api/                    oRPC 라우터, protectedProcedure                        (Better-T-Stack)
│   ├── auth/                   Better Auth 설정                                       (Better-T-Stack)
│   ├── db/                     Drizzle 스키마·마이그레이션                            (Better-T-Stack)
│   │                           neon: docker-compose.yml, supabase: supabase/config.toml
│   ├── ui/                     shadcn 컴포넌트                                        (Better-T-Stack)
│   └── config/                 공유 tsconfig                                          (Better-T-Stack)
├── bts.jsonc, turbo.json, biome.json, pnpm-workspace.yaml                             (Better-T-Stack)
├── AGENTS.md, CLAUDE.md, GLOSSARY.md                                                   (템플릿)
├── .agents/skills/             prokit-* 스킬, 공식 도메인 스킬, mattpocock·skill-creator, 고른 두뇌·과설계 방지·UI 스킬(Codex·Antigravity·Grok Build)
├── .agents/agents/             에이전트 생성물(Antigravity)
├── .agents/hooks.json          Antigravity 훅
├── .claude/                    agents/(정본), skills/(링크), settings.json(플러그인, 훅)
├── .codex/                     agents/(생성물), hooks.json(훅), skills·prompts(OMX)
├── scripts/                    dev-cycle.mjs, dev-cycle/, sync-agents.mjs, skills-setup.mjs,
│                               vercel-deploy.mjs, release.mjs, export-html.mjs, load-keys.mjs
├── e2e/                        rig.mjs(시나리오 도구), <기능>.flow.mjs(사용 시나리오. 쓰면서 늘어요)
├── release/                    production 배포마다 릴리스 노트 (pnpm release)
├── skills.manifest.json, skills-lock.json, .dev-cycle.json, .vercelignore
├── .prokit/                    진행 중인 일의 상태, 찍은 화면, 확인 기록(git이 무시해요)
├── .impeccable/                impeccable 기록(impeccable을 골랐을 때)
├── .hallmark/                  hallmark 기록(log.json은 커밋하고, shots/·preflight.json은 git이 무시해요. hallmark를 골랐을 때)
├── licenses/                   PROKIT-SCOPE.md, PROKIT-LICENSE.txt: 템플릿이 전한 파일의 MIT 범위 안내   (템플릿)
├── docs/                       adr/, domain/project.md, specs/(기능마다 한 쪽), plans/(진행 계획), briefs/(화면 설계), prd.md,
│                               prokit/(기존 프로젝트를 들였을 때: intake.md 도입 기록, analysis.md 정밀 분석)
└── tasks/                      plan.md(진행 계획의 Task 표, 있으면), archive/(닫은 일의 기록)
```
