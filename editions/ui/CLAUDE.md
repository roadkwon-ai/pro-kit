@AGENTS.md

## Claude Code 전용
- 프로젝트 이름과 위치를 물을 때는 AskUserQuestion을 쓴다. 한 번에 묻는다. PRD나 만들 것은 `/prokit-init <PRD 파일 경로나 내용, 만들고 싶은 것>`의 인자나 대화로 받고, 없어도 진행한다. 스킬 구성은 `prokit-init` 3절대로 묻는다. 선택지가 4개를 넘는 항목(두뇌, 추가 스킬, 선택 묶음)은 대화에 전체 번호 목록을 보여 준다. 선택지마다 한 줄 설명을 `description`에 넣고, 추천한 선택지에는 ` (추천)`을 붙여 앞에 둔다.
- 오래 걸리는 명령은 Bash `timeout`을 넉넉히(최대 600000) 주거나 `run_in_background`로 실행한다. 예: 의존성까지 설치하는 `pnpm create better-t-stack … --install`.
- 새 프로젝트 경로에서 실행할 명령은 `cd`를 섞지 말고 절대 경로로 준다. 예: `pnpm --dir <프로젝트 절대 경로> skills:check`. `pnpm create`는 예외다(AGENTS.md 4번의 서브셸). 셸이 템플릿 디렉터리에 머물지 않게 한다.
