---
description: 표에 없는 새 일을 tasks.md 에 추가하고 바로 내 것으로 잡는다
argument-hint: <할 일 설명> [담당자 이름]
---

새 일: $ARGUMENTS

표에 이미 있는 일이면 이 명령이 아니라 `/claim <id>` 를 쓴다.

1. `git pull --rebase` 후 `docs/tasks.md` 를 읽는다. 같은 일이 이미 있으면 **멈추고** 그 id 를 알려준다.
2. `docs/spec.md` 데모 시나리오에 닿는 일인지 본다. 닿지 않으면 한 줄로 경고하고 사용자에게 계속할지 묻는다 (범위 밖 기능 방지).
3. 줄을 만든다.
   - id: 표의 가장 큰 `T` 번호 + 1
   - 영역: `서버` · `화면` · `데이터` · `발표` 중 하나
   - 완료 기준: 누가 봐도 참·거짓이 갈리는 한 줄 (명령 결과나 화면 상태)
   - 담당: 인자에 이름이 있으면 그것, 없으면 `git config user.name` · 상태: `진행`
   - 한 시간을 넘을 것 같으면 `planner` 에이전트로 쪼개서 여러 줄로 넣는다
4. 표 **맨 아래**에 붙인다. 다른 줄은 건드리지 않는다.
5. 서버·화면이 만나는 API 가 새로 생기면 `docs/contract.md` 에 요청·응답 예시도 같이 적는다 (상태: 목).
6. `git add docs/tasks.md docs/contract.md && git commit -m "chore: task T<id> <짧은 제목>"` → `git push`.
   - push 가 거절되면 `git pull --rebase`. 그사이 같은 id 가 생겼으면 내 줄의 번호를 다시 매기고 커밋을 고친 뒤 push 한다.
7. 손댈 파일과 순서를 3줄 이내로 보고하고 바로 시작한다.
