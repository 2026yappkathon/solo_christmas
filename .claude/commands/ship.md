---
description: verify → 커밋 → rebase → push → tasks 완료 표시
argument-hint: [태스크 id] [커밋 메시지]
---

인자: $ARGUMENTS

1. `git status` 로 변경을 본다. 내 태스크와 무관한 변경(남의 feature 파일, 실험 파일)이 섞였으면 **멈추고** 목록을 보여준다.
2. `.env` · 키 · 대용량 파일이 스테이징 대상에 없는지 확인한다. 파일은 이름으로 하나씩 `git add` 한다 (`git add -A` 금지).
3. `npm run verify` — 실패하면 `/build-fix` 절차로 고친 뒤 다시.
4. 커밋. 변경이 여러 성격이면 나눠서 커밋한다. 형식 `<type>: <설명>` (`feat` · `fix` · `contract` · `docs` · `chore` · `demo`).
5. `git pull --rebase`.
   - 충돌이 나면 **내 쪽 파일만** 해소한다. 공용 파일(`docs/contract.md`, `package.json` 등) 충돌은 양쪽 내용을 다 살리고, 판단이 필요하면 멈추고 묻는다.
   - rebase 로 새 커밋이 들어왔으면 `npm run verify` 를 다시 돌린다.
6. `git push`. pre-push 훅이 verify 를 한 번 더 돌린다. `--no-verify` 는 쓰지 않는다.
7. 태스크 id 가 있으면 `docs/tasks.md` 그 줄 상태를 `완료` 로 고쳐 `chore: done <id>` 로 커밋·push.
8. 계약·공용 파일을 바꿨거나 남에게 부탁할 일이 있으면 `/handoff` 를 이어서 한다.
9. 보고: push 한 커밋 목록(한 줄씩)과 다음 태스크 후보 하나.
