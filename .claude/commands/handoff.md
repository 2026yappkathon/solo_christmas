---
description: docs/handoff.md 맨 위에 5필드 블록을 추가하고 push 한다
argument-hint: [한 줄 제목]
---

제목 힌트: $ARGUMENTS

1. `date '+%Y-%m-%d %H:%M'` 로 시각을 확인한다. 추측하지 않는다.
2. `git log --oneline -10` 과 `git status` 로 이번에 한 일을 모은다.
3. `docs/handoff.md` 의 `<!-- 새 블록은 이 줄 바로 아래에 넣는다 -->` 바로 아래에 블록 하나를 넣는다.

```markdown
## <시각> <이름> — <한 줄 제목>

- **Branch/Worktree**: `main` · <경로>
- **Changed**: <파일 N개, 한 줄 요약>
- **Verified**: <마지막 통과 검증. 안 했으면 "미실행">
- **Next**: <다음 할 일. 남에게 부탁이면 "@이름: ...">
- **Blocker/Note**: <있으면, 없으면 "—">
```

4. 5필드 외 항목을 넣지 않는다. 길어지면 각 필드를 한 줄로 줄인다.
5. `docs: handoff — <제목>` 으로 커밋·push.
