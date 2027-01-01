---
name: prokit-api
description: >-
  이 Better-T-Stack 프로젝트의 서버 경계를 다룰 때 쓴다. packages/api의 oRPC 프로시저와 라우터, packages/auth의 Better Auth
  설정, 세션, 로그인과 회원가입, 권한, 내 데이터만 보이게 하는 소유권 검사, 입력 검증, 서버 테스트 쓰기를 다룬다. 소셜 로그인,
  관리자 권한, 첫 라우터 만들기, 다른 사람 데이터가 보여요, userId로 조회, 서버 테스트 도입 같은 요청에 쓴다. 이미 있는
  라우터에 프로시저 하나를 더하는 일은 AGENTS.md의 규칙만으로 하고 이 스킬을 열지 않는다. 테이블과 마이그레이션은
  prokit-db, 화면은 prokit-web과 prokit-ui가 맡는다.
---

# 서버 경계: oRPC와 Better Auth

규칙은 루트 `AGENTS.md`의 "서버와 DB"에 있다. 여기에는 구조, 틀, 더 깊이 볼 곳만 적는다.

- `packages/api/src/index.ts`: `publicProcedure`, `protectedProcedure`(세션이 없으면 `UNAUTHORIZED`)
- `packages/api/src/context.ts`: `Context = { session, db }`. 요청마다 `apps/web/src/context.ts`가 만든다
- `packages/api/src/routers/`: 라우터. `routers/index.ts`의 `appRouter`에 등록한다
- `packages/auth/src/index.ts`: `createAuth`
- HTTP 진입점: `apps/web/src/app/api/rpc/[[...rest]]/route.ts`, `apps/web/src/app/api/auth/[...all]/route.ts`

## 프로시저의 틀
```ts
// packages/api/src/routers/todo.ts
import { ORPCError } from "@orpc/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { todo } from "@<프로젝트>/db/schema/todo";
import { protectedProcedure } from "../index";

export const todoRouter = {
  list: protectedProcedure.handler(({ context }) =>
    context.db
      .select({ id: todo.id, title: todo.title, completed: todo.completed })
      .from(todo)
      .where(eq(todo.userId, context.session.user.id))
      .orderBy(desc(todo.createdAt))
      .limit(100),
  ),
  update: protectedProcedure
    .input(
      z
        .object({ id: z.string().min(1), title: z.string().trim().min(1).max(200).optional(), completed: z.boolean().optional() })
        .refine((v) => v.title !== undefined || v.completed !== undefined, "바꿀 값이 없다"),
    )
    .handler(async ({ input: { id, ...patch }, context }) => {
      const [row] = await context.db
        .update(todo)
        .set(patch)
        .where(and(eq(todo.id, id), eq(todo.userId, context.session.user.id)))
        .returning({ id: todo.id, title: todo.title, completed: todo.completed });
      if (!row) throw new ORPCError("NOT_FOUND");
      return row;
    }),
};
```
- `@<프로젝트>`는 루트 `package.json`의 `name`으로 만든 작업 공간 이름이다(예: `@my-app/db`). `packages/api`에 `drizzle-orm`이 없으면 `pnpm --filter @<프로젝트>/api add drizzle-orm@catalog:`로 더한다.
- 오류는 `ORPCError` 코드로 나눈다: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST`, 화면이 다르게 안내할 규칙은 이름 있는 코드(`EVENT_FULL`).
- 요청이 `userId`를 받아 남의 데이터를 달라고 해도 세션으로 만들고 까닭을 설명한다. 관리자 기능이면 역할을 서버에서 확인하고 그 테스트를 쓴다.
- Better-T-Stack의 `--examples todo`는 소유권 검사 없는 예제다. 따라 하지 않는다.

## 테스트
두 계정 격리, 겹치는 요청, 경계 시각의 틀은 [references/server-tests.md](references/server-tests.md)다. 테스트 DB는 `check`가 만들고 마이그레이션을 맞춘다.

## 더 깊이 볼 때
| 일 | 읽을 스킬 |
|---|---|
| Better Auth 설정, 세션, 플러그인 | `better-auth-best-practices` |
| 비밀값, 쿠키, CSRF, trusted origins, 요청 제한 | `better-auth-security-best-practices` |
| 이메일과 비밀번호 가입, 검증, 재설정 | `email-and-password-best-practices` |
| 배포 주소와 환경 변수 | `prokit-deploy` |

외부 서비스(OAuth, 결제, 메일)는 흉내 낸 응답만으로 확인했다고 하지 않는다. 실제 응답을 한 번 본다. 사용자가 동의한 시험 계정으로 부르거나, 보고의 해 볼 순서에 사용자가 직접 할 일로 넣는다. 보지 못했으면 그렇게 적는다.
