# solo_christmas

2026 얍커톤 9조 · 주제: 크리스마스 + 솔로


해커톤 당일 **빨리 만들고, 여럿이 동시에 밀어도 안 깨지게** 하는 기본 레포.
화면 Vite React (JS) · 서버 Kotlin Spring Boot 4 위에 Claude Code 명령·에이전트·가드 훅을 얹었다.

## 팀원 준비 (5분)

```bash
git clone <이 레포> && cd <이 레포>
npm install            # 의존성 + pre-push 훅(빌드·테스트) 자동 설치
cp .env.example .env   # 키가 필요하면 민석에게 따로 받는다 (이슈에 쓰지 않는다 — 공개 레포)
npm run dev            # http://localhost:5173 → "서버 연결됨" 이 보이면 끝
```

Node 22.9 이상, JDK 21. Claude Code 를 쓰면 이 폴더에서 `claude` 를 실행한다. Codex·Cursor 는 `AGENTS.md` 를 읽게 한다.

## 당일 흐름

| 시점 | 누가 | 무엇을 |
|---|---|---|
| 주제 발표 직후 | 한 명 | `/kickoff <주제·심사기준·마감>` → spec · 계약 · 태스크 생성 후 push |
| 그 다음 | 전원 | `git pull` → `/claim T1` (각자 다른 태스크) |
| 새 기능을 하고 싶을 때 | 각자 | `/task <설명>` → 표 맨 아래에 줄 추가 + 내 것으로 잡기 (이슈는 안 만든다) |
| 작업 중 | 각자 | 내 feature 파일만 고친다. 30분 안에 `/ship` |
| 계약·공용 파일 변경 | 바꾼 사람 | `contract:` 커밋 + `/handoff` |
| 첫 1시간 안 | 한 명 | Render 배포 경로 뚫기 (`docs/demo.md` 배포) — 빈 화면이라도 공개 URL 먼저 |
| 세션 닫기 전 | 각자 | `/export` 로 AI 대화 기록 저장 (제출물) |
| 마감 -2시간 | 전원 | 기능 동결 → `/demo-check` → 보고서·대화 기록 zip·URL 제출 (`docs/demo.md`) |

## 규칙 다섯 줄

1. 내 태스크의 feature 파일만 고친다. 남의 파일은 handoff 로 부탁한다.
2. API 모양은 `docs/contract.md` 가 정본이다. 바꾸면 `contract:` 커밋을 하고 이슈 #2 에 한 줄 남긴다.
3. 파일은 이름으로 하나씩 `git add` 한다. `git push --force` 와 `--no-verify` 는 쓰지 않는다.
4. 30분 안에 push 한다. push 전에 `git pull --rebase` 한다.
5. 작업 단위가 끝나면 `docs/handoff.md` 맨 위에 블록 하나를 쓴다.

## Claude 없이 할 때 (Codex · Cursor · 손)

| 명령 | 손으로 하면 |
|---|---|
| `/claim T3` | `git pull --rebase` → `docs/tasks.md` T3 줄에 담당·`진행` → `git add docs/tasks.md && git commit -m "chore: claim T3" && git push` |
| `/task 설명` | `git pull --rebase` → `docs/tasks.md` 맨 아래에 `| T<최대+1> | 영역 | 할 일 | 완료 기준 | 내 이름 | 진행 | |` → 커밋·push (거절되면 rebase 후 번호 다시) |
| `/ship` | `npm run verify` → 파일별 `git add` → `git commit -m "feat: ..."` → `git pull --rebase` → `git push` → tasks 줄 `완료` |
| `/handoff` | `docs/handoff.md` 맨 위에 5필드 블록 (파일 안 틀 참고) |

자세한 절차는 `.claude/commands/*.md` 에 평범한 글로 적혀 있다.

## 이슈 #2 로 바로 알릴 것

팀 채팅은 없다. 사람 공지·요청은 이슈 #2(`@아이디` 로 부르면 알림), 자동 진행 요약은 이슈 #1. 나머지는 pull 해서 읽는다.

