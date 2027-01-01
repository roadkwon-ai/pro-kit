# 서버 테스트의 틀

실제 Postgres에서 프로시저를 두 계정의 세션으로 부른다. SQL로 같은 조건을 흉내 낸 것은 프로시저의 테스트가 아니다.

`pnpm dev-cycle check`와 `pnpm dev-cycle test`가 로컬 DB에 테스트 DB(`<개발 DB 이름>_test`)를 만들고, 마이그레이션이 바뀌면 다시 맞추고, 주소를 `TEST_DATABASE_URL`로 넘긴다. 개발 DB와 운영 DB를 쓰지 않는다. 파일 하나만 돌릴 때는 명령을 준다: `pnpm dev-cycle test -- pnpm --filter @<프로젝트>/api exec vitest run todo`.

vitest가 없는 프로젝트면 먼저 넣는다.
1. `pnpm --filter @<프로젝트>/api add -D vitest`, `packages/api/package.json`에 `"test": "vitest run --passWithNoTests"`, 루트 `package.json`에 `"test": "turbo run test"`
2. `turbo.json`의 `tasks`에 `"test": { "cache": false }`, `globalEnv`에 `"TEST_DATABASE_URL"`
3. `.dev-cycle.json`의 `commands.test`에 `"pnpm test"`

## 두 계정 격리
```ts
// packages/api/src/routers/todo.test.ts
import { createRouterClient } from "@orpc/server";
import { createDb } from "@<프로젝트>/db";
import { user } from "@<프로젝트>/db/schema/auth";
import { inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Context } from "../context";
import { appRouter } from "./index";

const url = process.env.TEST_DATABASE_URL;
const db = createDb({ DATABASE_URL: url ?? "postgresql://skip@localhost/skip" });
const [A, B] = ["a", "b"].map((x) => `test-${x}-${Date.now()}`);
const as = (id: string | null) =>
  createRouterClient(appRouter, {
    context: { db, session: id ? ({ user: { id } } as NonNullable<Context["session"]>) : null },
  });

describe.skipIf(!url)("할 일은 주인만 본다", () => {
  beforeAll(async () => {
    const now = new Date();
    await db.insert(user).values(
      [A, B].map((id) => ({ id, name: id, email: `${id}@test.local`, emailVerified: false, createdAt: now, updatedAt: now })),
    );
  });
  afterAll(() => db.delete(user).where(inArray(user.id, [A, B])));

  it("B는 A의 할 일을 보거나 고치거나 지울 수 없다", async () => {
    const made = await as(A).todo.create({ title: "A의 할 일" });
    expect((await as(B).todo.list()).map((t) => t.id)).not.toContain(made.id);
    await expect(as(B).todo.update({ id: made.id, title: "탈취" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(as(B).todo.delete({ id: made.id })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect((await as(A).todo.list()).find((t) => t.id === made.id)?.title).toBe("A의 할 일");
  });
  it("로그인하지 않으면 거절한다", async () => {
    await expect(as(null).todo.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
```
`user` 표의 열은 `packages/db/src/schema/auth.ts`에 맞춘다. 주소가 없으면 `skipped`로 끝난다. skipped는 통과가 아니다.

## 겹치는 요청
`Promise.all`로 한꺼번에 부르는 것만으로는 겹친다는 보장이 없다. 한쪽 트랜잭션이 행을 잡은 동안 다른 쪽을 부른다.
```ts
it("마지막 한 자리를 둘이 누르면 한 명만 된다", async () => {
  let release = () => {};
  const held = new Promise<void>((done) => { release = done; });
  const holder = db.transaction(async (tx) => {
    await tx.select().from(event).where(eq(event.id, id)).for("update");
    await held;
  });
  const both = Promise.allSettled([as(A).events.join({ eventId: id }), as(B).events.join({ eventId: id })]);
  await new Promise((r) => setTimeout(r, 100)); // 둘 다 잠금을 기다리게 한다
  release();
  await holder;
  expect((await both).filter((r) => r.status === "fulfilled")).toHaveLength(1);
});
```

## 경계 시각
직전, 같음, 직후 셋을 본다. 기다리지 말고 데이터의 시각을 옮기거나 `vi.setSystemTime`을 쓴다. 잠금을 기다리는 사이 시각이 지나는 경우는 위의 틀에서 `release` 전에 시각을 옮겨 본다.
