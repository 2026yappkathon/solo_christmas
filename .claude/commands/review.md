---
description: push 전 diff 를 code-reviewer 에이전트로 점검한다 (데모를 깨는 것만)
argument-hint: [기준 ref, 기본 origin/main]
---

기준: $ARGUMENTS (비어 있으면 `origin/main`)

1. `git fetch -q` 후 `git diff <기준>...HEAD` 와 `git diff`(아직 커밋 안 한 것)를 모은다.
2. `code-reviewer` 에이전트에게 diff 와 `docs/contract.md` · `docs/spec.md` 경로를 넘긴다. 결론을 미리 알려 주지 않는다.
3. 돌아온 지적 중 **차단** 등급만 바로 고친다. **권장** 은 목록만 보여주고 사용자가 고르게 한다.
4. 고쳤으면 `npm run verify` 를 다시 돌린다.
