---
name: prokit-web
description: >-
  이 Better-T-Stack Next.js 프로젝트의 apps/web에서 라우팅, Server Component와 Client Component 경계, 로그인 보호 페이지,
  oRPC와 TanStack Query 데이터 패칭, 캐시와 프리패치, 로딩과 오류 상태, 렌더링 성능을 다룰 때 쓴다. 라우팅 구조, 보호
  페이지, 서버에서 미리 불러오기, 캐시, 느려요, 깜빡여요, 여러 번 불러요 같은 요청에 쓴다. 있는 화면에 데이터 하나를 더
  보이는 일은 AGENTS.md의 규칙만으로 하고 이 스킬을 열지 않는다. 색과 배치, 문구는 prokit-ui, 프로시저와 인증은 prokit-api,
  테이블은 prokit-db가 맡는다.
---

# apps/web의 동작과 구조

규칙은 루트 `AGENTS.md`의 "화면"에 있다. 여기에는 본보기와 더 깊이 볼 곳만 적는다.

- 이 프로젝트의 Next 판은 학습한 것과 다를 수 있다. 쓰거나 바꾸는 API의 문서를 `apps/web/node_modules/next/dist/docs/`에서 찾아 읽는다(`grep -rl "redirect" apps/web/node_modules/next/dist/docs/01-app | head`). 공식 스킬과 다르면 이 문서를 따른다.
- 서버 전용 모듈(`src/services.ts`, `src/env.server.ts`, DB와 auth 인스턴스)을 Client Component에서 import하지 않는다.
- 화면만 프로젝트(루트 `AGENTS.md` 맨 위 표시)면 데이터 패칭과 보호 페이지 대신 `prokit-ui`의 `references/screen-only.md`를 따른다.
- 새 UI 라이브러리나 상태 관리 라이브러리를 까닭 없이 더하지 않는다.

## 로그인한 사람만 보는 목록
```tsx
// apps/web/src/app/todos/page.tsx (Server Component)
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../services";
import TodoList from "./todo-list";

export default async function TodosPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) redirect("/login");
  return <TodoList />;
}
```
```tsx
// apps/web/src/app/todos/todo-list.tsx
"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { orpc } from "@/utils/orpc";

export default function TodoList() {
  const todos = useQuery(orpc.todo.list.queryOptions());
  if (todos.isPending) return <p>불러오는 중…</p>;
  if (todos.isError) return <p role="alert">목록을 불러오지 못했어요. <button type="button" onClick={() => todos.refetch()}>다시 불러오기</button></p>;
  if (todos.data.length === 0) return <p>아직 할 일이 없어요. <Link href="/todos/new">할 일 추가</Link></p>;
  return <ul>{todos.data.map((t) => <li key={t.id}>{t.title}</li>)}</ul>;
}
```
공개 화면인데 로그인한 사람에게 다르게 보이면, 첫 그림은 서버 세션으로 하고 그 뒤에는 조회 결과나 세션 훅에서 읽는다. 처음 값에 묶어 두면 다른 탭에서 로그인하거나 만료됐을 때 화면이 어긋난다.

## 더 깊이 볼 때
| 일 | 읽을 스킬 |
|---|---|
| 리렌더, 번들 크기, 요청이 줄줄이 이어짐 | `vercel-react-best-practices` |
| 부품의 props가 불어남, 합성 설계 | `vercel-composition-patterns` |
| `use cache`와 Cache Components를 켜거나 켠 프로젝트에서 라우트를 더함, 빌드의 blocking route 오류 | `next-cache-components-adoption`, `next-cache-components-optimizer` |
| Partial Prefetching을 켜거나 링크별로 조정 | `next-partial-prefetching-adoption`, `next-partial-prefetching-optimizer` |
| 개발 서버 안을 들여다봐야 하는 오류 | `next-dev-loop`(`/_next/mcp`) |
| `turbo.json`, 환경 변수의 캐시 입력 | `turborepo` |

느린 것은 재 보고 고친다. 고치기 전과 뒤의 값을 기록에 남긴다.
