# hackathon-starter

해커톤 당일 **빨리 만들고, 여럿이 동시에 밀어도 안 깨지게** 하는 기본 레포.
Vite React + Express 5 (JS) 위에 Claude Code 명령·에이전트·가드 훅을 얹었다.

## 팀원 준비 (5분)

```bash
git clone <이 레포> && cd <이 레포>
npm install            # 의존성 + pre-push 훅(빌드·테스트) 자동 설치
cp .env.example .env   # 키는 팀 채팅으로 받는다
npm run dev            # http://localhost:5173 → "서버 연결됨" 이 보이면 끝
```

Node 22.9 이상. Claude Code 를 쓰면 이 폴더에서 `claude` 를 실행한다. Codex·Cursor 는 `AGENTS.md` 를 읽게 한다.

## 당일 흐름

| 시점 | 누가 | 무엇을 |
|---|---|---|
| 주제 발표 직후 | 한 명 | `/kickoff <주제·심사기준·마감>` → spec · 계약 · 태스크 생성 후 push |
| 그 다음 | 전원 | `git pull` → `/claim T1` (각자 다른 태스크) |
| 작업 중 | 각자 | 내 feature 파일만 고친다. 30분 안에 `/ship` |
| 계약·공용 파일 변경 | 바꾼 사람 | `contract:` 커밋 + `/handoff` |
| 마감 -2시간 | 전원 | 기능 동결 → `/demo-check` → 녹화·제출 (`docs/demo.md`) |

## 왜 안 깨지나

| 장치 | 막는 것 |
|---|---|
| 기능 = 파일 하나 자동 등록 (`server/features/*.js` → `/api/<이름>`, `client/src/features/*/` → `#/<이름>`) | 라우터·App 파일 동시 수정 충돌 |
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
server/features/        API 하나 = 파일 하나
client/src/features/    화면 하나 = 폴더 하나
test/                   계약 테스트 (node --test)
.claude/commands/       /kickoff /claim /ship /handoff /review /build-fix /demo-check
.claude/agents/         planner · code-reviewer · build-error-resolver
```

명령·에이전트 일부는 [everything-claude-code](https://github.com/affaan-m/everything-claude-code)(MIT)를 참고했다. `NOTICE` 참조.
