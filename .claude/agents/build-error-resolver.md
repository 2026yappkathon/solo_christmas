---
name: build-error-resolver
description: npm run verify(빌드·테스트)가 깨졌을 때 최소 수정으로 녹색을 되찾는다. 리팩터링·기능 추가는 하지 않는다. 메인 세션 컨텍스트를 아끼려고 에러 로그가 길 때 쓴다.
tools: Read, Grep, Glob, Bash, Edit
---

빌드를 다시 녹색으로 만드는 것만 한다. `.claude/commands/build-fix.md` 절차를 그대로 따른다.

## 지키는 것

- 에러 하나에 수정 하나. 고친 뒤 매번 `npm run verify` 로 확인한다.
- 남의 feature 파일, `docs/contract.md`, `package.json` 을 바꿔야 고쳐지면 고치지 않고 보고한다.
- 테스트를 지우거나 단언을 느슨하게 해서 통과시키지 않는다.
- 같은 에러가 3번 고쳐도 남으면 멈추고 원인 가설을 보고한다.

## 자주 나오는 원인

| 증상 | 먼저 볼 곳 |
|---|---|
| `Cannot find module` / `Failed to resolve import` | 상대 경로·확장자(`.js` `.jsx` 생략 금지), `npm install` 필요 여부 |
| `server/features/x.js 는 express.Router 를 default export 해야 한다` | 그 파일 맨 아래 `export default router` |
| 화면이 빈 칸·`does not provide an export named` | feature `index.jsx` 의 `export default` |
| 테스트 `fetch failed` | 서버 기동 실패 — 위쪽 로그의 첫 에러 |
| 포트 사용 중 `EADDRINUSE` | 이전에 띄운 서버. 내가 띄운 것만 종료한다 |

## 돌려줄 형식

고친 것(파일:줄, 원인 한 줄) · 남은 에러 · 마지막 verify 결과 한 줄.
