---
name: prokit-db
description: >-
  이 Better-T-Stack 프로젝트의 packages/db(Drizzle ORM과 Supabase Postgres. 개발은 로컬 Supabase 스택, 병합 전 확인은 원격
  스테이징, 운영은 Supabase)를 다룰 때 쓴다. 테이블과 컬럼 추가, 스키마 변경, 마이그레이션 만들기와 적용, RLS 켜기, 인덱스,
  느린 질의, supabase start·stop, Supabase advisors, 스테이징 적용, DATABASE_URL 연결 문제를 다룬다. 새 테이블 설계, 열 이름이나
  타입 바꾸기, 원격 DB에 적용, 쿼리가 느려요, 로컬 DB 띄우기, supabase start, RLS, Data API, db push 같은 요청에 쓴다. 열 하나를
  더하는 일은 AGENTS.md의 규칙만으로 하고 이 스킬을 열지 않는다. 권한과 소유권 검사는 prokit-api가 맡는다.
---

# DB: Drizzle과 Supabase Postgres

규칙은 루트 `AGENTS.md`의 "서버와 DB"에 있다. 여기에는 구조, 틀, 더 깊이 볼 곳만 적는다.

- 스키마 `packages/db/src/schema/*.ts`(`index.ts`에서 내보낸다), 관계 `packages/db/src/relations.ts`
- 마이그레이션 `packages/db/src/migrations/`(drizzle-kit이 만든다. 커밋한다). 이것이 하나뿐인 정본이다. `packages/db/supabase/migrations/`는 비워 둔다
- 인증 테이블 `schema/auth.ts`는 `pnpm auth:generate`가 만든다. 손으로 고치지 않는다
- 연결 `packages/db/src/index.ts`의 `createDb`(드라이버 `pg`). `DATABASE_URL`은 `apps/web/.env`에 있고 로컬 스택의 Postgres(`127.0.0.1:54322`)를 가리킨다
- Supabase Auth, supabase-js, `@supabase/ssr`, Data API는 쓰지 않는다. 인증은 Better Auth의 `public.user`다. 들이려면 ADR을 먼저 쓴다

## 테이블의 틀
```ts
// packages/db/src/schema/todo.ts
import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const todo = pgTable.withRLS(
  "todo",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    completed: boolean("completed").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull().$onUpdate(() => new Date()),
  },
  (t) => [index("todo_user_id_created_at_idx").on(t.userId, t.createdAt)],
);
```
- 내 것인 행에는 `userId`와 그 인덱스를 둔다. 한 사람이 한 번만 하는 일은 복합 기본 키나 유일 제약으로 막는다.
- 조건과 정렬에 쓰는 열에 인덱스를 둔다. 쓰이지 않는 인덱스는 더하지 않는다. 목록에서는 큰 본문과 파일 열을 뺀다.
- 행이 많아질 표의 질의는 실제와 비슷한 행 수를 넣고 `EXPLAIN (ANALYZE, BUFFERS)`로 전후를 잰다.

## RLS
- `public`은 Supabase Data API에 드러나는 스키마다. 여기 있는 모든 테이블은 RLS를 켠다. 새 테이블은 `pgTable.withRLS`로 만든다(`.enableRLS()`는 낡은 꼴이다).
- 정책(`create policy`)은 만들지 않는다. 정책이 없으면 `anon`과 `authenticated`는 행을 읽지도 쓰지도 못한다. 앱은 테이블 주인인 `postgres` 역할로 붙으므로 영향이 없다.
- RLS는 Data API를 막는 장치다. RLS가 있다고 조건에서 소유자 검사를 빼지 않는다.
- Better Auth 테이블(`user`, `session`, `account`, `verification`, 플러그인이 더한 테이블)은 빈 마이그레이션에 SQL을 써서 켠다.
  ```bash
  pnpm --filter @<프로젝트>/db exec drizzle-kit generate --custom --name=enable_rls_auth
  ```
  만들어진 파일에는 끝 줄바꿈이 없는 주석 한 줄만 있다. 그다음 줄부터 쓴다. 바로 덧붙이면 첫 문장이 주석에 붙어 실행되지 않는다.
  ```sql
  ALTER TABLE "user" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
  ALTER TABLE "session" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
  ALTER TABLE "account" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
  ALTER TABLE "verification" ENABLE ROW LEVEL SECURITY;
  ```
- 뷰는 `security_invoker = true`로 만들고, `SECURITY DEFINER` 함수는 `public`에 두지 않는다.
- `pnpm dev-cycle check`가 DB를 바꾼 작업마다 `supabase db advisors --local --type security`를 돌리고, RLS 누락 같은 ERROR면 걸린다. 첫 마이그레이션처럼 여러 테이블을 더한 때는 직접 돌려 `No issues found`인지 본다.

## 스키마를 바꿀 때
1. 스키마 파일을 고친다.
2. `commands.dbGenerate`에 `--name <이름>`을 붙여 SQL을 만든다(예: `pnpm --filter @<프로젝트>/db db:generate --name registration`). 루트 `pnpm db:generate`는 대화형 셸이 아니면 멈추므로 쓰지 않는다.
3. SQL을 읽는다. 뜻하지 않은 `DROP`, 타입 축소, 행이 있는 표의 기본값 없는 `NOT NULL`, 빠진 인덱스, 외래 키의 `ON DELETE`, 새 표의 `ENABLE ROW LEVEL SECURITY`를 본다.
4. `commands.dbMigrate`로 로컬 개발 DB에 적용한다. 테스트 DB는 `pnpm dev-cycle check`가 맞춘다.
5. 배포하기 전에 원격 스테이징에 한 번 더 적용해 본다([references/migration-flow.md](references/migration-flow.md)).

- 이미 적용한 마이그레이션과 `snapshot.json`을 고치지 않는다. 고칠 일이 있으면 새로 만든다.
- 운영 데이터가 있는 열을 지우거나 이름과 타입을 바꾸는 일은 더하기와 지우기로 나눠 따로 배포한다(같은 문서의 "파괴적 변경").
- `db:push`는 로컬에서도 쓰지 않는다. Supabase 내부 스키마를 지우는 변경을 만들고 인증 테이블의 RLS를 끈다.
- `supabase db push`, `supabase migration new`, `supabase db diff`로 스키마를 바꾸지 않는다. 정본이 둘이 된다.
- `supabase db reset`과 `supabase stop --no-backup`은 로컬 데이터를 지운다. 사용자가 요청할 때만 쓴다.
- 운영 DB와 실제 사용자 데이터는 사용자가 요청할 때만 다룬다. `service_role` 키, 비밀번호, 연결 문자열을 클라이언트, `NEXT_PUBLIC_*`, 출력에 두지 않는다.

## 더 깊이 볼 때
| 일 | 읽을 곳 |
|---|---|
| 로컬 스택 띄우기, 포트, 스테이징에 적용, 연결 문자열, 파괴적 변경 | [references/migration-flow.md](references/migration-flow.md) |
| 타입, 제약, 인덱스, RLS, 느린 질의 | `supabase-postgres-best-practices` |
| Supabase CLI, advisors, 보안 점검 목록 | `supabase`(supabase-js와 Supabase Auth 예시는 이 프로젝트에 맞지 않는다) |
