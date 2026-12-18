# AGENTS.md

이 레포의 규칙은 전부 `CLAUDE.md` 에 있다. **작업 전에 `CLAUDE.md` 를 읽고 그대로 따른다.**

Codex · Cursor 등 Claude Code 가 아닌 도구에서 달라지는 점만 적는다.

- `.claude/hooks/` 가드는 Claude Code 에서만 돈다. 아래 금지를 스스로 지킨다.
  - `git push --force` · `git push -f` · `git commit --no-verify` · `git reset --hard` 금지
  - `.env` 와 API 키를 커밋하거나 코드에 쓰지 않는다
- `.claude/commands/*.md` 는 Claude 슬래시 명령이지만 내용은 평범한 절차서다. `/ship` 이 필요하면 `.claude/commands/ship.md` 를 읽고 그 순서대로 한다.
- `.githooks/pre-push`(빌드 + 테스트)는 도구와 관계없이 돈다. 실패하면 고치고 다시 push 한다.
