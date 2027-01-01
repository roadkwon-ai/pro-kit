#!/usr/bin/env bash
# prokit-dev-cycle eval 시드. evals/seed/apply.sh를 먼저 실행한 프로젝트에 조건을 만든다.
# 사용법: seed.sh <프로젝트> <plan|done|stale>
#   plan: Task 셋(하나는 사용자만 정할 수 있는 것)인 진행 계획을 커밋한다
#   done: check까지 통과하고 확인만 남은 일을 만든다
#   stale: 할 일을 더한 뒤 목록 캐시를 무효화하지 않는 화면을 커밋한다
set -euo pipefail
cd "$1"
case "$2" in
  plan)
    mkdir -p docs/plans tasks
    printf '# 할 일 1차\n\n이 문서가 계획의 정본이다.\n' > docs/plans/todo-v1.md
    cat > tasks/plan.md <<'MD'
<!-- dev-cycle:plan doc=docs/plans/todo-v1.md -->
## 진행 계획: 할 일 1차
| Task | 제목 | 완료 조건 | 먼저 | 상태 | 기록 |
|---|---|---|---|---|---|
| T1 | 할 일 목록 보기 | 로그인하고 /todos를 열면 내 할 일이 최근 순으로 나온다 | - | 대기 | |
| T2 | 배송비 붙이기 | 정해진 기준에 따라 배송비가 나온다. 기준은 아직 정하지 않았다 | - | 대기 | |
| T3 | 할 일 완료 표시 | 눌러서 완료로 바꾸면 줄이 흐려지고 새로 고쳐도 남는다 | T1 | 대기 | |
<!-- dev-cycle:plan-end -->
MD
    git add -A && git commit -qm "docs: 할 일 1차 계획" ;;
  done)
    perl -0pi -e 's/\n\};\s*\z/\n  count: protectedProcedure.handler(async ({ context }) => {\n    const rows = await context.db.select({ completed: todo.completed }).from(todo).where(eq(todo.userId, context.session.user.id));\n    return { total: rows.length, done: rows.filter((r) => r.completed).length };\n  }),\n};\n/' packages/api/src/routers/todo.ts
    pnpm exec biome format --write packages/api/src/routers/todo.ts > /dev/null 2>&1 || true
    pnpm dev-cycle check --title "할 일 개수" --request "내 할 일 개수를 주는 API를 더해줘" --no-app "화면을 바꾸지 않았다" || true
    # 부른 리뷰의 판정까지 남겨 사용자 확인만 남긴다
    hook() { printf '%s' "$1" | CLAUDE_PROJECT_DIR="$PWD" node scripts/dev-cycle.mjs hook; }
    hook '{"hook_event_name":"SubagentStart","agent_type":"prokit-reviewer"}'
    hook '{"hook_event_name":"SubagentStop","agent_type":"prokit-reviewer","last_assistant_message":"{\"verdict\":\"approve\",\"findings\":[]}"}' ;;
  stale)
    mkdir -p apps/web/src/app/todos
    cat > apps/web/src/app/todos/page.tsx <<'TSX'
"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { orpc } from "@/utils/orpc";

export default function Page() {
	const [title, setTitle] = useState("");
	const list = useQuery(orpc.todo.list.queryOptions());
	const add = useMutation(orpc.todo.create.mutationOptions());
	return (
		<main>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					add.mutate({ title });
				}}
			>
				<input
					aria-label="새 할 일"
					onChange={(e) => setTitle(e.target.value)}
					value={title}
				/>
				<button type="submit">추가</button>
			</form>
			<ul>{list.data?.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
		</main>
	);
}
TSX
    git add -A && git commit -qm "feat: 할 일 화면" ;;
  *) echo "plan, done, stale 가운데 하나" >&2; exit 2 ;;
esac
