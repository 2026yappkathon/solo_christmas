# 해커톤 레포 규칙

> 모든 사람·모든 에이전트(Claude Code · Codex · Cursor)가 따르는 단일 정본. `AGENTS.md` 는 이 파일을 가리키기만 한다.
> 목표는 둘이다. **데모가 마감까지 돌아간다.** **여러 명이 동시에 밀어도 서로 깨뜨리지 않는다.**

## 1. 시작할 때 (매 세션)

1. `git pull --rebase` 부터. SessionStart 훅이 최신 handoff 와 진행 중 태스크를 보여준다.
2. `docs/spec.md` 의 한 줄 피치와 데모 시나리오를 읽는다. 데모 시나리오에 없는 기능은 만들지 않는다.
3. 할 일은 `docs/tasks.md` 에서 고른다. `/claim <id>` 로 잡고 나서 손댄다. 표에 없는 일은 `/task <설명>` 으로 줄을 만들고 시작한다. GitHub 이슈는 쓰지 않는다 (진행 요약 #1 만).

## 2. 파일 소유 — 충돌을 막는 핵심

| 위치 | 주인 | 규칙 |
|---|---|---|
| `server/src/main/kotlin/app/features/<이름>/` | 태스크 담당자 | 새 API = 새 폴더 + `@RestController` + `@RequestMapping("/api/<이름>")`. 컴포넌트 스캔으로 자동 등록된다 |
| `client/src/features/<이름>/` | 태스크 담당자 | 새 화면 = 새 폴더. 자동으로 `#/<이름>` 이 생긴다 |
| `server/src/test/kotlin/app/features/<이름>/` | 태스크 담당자 | 새 API 마다 응답 필수 필드만 확인 (`HealthControllerTest` 복사) |
| `docs/contract.md` | **공용** | API 모양의 유일한 약속. 바꾸려면 여기부터 고치고 handoff 로 알린다 |
| `client/src/style.css` · `client/src/assets/` | **디자이너** | 색·글꼴·간격·그림자는 CSS 변수(토큰)로만 정의한다. 개발자는 값을 직접 쓰지 않고 `var(--accent)` 같은 토큰과 클래스만 쓴다 → 디자이너가 토큰을 바꾸면 전 화면이 한 번에 바뀐다 |
| `ServerApplication.kt` · `app/common/` · `build.gradle.kts` · `client/src/App.jsx` · `api.js` · `client/src/ui/` | **공용** | 거의 고칠 일이 없게 만들어 뒀다. 고치면 handoff 에 남긴다 |
| `package.json` · `package-lock.json` · `server/build.gradle.kts` | **공용** | 의존성 추가는 그 변경만 단독 커밋 → 바로 push. 다른 변경과 섞지 않는다 |

남의 feature 파일을 고쳐야 하면 직접 고치지 말고 handoff 에 요청을 남기고, 이슈 #2 에 `@아이디` 로 알린다.

**소통 채널은 GitHub 이슈뿐이다** (팀 채팅 없음). 사람 공지·요청은 이슈 #2, 자동 진행 요약은 이슈 #1. md 파일 안의 `@이름` 은 알림이 가지 않으니, 부탁은 꼭 이슈 #2 댓글로 `@아이디` 를 붙인다.

| 사람 | GitHub |
|---|---|
| 민석 | `colamong` |
| 성주 | `Sungju1204` |
| 동현 | `GwonDongHyeon21` |
| 소현 (디자인) | `maengsso` |

## 3. 계약 먼저, 목(mock) 먼저

- API 를 새로 만들면 `docs/contract.md` 에 요청·응답 예시를 먼저 적고 push 한다.
- 서버는 실제 구현 전에 계약의 응답 예시를 그대로 돌려주는 목부터 올린다. 화면 담당은 목에 붙여 바로 진행한다.
- 계약을 바꾸는 커밋은 메시지에 `contract:` 를 붙인다 (예: `contract: /api/match 응답에 rank 추가`).

## 4. 브랜치·커밋·push

- **main 하나로 간다.** 해커톤 하루에 PR 리뷰를 기다릴 시간이 없다. 대신 아래 두 장치가 main 을 지킨다.
  - `.githooks/pre-push` 가 `npm run verify`(빌드 + 테스트)를 돌린다. 실패하면 push 가 막힌다. `npm install` 때 자동 설치된다.
  - Claude 훅이 `--no-verify` · main 강제 push · `reset --hard` 를 막는다.
- 커밋 하나에 변경 하나. 형식은 `<type>: <설명>` — type 은 `feat` · `fix` · `contract` · `docs` · `chore` · `demo`.
- 작게 자주 push 한다. 30분 넘게 push 안 한 변경은 충돌 위험이다. 끝낼 때는 `/ship`.
- 커밋에 AI 를 `Co-Authored-By` 로 넣지 않는다 (`.claude/settings.json` 에서 꺼 뒀다).
- 남이 push 한 커밋을 되돌려야 하면 `git revert` 로 한다. 히스토리를 고쳐 쓰지 않는다.

## 5. 기록 — 말 대신 파일로 소통한다

| 파일 | 언제 | 형식 |
|---|---|---|
| `docs/handoff.md` | 작업 단위가 끝날 때, 계약·공용 파일을 바꿨을 때, 남에게 부탁할 때 | 최신이 맨 위. 5필드 블록 (`/handoff`) |
| `docs/decisions.md` | 방향·기술 선택이 생길 때 | 한 줄: 시각 · 결정 · 이유 · 기각한 안 |
| `docs/tasks.md` | 태스크를 잡을 때·끝낼 때 | 표의 한 줄만 고친다 (`/claim`, `/ship`) |

시각은 `date '+%Y-%m-%d %H:%M'` 로 확인하고 쓴다. 추측하지 않는다.

## 6. 에이전트 행동 규칙

- **그림은 `<Asset name="게임/파일명" fallback="이모지" />` 로만 부른다** (`client/src/ui/Asset.jsx`). 파일명 목록은 `client/src/assets/README.md`. 그림 파일을 직접 import 하지 않는다 — 디자이너가 파일을 넣으면 코드 수정 없이 바뀌게 하려는 것이다.
- **기획·디자인은 초안이다.** `docs/spec.md` 가 바뀌면 그쪽을 따른다. 화면은 구조와 동작을 먼저 만들고, 꾸밈은 토큰으로 디자이너에게 맡긴다.
- **데모 우선.** 데모 시나리오를 통과시키는 최소 코드만 쓴다. 추측성 추상화·설정 옵션·불가능한 경우의 에러 처리 금지.
- **외과수술식.** 태스크와 무관한 코드·포맷을 고치지 않는다. 남의 feature 파일은 손대지 않는다.
- **에러를 삼키지 않는다.** 빈 `catch` 금지. 서버는 예외를 던지면 `app/common/ApiErrors.kt` 가 `{ error }` 로 바꾼다 (`IllegalArgumentException` → 400, `ResponseStatusException` → 그 상태). 화면은 `api()` 가 던진 메시지를 보여준다.
- **비밀값은 `.env` 에만.** 코드·문서·커밋에 키를 쓰지 않는다. 새 키가 필요하면 `.env.example` 에 이름만 추가한다.
- **같은 에러를 3번 고쳐도 안 되면 멈춘다.** 원인을 handoff 에 적고 사람에게 묻는다 (`/build-fix` 규칙).
- 막히거나 범위가 커 보이면 구현 전에 `planner` 에이전트로 쪼갠다. 끝나면 `/review` 로 diff 를 본다.
- **대화 기록은 제출물이다.** 세션을 닫거나 `/clear` 하기 전에 `/export` 로 저장한다. 레포에는 커밋하지 않는다.
- 사용자에게는 한국어로 보고한다. 파일·명령·식별자는 영문 그대로.

## 7. 명령 모음 (`.claude/commands/`)

| 명령 | 하는 일 |
|---|---|
| `/kickoff <주제·심사기준>` | 주제 발표 직후 1회. spec · contract 초안 · tasks 를 만든다 |
| `/claim <id>` | 표에 있는 태스크를 잡고 바로 push 해 선점을 알린다 |
| `/task <설명>` | 표에 없는 새 일을 맨 아래에 추가하고 바로 잡는다 |
| `/ship` | verify → 커밋 → rebase → push → tasks 완료 표시 |
| `/handoff` | `docs/handoff.md` 맨 위에 5필드 블록 추가 |
| `/replan <변경>` | 기획·화면 변경을 spec → 결정 → 태스크 → 계약 순서로 반영하고 알린다 |
| `/review` | `code-reviewer` 에이전트로 push 전 diff 점검 (데모를 깨는 것만) |
| `/build-fix` | 빌드·테스트 에러를 하나씩 최소 수정 |
| `/demo-check` | 데모 시나리오를 처음부터 끝까지 실제로 돌려 본다 |

## 8. 실행

```bash
npm install          # 의존성 + git pre-push 훅 설치 (JDK 21 필요)
npm run dev          # Spring 서버 8081 + 화면 5173 (폰: http://<내 IP>:5173)
npm run verify       # 화면 빌드 + 스크립트 테스트 + 서버 테스트 (push 전 자동 실행)
# 서버만: cd server && ./gradlew bootRun   (IntelliJ 는 server/ 폴더를 열면 된다)
npm run build && npm start   # 배포 모드: 8081 하나로 화면까지
npm run tunnel       # 외부 공개 주소 (brew install cloudflared 필요)
```