- **킥오프 10분**: 아이디어와 데모 시나리오를 같이 정한다. `/kickoff` 결과를 화면에 띄워 놓고 보면서 정한다.
- **계약 변경**: 상대 화면·서버가 바로 깨지므로 push 하고 이슈 #2 에 `@상대아이디` 로 한 줄 쓴다. handoff 는 상대가 pull 해야 보인다.
- **막힘 15분**: 혼자 15분 넘게 막히면 `막힘` 표시를 하고 이슈 #2 에 도움을 요청한다.

## 정시 진행 요약 (30분마다)

방치된 태스크를 빨리 찾으려고 둔다. **방치 판정은 스크립트가 git 기록으로 계산하고, LLM(`claude -p`)은 그 사실로 문장만 쓴다.**
진행 중인데 45분 넘게 push 가 없는 태스크를 방치로 본다. 특이사항이 없으면 한 줄만 나간다.

```bash
# 한 명의 노트북에서 1회 준비
gh issue create --title "진행 상황 (자동)" --body "30분마다 자동 댓글. 이 이슈를 구독하면 GitHub 앱으로 알림이 온다."
gh issue pin <번호>
# .env 에 STATUS_ISSUE=<번호>  (Slack·Discord 면 STATUS_WEBHOOK_URL 을 대신 넣는다)

npm run status:loop   # 10:00~17:00 사이 :00 · :30 마다 요약을 댓글로 단다
npm run status        # 지금 한 번 보기 (전송 안 함)
```

팀원은 그 이슈를 구독(Subscribe)해 두고, 특이사항이 있을 때만 댓글로 답한다.

## 왜 안 깨지나

| 장치 | 막는 것 |
|---|---|
| 기능 = 파일 하나 자동 등록 (`server/.../features/<이름>/` 의 `@RestController` → `/api/<이름>`, `client/src/features/*/` → `#/<이름>`) | 라우터·App 파일 동시 수정 충돌 |
| `docs/contract.md` + 서버 목 먼저 | 화면이 서버를 기다리는 대기 · 필드명 어긋남 |
| `.githooks/pre-push` (빌드 + 테스트) | 깨진 코드가 main 에 들어감 |
| `.claude/hooks/guard-bash.mjs` | 강제 push · `--no-verify` · `reset --hard` · `git add -A` |
| `.claude/hooks/guard-secrets.mjs` | API 키가 코드·문서에 써짐 |
| `.claude/hooks/session-start.mjs` | 새 세션이 남의 진행 상황을 모르고 시작함 |
| `docs/tasks.md` 한 줄 소유 + `/claim` 즉시 push | 같은 일을 둘이 함 |

## 파일 지도

```
CLAUDE.md               모든 규칙의 정본 (사람·에이전트 공통)
AGENTS.md               Codex·Cursor 용 안내 (CLAUDE.md 를 가리킴)
docs/spec.md            한 줄 피치 · 데모 시나리오 = 범위
docs/contract.md        API 계약 — 서버·화면의 유일한 약속
docs/tasks.md           태스크 보드
docs/handoff.md         작업 인계 (최신이 위)
docs/decisions.md       결정 한 줄 기록
docs/demo.md            일정 역산 · 공개 주소 · 데모 체크리스트
server/                 Kotlin Spring Boot — app/features/<이름>/ 에 API 하나씩
client/src/features/    화면 하나 = 폴더 하나
server/src/test/        계약 테스트 (./gradlew test)
scripts/ · test/        진행 요약 스크립트와 그 테스트
.claude/commands/       /kickoff /claim /ship /handoff /review /build-fix /demo-check
.claude/agents/         planner · code-reviewer · build-error-resolver
```

명령·에이전트 일부는 [everything-claude-code](https://github.com/affaan-m/everything-claude-code)(MIT)를 참고했다. `NOTICE` 참조.
