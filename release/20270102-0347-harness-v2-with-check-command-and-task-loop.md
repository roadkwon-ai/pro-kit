# v0.4.0 — Harness v2 with Check Command and Task Loop

- 날짜: 2027-01-02 03:47 (KST)
- 이전 버전: v0.3.16
- 전체 변경: https://github.com/roadkwon-ai/pro-kit/compare/v0.3.16...v0.4.0

## Features

- **BREAKING** 하네스 2판: 글로 지키던 절차를 명령 하나와 루프로 바꾼다 (`8d5b9f7`)
  - 확인은 `pnpm dev-cycle check` 하나가 한다. 케이스 선택, 대조표, audit, 위임 계획을 없앤다
  - 코드는 메인 에이전트만 쓴다. 에이전트를 8개에서 4개(reviewer, tester, designer, analyzer)로 줄인다
  - 리뷰, 사용 시험, 디자인 검토는 바뀐 코드에 필요할 때만 한꺼번에 부르고 많아야 두 바퀴 돈다
  - Task 루프(`next`, `loop`, `hold`, `confirm`)를 추가한다. 사용자만 정할 수 있는 Task는 물음을 남기고 멈춘다
  - 사용 시나리오를 `e2e/`에 남겨 다음 변경 때 다시 돌린다
  - 확인하지 않은 코드나 비밀값이 든 커밋을 훅이 막는다
  - PRD 없이 시작할 수 있다. 기획, PRD, 설계, Task 계획은 만든 프로젝트에서 고른 두뇌와 함께 쓴다
  - 1판 프로젝트는 `install.sh <프로젝트> --upgrade`로 올린다. 먼저 `--diff`를 붙여 실행하면 바뀔 내용을 미리 볼 수 있다
  - 문서를 2판에 맞추고 설계, 측정 보고서, 검증 기록을 추가한다
  - `doc-values.mjs --list`의 긴 출력이 파이프로 넘길 때 잘리던 문제를 고친다
