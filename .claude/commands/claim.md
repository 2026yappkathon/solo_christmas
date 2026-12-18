---
description: 태스크를 잡고 바로 push 해 다른 사람에게 선점을 알린다
argument-hint: <태스크 id> [담당자 이름]
---

잡을 태스크: $ARGUMENTS

1. `git pull --rebase` — 최신 `docs/tasks.md` 를 본다.
2. 그 줄의 상태를 확인한다.
   - 이미 `진행` 이고 담당이 다른 사람이면 **멈추고** 사용자에게 알린다. 덮어쓰지 않는다.
   - `대기` 면 계속.
3. 담당자 이름: 인자에 있으면 그걸, 없으면 `git config user.name` 을 쓴다.
4. 그 줄만 고친다 — 담당 = 이름, 상태 = `진행`. 다른 줄·다른 파일은 건드리지 않는다.
5. `git add docs/tasks.md && git commit -m "chore: claim <id>"` → `git push`.
   - push 가 거절되면 `git pull --rebase` 후 2번부터 다시. 그사이 남이 잡았으면 멈추고 알린다.
6. 태스크의 완료 기준과 관련 계약(`docs/contract.md`)을 읽고, 손댈 파일 목록과 순서를 3줄 이내로 보고한 뒤 바로 시작한다.
