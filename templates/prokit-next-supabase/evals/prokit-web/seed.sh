#!/usr/bin/env bash
# prokit-web eval 시드. evals/seed/apply.sh를 먼저 실행한 프로젝트에 조건을 만든다.
# 사용법: seed.sh <프로젝트> slow
#   slow: 같은 목록을 쿼리 키 셋으로 세 번 부르는 할 일 화면을 커밋한다
set -euo pipefail
cd "$1"
case "$2" in
  slow)
    mkdir -p apps/web/src/app/todos
    cat > apps/web/src/app/todos/page.tsx <<'TSX'
"use client";
import { useQuery } from "@tanstack/react-query";
import { client, orpc } from "@/utils/orpc";

function Total() {
	const todos = useQuery({
		queryKey: ["todo-total"],
		queryFn: () => client.todo.list(),
	});
	return <p>전체 {todos.data?.length ?? 0}개</p>;
}
function Done() {
	const todos = useQuery({
		queryKey: ["todo-done"],
		queryFn: () => client.todo.list(),
	});
	return <p>완료 {todos.data?.filter((t) => t.completed).length ?? 0}개</p>;
}
export default function Page() {
	const todos = useQuery(orpc.todo.list.queryOptions());
	return (
		<main>
			<h1>할 일</h1>
			<Total />
			<Done />
			<ul>
				{todos.data?.map((t) => (
					<li key={t.id}>{t.title}</li>
				))}
			</ul>
		</main>
	);
}
TSX
    git add -A && git commit -qm "feat: 할 일 화면" ;;
  *) echo "모르는 조건: $2" >&2; exit 2 ;;
esac
