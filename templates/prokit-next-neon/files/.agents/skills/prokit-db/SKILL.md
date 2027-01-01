---
name: prokit-db
description: >-
  이 Better-T-Stack 프로젝트의 packages/db(Drizzle ORM과 Postgres. 개발은 로컬 Podman·Docker 컨테이너, 병합 전 확인과 운영은
  Neon)를 다룰 때 쓴다. 테이블과 컬럼 추가, 스키마 변경, 마이그레이션 만들기와 적용, 인덱스, 느린 질의, 로컬 DB 컨테이너,
  Neon 브랜치, DATABASE_URL 연결 문제를 다룬다. 새 테이블 설계, 열 이름이나 타입 바꾸기, 원격 DB에 적용, 쿼리가 느려요,
  로컬 DB 띄우기, podman compose, Neon 브랜치, db push 같은 요청에 쓴다. 열 하나를 더하는 일은 AGENTS.md의 규칙만으로 하고
  이 스킬을 열지 않는다. 권한과 소유권 검사는 prokit-api가 맡는다.
---

# DB: Drizzle과 Postgres

규칙은 루트 `AGENTS.md`의 "서버와 DB"에 있다. 여기에는 구조, 틀, 더 깊이 볼 곳만 적는다.

- 스키마 `packages/db/src/schema/*.ts`(`index.ts`에서 내보낸다), 관계 `packages/db/src/relations.ts`
- 마이그레이션 `packages/db/src/migrations/`(drizzle-kit이 만든다. 커밋한다)
- 인증 테이블 `schema/auth.ts`는 `pnpm auth:generate`가 만든다. 손으로 고치지 않는다
- 연결 `packages/db/src/index.ts`의 `createDb`(드라이버 `pg`). `DATABASE_URL`은 `apps/web/.env`에 있고 로컬 컨테이너를 가리킨다. 드라이버를 `@neondatabase/serverless`로 바꾸지 않는다. 그 드라이버는 로컬 Postgres에 붙지 않는다

## 테이블의 틀
```ts
// packages/db/src/schema/todo.ts
import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const todo = pgTable(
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

## 스키마를 바꿀 때
1. 스키마 파일을 고친다.
2. `commands.dbGenerate`에 `--name <이름>`을 붙여 SQL을 만든다(예: `pnpm --filter @<프로젝트>/db db:generate --name registration`). 루트 `pnpm db:generate`는 대화형 셸이 아니면 멈추므로 쓰지 않는다.
3. SQL을 읽는다. 뜻하지 않은 `DROP`, 타입 축소, 행이 있는 표의 기본값 없는 `NOT NULL`, 빠진 인덱스, 외래 키의 `ON DELETE`를 본다.
4. `commands.dbMigrate`로 로컬 개발 DB에 적용한다. 테스트 DB는 `pnpm dev-cycle check`가 맞춘다.
5. 배포하기 전에 Neon 개발 브랜치에 한 번 더 적용해 본다([references/migration-flow.md](references/migration-flow.md)).

- 이미 적용한 마이그레이션과 `snapshot.json`을 고치지 않는다. 고칠 일이 있으면 새로 만든다.
- 운영 데이터가 있는 열을 지우거나 이름과 타입을 바꾸는 일은 더하기와 지우기로 나눠 따로 배포한다(같은 문서의 "파괴적 변경").
- `db:push`는 로컬이나 버릴 브랜치에서 실험할 때만 쓴다.
- 운영 DB와 실제 사용자 데이터는 사용자가 요청할 때만 다룬다. 연결 문자열을 출력하지 않는다.

## 더 깊이 볼 때
| 일 | 읽을 곳 |
|---|---|
| 로컬 컨테이너 띄우기, 포트 충돌, Neon 브랜치에 적용, 파괴적 변경 | [references/migration-flow.md](references/migration-flow.md) |
| 타입, 제약, 인덱스, 느린 질의 | `supabase-postgres-best-practices`(서비스와 무관한 Postgres 규칙) |
| pooled와 direct 연결, 브랜치, 검색, 요금과 전송량 | `neon-postgres`(먼저 상위 `neon`) |
| 오래 도는 함수, 파일 저장, AI 호출을 Neon에 둘 때 | `neon-functions`, `neon-object-storage`, `neon-ai-gateway`(선택 묶음 `ops`). 새 의존이 생기므로 먼저 묻고 `docs/adr/`에 남긴다 |
