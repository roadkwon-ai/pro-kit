# prokit 스킬

> 한눈에: 프로킷 전용 스킬 <!-- edition:pro --><!-- v:prokit.skills.count -->9<!-- /v --><!-- /edition --><!-- edition:ui 5 -->개는 가끔 하는 일의 방법을 적어 둔 작업 설명서예요. 스킬 이름을 몰라도 돼요. 평소 말로 요청하면 에이전트가 필요할 때만 열어요. **작은 일에는 스킬을 열지 않아요.** 늘 지키는 순서는 `AGENTS.md` 한 쪽에 있어요.

## 처음 설정은 prokit-init

`prokit-init`은 pro-kit 폴더에 있는 스킬이에요. 설치한 프로젝트에는 들어가지 않고, 아래 스킬은 이 스킬이 설치를 마친 뒤부터 일해요.

1. **유형 점검**: <!-- edition:pro -->새 프로젝트, 초기 프로젝트(기획 자료·프로토타입만 있음), 운영 중인 Next.js, 다른 언어에서 전환 가운데 어느 것인지<!-- /edition --><!-- edition:ui 어떤 프로젝트를 만드는지 --> 먼저 정해요.
2. **추천**: <!-- edition:pro -->새 프로젝트는 PRD나 만들고 싶은 것의 설명으로, 기존 프로젝트는 폴더를 읽기만 하는 초기 분석으로<!-- /edition --><!-- edition:ui PRD나 만들고 싶은 것의 설명으로 --> 스킬 구성을 추천하고 고르게 해요. PRD가 없어도 만들어요.
3. **적용**: <!-- edition:pro -->기존 프로젝트는 동의를 받은 뒤에만 파일을 바꿔요. <!-- /edition -->템플릿과 스킬, 에이전트를 설치하고 결과를 커밋해요.
4. **새 세션으로 넘기기**: 그다음 일은 프로젝트 폴더에서 새로 연 세션이 이어 가요. PRD가 없으면 기획부터 해요.

자세한 순서는 [PRD 정하기](../start/prd.md)<!-- edition:pro -->와 [기존 프로젝트에 도입하기](../start/adopt.md)<!-- /edition -->에 있어요.

## 스킬마다 맡는 일

| 스킬 | 맡는 일 | 이렇게 말하면 나서요 |
|---|---|---|
| `prokit-dev-cycle` | 큰 일을 이끌어요. 기획(PRD), 설계, Task 계획, Task 루프, 막혔을 때, 청소, 마무리 | “기획부터 해줘”, “다음 Task 해줘”, “끝까지 해줘”, “왜 안 되지”, “정리해줘”, “커밋해줘” |
| `prokit-ui` | 새 화면과 리디자인. 디자인 방향, 사이트맵, 브리프, 재료, 문구. 화면만 프로젝트와 HTML 내보내기 | “화면 만들어줘”, “토스처럼 만들어줘”, “리디자인해줘”, “화면 비평해줘” |
| `prokit-web` | 라우팅, 캐시, 렌더링 성능 | “이 페이지가 느려요”, “캐시가 이상해요” | <!-- edition:pro -->
| `prokit-api` | 인증 설정, 권한, 프로시저 틀, 테스트 들이기 | “소셜 로그인 붙여줘”, “남의 데이터가 보여요” | <!-- edition:pro -->
| `prokit-db` | 로컬·원격 DB, 마이그레이션 흐름, 느린 질의 | “로컬 DB 띄워줘”, “쿼리가 느려요” | <!-- edition:pro -->
| `prokit-deploy` | Vercel 배포, 릴리스, 환경 변수, 되돌리기 | “develop에 올려줘”, “운영에 배포해줘”, “롤백해줘” | <!-- edition:pro -->
| `prokit-pack-use` | 완성 프리셋 팩을 복원하고 바꿔 쓰기 | “이 팩으로 만들어줘”, “프리셋처럼 유지해줘” |
| `prokit-skills-manage` | 두뇌, 과설계 방지, UI 스킬, 추가 스킬, 선택 묶음 바꾸기 | “두뇌를 openspec으로 바꿔줘”, “taste 추가해줘” |
| `prokit-skills-update` | 설치한 외부 스킬을 새 버전으로 올리기 | “스킬 업데이트해줘”, “스킬 최신이야?” |

> [!TIP]
> 직접 부르고 싶으면 Claude Code는 `/prokit-ui`, Codex는 `$prokit-ui`처럼 써요.

## 스킬을 여는 일과 열지 않는 일

