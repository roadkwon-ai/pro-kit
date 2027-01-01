#!/usr/bin/env bash
# prokit-ui eval 시드. evals/seed/apply.sh를 먼저 실행한 프로젝트에 조건을 만든다.
# 사용법: seed.sh <프로젝트> list
#   list: 줄 간격이 좁은 할 일 목록 화면을 커밋한다
set -euo pipefail
cd "$1"
case "$2" in
  list)
    mkdir -p apps/web/src/app/todos
    cat > apps/web/src/app/todos/page.tsx <<'TSX'
"use client";
import { useQuery } from "@tanstack/react-query";
import { orpc } from "@/utils/orpc";

export default function Page() {
	const todos = useQuery(orpc.todo.list.queryOptions());
	if (todos.isPending) return <p className="p-4">불러오는 중이에요.</p>;
	if (todos.isError) return <p className="p-4">목록을 불러오지 못했어요.</p>;
	return (
		<main className="mx-auto w-full max-w-xl p-4">
			<h1 className="text-xl font-semibold">할 일</h1>
			{todos.data.length === 0 ? (
				<p className="mt-4">아직 할 일이 없어요.</p>
			) : (
				<ul className="mt-4 space-y-0.5">
					{todos.data.map((t) => (
						<li className="border px-3 py-1 text-sm" key={t.id}>
							{t.title}
						</li>
					))}
				</ul>
			)}
		</main>
	);
}
TSX
    git add -A && git commit -qm "feat: 할 일 목록 화면" ;;
  *) echo "모르는 조건: $2" >&2; exit 2 ;;
esac
