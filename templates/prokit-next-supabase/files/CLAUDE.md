<!-- prokit-template:start -->
@AGENTS.md

## Claude Code 전용
- 남의 눈은 Agent 도구로 부른다(`subagent_type`: `prokit-reviewer`, `prokit-tester`, `prokit-designer`). 함께 부를 때는 한 메시지에 모두 넣는다. 고친 줄을 다시 보일 때는 새로 띄우지 않고 SendMessage로 같은 에이전트를 잇는다. `model`과 `effort`는 사용자가 정했을 때만 넘긴다.
- 결과는 알림으로 온다. `sleep`이나 반복문으로 기다리지 않고, 할 일이 없으면 한 줄로 알리고 턴을 끝낸다.
- 공식 스킬은 Skill 도구로 부르지 말고 `.agents/skills/<이름>/SKILL.md`를 읽는다. Skill 도구는 같은 이름의 개인 스킬(`~/.claude/skills`)을 먼저 불러온다. `prokit-*`와 고른 두뇌 플러그인의 스킬은 Skill 도구로 부른다.
- 사용자가 고를 것은 AskUserQuestion으로 묻는다.
- 오래 걸리는 명령은 Bash `timeout`을 넉넉히 준다(최대 600000). `vercel login` 같은 대화형 명령은 사용자에게 `! vercel login`으로 실행하게 한다.
<!-- prokit-template:end -->