| 요청 | 여는 스킬 |
|---|---|
| 버튼 글자 바꾸기, 버그 하나, 화면에 칸 하나 더하기 | 없음. `AGENTS.md`의 순서만으로 해요 |
| 할 일에 마감일 더하기 | 없음. 데이터와 화면의 규칙이 `AGENTS.md`에 있어요 | <!-- edition:pro -->
| 처음 만드는 화면, 모양을 크게 바꾸기 | `prokit-ui` |
| 새 서비스, 화면이 여럿인 기능 | `prokit-dev-cycle`로 기획과 계획부터 |
| 계획의 다음 Task | `prokit-dev-cycle`로 Task를 열고, 만드는 일은 `AGENTS.md`의 순서로 |
| 같은 실패가 세 번 이어질 때 | `prokit-dev-cycle`의 “막혔을 때” |

스킬을 많이 읽는다고 더 잘하지 않았어요. 읽는 만큼 느려지고, 길어질수록 정작 중요한 규칙을 놓쳤어요. 그래서 늘 필요한 것은 한 쪽에 모으고 나머지는 필요할 때만 열어요.

## 스킬이 여는 참고 자료

스킬 폴더에는 `SKILL.md` 말고도 그 상황에서만 여는 자료(`references/`)가 있어요. 처음에는 읽지 않아도 돼요.

<details>
<summary>참고 자료 목록 보기</summary>

| 스킬 | 자료 | 내용 |
|---|---|---|
| `prokit-dev-cycle` | `plan.md` | PRD 틀, 설계, Task를 나누는 법 |
| | `brains.md` | 두뇌와 선택 스킬의 카탈로그, 추천 기준, 단계마다 쓰는 스킬 |
| | `surfaces.md` | 위험한 줄의 갈래마다 정할 것과 볼 시나리오. `check`가 읽어요 |
| | `analysis.md` | 기존 프로젝트를 정밀 분석하는 점검표와 보고서 틀 | <!-- edition:pro -->
| `prokit-ui` | `design-flow.md` | 디자인 카탈로그에서 고르기, 리디자인, `DESIGN.md` 검사 |
| | `page-plan.md` | 사이트맵과 상호작용, 이름과 문구 |
| | `assets.md` | 서체, 이미지, 아이콘, 모션 |
| | `impeccable-map.md`, `hallmark-map.md`, `none-map.md` | 고른 UI 스킬마다 쓰는 법 |
| | `gestalt.md` | 화면이 의도한 덩어리로 묶여 보이는지 보는 기준 |
| | `addon-<묶음>.md`, `taste.md`, `ui-sdk.md` | 선택 묶음을 언제 어떻게 쓰는지 |
| | `screen-only.md` | 화면만 프로젝트의 규칙과 HTML 내보내기, 배포 |
| | `preset-settings.md` | 완성팩의 설정을 바꿀 때 |
| `prokit-pack-use` | `pack-baseline.md` | 완성 프리셋과 복원한 앱을 비교하는 기준 |
| `prokit-api` | `server-tests.md` | 테스트를 처음 들이는 법, 두 계정 격리와 겹침 테스트 | <!-- edition:pro -->
| `prokit-db` | `migration-flow.md` | 로컬에서 원격까지 마이그레이션을 적용하는 순서 | <!-- edition:pro -->
| `prokit-deploy` | `setup.md`, `release.md` | 배포 준비, 릴리스 | <!-- edition:pro -->

</details>

## 다른 스킬과 함께

- **두뇌**는 기획, 계획, 막혔을 때를 이끌어요([두뇌와 과설계 방지 흐름](brain-flow.md)).
- **공식 스킬**은 프로킷 스킬이 가리키는 때에 이 프로젝트에 설치된 판을 읽어요([공식 스킬과 연결](official-skills.md)).
- **내가 더한 스킬**도 말하면 써요. 이 프로젝트의 규칙과 부딪히면 `AGENTS.md`가 먼저예요.

스킬이 이어지는 전체 그림은 [스킬 구조 한눈에](skill-map.md)에 있어요.

## 자세히

- **위치**: 설치된 프로젝트의 `.agents/skills/prokit-*/SKILL.md`예요. Claude Code는 `.claude/skills/`의 링크로 같은 파일을 읽어요.
- **기존 프로젝트에 하네스만 들일 때**: `install.sh --adopt`는 `prokit-dev-cycle`, `prokit-web`, `prokit-ui`, `prokit-skills-update`, `prokit-skills-manage`만 복사해요. 나머지는 Better-T-Stack 전용이에요([기존 프로젝트에 도입하기](../start/adopt.md)). <!-- edition:pro -->
- **Next.js는 설치된 판의 문서부터**: `node_modules/next/dist/docs`를 먼저 읽게 해요. 에이전트가 학습한 옛 API를 그대로 쓰는 일을 줄이려는 거예요.
- **크기 상한**: 진입 문서와 스킬의 글자 수는 템플릿 테스트가 지켜요. 규칙을 더하려면 먼저 뺄 것을 찾아요.

## 관련 문서

- [스킬 구조 한눈에](skill-map.md)
- [공식 스킬과 연결](official-skills.md)
- [선택 스킬 묶음](optional-bundles.md)
- [하네스 엔지니어링](../concepts/harness.md)
- [UI/UX 흐름](../design/ui-flow.md)
