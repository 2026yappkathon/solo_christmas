# 핸드오프

> 최신 블록이 맨 위. 결정의 이유는 `docs/decisions.md`, 할 일은 `docs/tasks.md`.
> 5필드 외 다른 항목을 넣지 않는다. 남에게 부탁할 일은 **Next** 에 이름을 붙여 쓴다.

<!-- 새 블록은 이 줄 바로 아래에 넣는다 -->

## 2026-12-19 15:37 동현 — T50 G5 를 커플 번개 배달지 찾기로
- **Branch/Worktree**: `main`
- **Changed**: `features/santa-map` — 문제를 시군구 이름 대신 커플 명소 이름으로(`spots.js` 52곳, 시·도는 힌트), 맞히면 지도 번쩍임·번개 줄기·효과음·진동(`Strike.jsx` · `thunder.js`)과 "커플 N쌍이 놀라서 뿔뿔이 흩어졌어요"(N = 1~30, 점수와 무관), 끝 화면을 지도 아래로. 게임 설명·화면 제목을 새 이름으로. `docs/contract.md` · `docs/spec.md` G5 이름. e2e `games` · `challenge` 는 정답을 `.sm-question` 의 `data-answer` 에서 읽게 바꿈(굵은 글씨가 명소 이름이 돼서)
- **Verified**: `npm run verify` 통과(단위 71). 빌드된 화면(8081)으로 e2e games · challenge · howto · responsive 20개 통과. 폰 폭 브라우저로 한 판 확인. 효과음은 귀로 확인 못 함
- **Next**: 민석 — ① `server/.../game/Catalog.kt` 20번째 줄 제목 `"산타 배달지 찾기"` → `"커플 번개 배달지 찾기"` (게임판 카드·랭킹 탭·결과 제목이 여기서 나온다. id `santa-map` 은 그대로) ② 같이 `e2e/rankings.spec.js` 13·14줄, `e2e/friends.spec.js` 45줄의 탭 이름. 서버 테스트는 제목을 보지 않는다
- **Blocker/Note**: 서버 제목을 바꾸기 전까지 게임판·랭킹에는 옛 이름, 게임 안에는 새 이름이 보인다. 명소의 시군구는 지도에 있는 이름인지만 테스트하고 실제 위치는 따로 검증 안 함. 표현은 DESIGN.md 5.2 를 의식해 "번개를 맞았다"가 아니라 "놀라서 흩어졌다"로 둠

## 2026-12-19 15:29 [Claude→Claude] 산타 지도 도트 격자·옹진군 제외·시도 기록 접기 (#13 후속)
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → main)
- **Changed**: santa-map map-data.js(격자 변환·옹진군 제외)·index.jsx·css, test/santa-map.test.js, e2e/games.spec.js
- **Verified**: 단위 67 · e2e 74/74 · 폰 스크린숏(지도 89% 보임, 서울 확대 도트 확인), 변환 38ms
- **Next**: 사용자가 폰에서 써 보고 도트 칸 크기(CELL)·확정 단계 유지 여부 결정
- **Blocker/Note**: e2e 에서 path 가운데를 누르면 모양이 오목한 구는 이웃 구가 잡힌다 — 테스트는 dispatchEvent 나 볼록한 구를 쓴다

## 2026-12-19 14:42 [Claude→Claude] T43 산타 배달지 지도 조작 (#13 닫음)
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → main)
- **Changed**: santa-map index.jsx·zoom.js·map-data.js·game.js·css, test/santa-map.test.js, e2e/games.spec.js — 시도 바로 가기·핀치·손가락 고르고 확정
- **Verified**: 단위 66 · e2e 56/56 · CDP 터치 핀치 3배 · 폰 스크린숏(고를 때 지도 y 고정)
- **Next**: 사용자가 써 보고 뺄지 결정 — 빼면 `git revert adbf772`
- **Blocker/Note**: 확정은 pointerType touch·pen 만. dispatchEvent click(challenge.spec)은 바로 시도라 그대로 통과

## 2026-12-19 14:38 동현 — T42 DESIGN.md 적용: 트리 꾸미기 · 상점 · 트리 구경 · 랭킹
- **Branch/Worktree**: `main`
- **Changed**: `features/tree` · `shop` · `trees`(+`trees.css`) · `rankings`(+`rankings.css`) — 인라인 스타일·예전 토큰을 토큰 클래스로, `<button>` 을 `components/Button` 으로, 목록·표를 `card u-px-box` 로. 공용 `ui/ui.css`(클래스 추가: `screen-title` · `section-title` · `row-wrap` · `list-plain` · `field` · `button.is-selected` 등) · `ui/JoinLine.jsx`(입력창·버튼 모양) · `ui/TreeView.jsx`(선택 테두리 색 한 줄)
- **Verified**: `npm run verify` 통과(단위 63). e2e 를 로컬 서버(`E2E_URL=http://localhost:5173`)로 decorate · tree-finale · tree-name · rankings · trees · share · responsive 18개(desktop·phone) 통과. 폰 폭(375) 브라우저로 네 화면 확인
- **Next**: 민석 — 본인 화면이라 확인 부탁. 동작·문구·aria·testid 는 안 건드렸다. 고른 버튼은 `className="button button--secondary u-px-box is-selected"` 로 표시한다. 성주 — 커플 잡기 화면(예전 토큰 18곳)은 작업 중이라 제외했다
- **Blocker/Note**: 남은 예전 토큰 — `features/finale/index.jsx` 한 곳(`var(--accent)`), `style.css`(소현), 커플 잡기. 트리·상점은 DESIGN.md 에 명세가 없어 배치는 그대로 두고 색·버튼·테두리만 맞췄다

## 2026-12-19 14:30 [Claude→Claude] T36 화면 문구 AI 티 빼기 완료 (#12 닫음)
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → main)
- **Changed**: 트리·상점·트리 구경·랭킹·완성·결과 문구, tree-names 4개 교체, 좋아요 이모지 → '좋아요 N' 버튼, e2e 3개 링크·텍스트 갱신
- **Verified**: build · 단위 58 · e2e 44/44 (Docker 8091), 트리 구경 폰 스크린숏 확인
- **Next**: #2 표(다른 화면 문구 11곳)에 화면 주인 답이 오면 반영 여부 확인
- **Blocker/Note**: T25 증서 Canvas 재작업·M8 px-climb 은 소현 답 대기

## 2026-12-19 14:21 동현 — 커플템 부수기 에셋 파일명 snake_case 로 정정
- **Branch/Worktree**: `main`
- **Changed**: `client/src/features/couple-slice/game.js` · `client/src/assets/README.md` 커플템 부수기 칸 — 하이픈 이름 7개를 밑줄로
- **Verified**: `npm run verify` 통과(단위 58). 그림 파일이 아직 없어 화면은 이모지 그대로
- **Next**: 소현 — 커플템 부수기 그림은 이 이름으로: `item_ring` · `item_letter` · `item_chocolate` · `item_bouquet` · `item_photo` · `penalty_tree` · `penalty_santa` (`client/src/assets/couple-slice/`). 앞서 13:24 handoff·이슈 #2 에 적은 하이픈 이름(`item-ring` 등)은 쓰지 않는다
- **Blocker/Note**: DESIGN.md 13.4(D11) 에 맞춘 것. 입장 9칸 그림 이름(`entry/cup-ramen` 등)은 아직 하이픈이고 README 에 없다

## 2026-12-19 14:10 [Claude] T31 공유 — 트리·순위·칭호·게임 결과
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → origin main)
- **Changed**: ui/share.js·ShareButton·tree-image.js·tree-layout.js, 꾸미기·트리 구경·랭킹·완성·결과 화면, App.jsx 해시 ?쿼리 무시
- **Verified**: 단위 테스트 57 · Docker e2e 32/32 · 저장 PNG 720×960 눈으로 확인
- **Next**: 기록증 공유 화면(다른 세션 포크)이 들어오면 finale 칭호 공유 링크가 그쪽으로 바뀌었는지 확인
- **Blocker/Note**: finale 135줄 shareUrl('board') 는 그 포크가 바꾸기로 함 — 손대지 않는다

## 2026-12-19 14:07 동현 — T28 DESIGN.md 적용: 입장 인증 · 게임판 · 결과 · 커플템 부수기
- **Branch/Worktree**: `main`
- **Changed**: `features/board`(입장 위젯 9.7 문구·모양, 9칸 문제, 게임판 카드) · `features/result` · `features/couple-slice`(공통 Hud + 시간 막대, 효과를 steps·opacity 0/1 로) · 공용 `client/src/ui/ui.css`(토큰으로 교체, `.btn`·`.badge` 삭제 → components/Button·Badge 사용)
- **Verified**: `npm run verify` 통과(단위 51). 브라우저 폰 폭(375)에서 입장 인증 → 닉네임 → 게임판 → 커플템 부수기 한 판 → 결과까지 확인. 실제 폰·e2e 는 안 돌림
- **Next**: 민석 — 결과 화면(`features/result`) 공유 버튼 붙여도 된다(T31). `Catalog.kt` couple-slice maxScore 40 → 100 은 아직 대기 중. 소현 — 입장 9칸 그림(`entry/<id>`)·게임판 타일 아이콘이 오면 이모지 자리표시를 바꾼다
- **Blocker/Note**: DESIGN.md 와 다른 곳(D3) — ① 입장은 문서의 "체크 → 측정 → 통과" 대신 spec 의 9칸 문제 3개를 유지 ② 게임판은 96×104 타일 그리드가 아니라 카드 목록(아이콘 없음) ③ 결과는 ResultCard 가 아니라 점수·순위·포인트·순위표 ④ 커플템 부수기 HUD 는 일시정지·SOLO 없음, HUD 아래 시간 막대와 "−1초" 표시·자르기 효과는 11.2 목록 밖(게임 안 효과). `ui.css` 의 `.btn`·`.badge` 는 없어졌다

## 2026-12-19 14:03 [Claude] T26 디자인 공통 바탕 + T27 G3·G4·G5 디자인 적용
- **Branch/Worktree**: ~/playground/hackathon-starter-merge (merge-tune → origin main)
- **Changed**: 갈무리11·tokens.css·base.css·components(Button·Badge·BottomSheet·Hud) / 하는 법 → 바텀시트 / 세 게임 HUD·팔레트·도트 사람(솔로 찾기)·판정 색(단어)·거리 5단계 색(산타)
- **Verified**: 서버 테스트 · 단위 51 · Docker e2e 26/26 · 390px 스크린샷 확인
- **Next**: 소현 — 상단 nav 가로 넘침·`.error` 빨간 16px(style.css), 아이콘 SVG(8.5) 오면 glyph → icon 교체, Asset 이모지 자리표시(5.4 위반) 정리
- **Blocker/Note**: D3 어긴 곳 — 산타 지도는 벡터 1px 선(2배 도트 아님), 솔로 찾기 배경 SVG 는 무대 폭에 맞춰 늘어남, 단어 자모 키 폭 ~28px·간격 12px(10키가 320px 에 안 들어감), 게임 화면 100dvh 미적용(nav 때문)
## 2026-12-19 14:02 [Claude] T30 꾸미기 도트 자리표시 · DESIGN.md 충돌 문의
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → origin main)
- **Changed**: client/src/assets/tree/*.svg 12개(DESIGN 팔레트·아웃라인), TreeView 장식 크기 16도트 정수 배율·카드 폭 비율
- **Verified**: Docker e2e 26/26 · 폰 스크린샷으로 구경·꾸미기 확인
- **Next**: #2 에서 소현 답 받기 — ① T25 증서를 Canvas 솔로 인증서로 다시(칭호 자리) ② 순위 안착 M8 px-climb
- **Blocker/Note**: T25(그라데이션 메달·명조·반짝임·DOM 증서)는 DESIGN.md v1.0 [NEVER] 위반 상태로 남아 있다

## 2026-12-19 13:53 동현 — 계약: couple-slice maxScore 40 → 100
- **Branch/Worktree**: `main`
- **Changed**: `docs/contract.md` 게임 id 표의 `couple-slice` maxScore 를 100 으로 (계약만, 서버 코드는 안 건드림)
- **Verified**: `npm run verify` 통과(push 훅). 서버는 아직 40 이라 지금은 40 을 넘는 점수가 40 으로 잘려 저장된다
- **Next**: 민석 — `server/src/main/kotlin/app/features/game/Catalog.kt` 17번째 줄 `GameInfo("couple-slice", "커플템 부수기", 40, …)` 의 40 을 100 으로. 데모 참가자의 couple-slice 점수도 필요하면 함께
- **Blocker/Note**: 커플템 부수기는 1분에 커플템 100개라 만점이 100. 다른 게임(G3·G4·G5)도 100 기준이라 맞춘다

## 2026-12-19 13:52 [Claude] T25 칭호 앰블럼·증서
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → origin main)
- **Changed**: client/src/ui/Emblem.jsx·emblem.css 새로, features/finale 을 증서 한 장으로
- **Verified**: 스크립트 테스트 43 · Docker e2e 26/26 · 폰·PC 스크린샷 확인
- **Next**: 디자인 확정 뒤 emblem.css 맨 위 변수만 교체 · 증서 이미지 저장 버튼
- **Blocker/Note**: 명조 글꼴은 기기에 있을 때만 — 리눅스 headless 에선 고딕으로 보인다

## 2026-12-19 13:49 [Claude] G3·G4·G5 무제한 도전 + 시간·시도 종합 점수 (계약 변경)
- **Branch/Worktree**: ~/playground/hackathon-starter-merge (merge-tune → origin main 57ba342)
- **Changed**: solo-find·xmas-word·santa-map maxScore 60/6/10 → 100, 포기 0 · 맞히면 max(10, 100 − k×시도/오답 − ⌊초÷3⌋) / 시군구 지도 540KB → 94KB / e2e-docker.sh 실패 시 종료 코드 유지
- **Verified**: 서버 테스트 · 단위 51 · Docker e2e 26/26
- **Next**: 화면 붙이는 사람은 docs/contract.md 점수 표의 새 만점(100)을 기준으로
- **Blocker/Note**: —

## 2026-12-19 13:42 [Claude] T23 트리 이름 + 트리 마감 검사
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → origin main)
- **Changed**: 트리 이름 PUT /name·🎲 랜덤(client/src/ui/tree-names.js)·구경·기록증 표시 / GameStore 트리 변경 6곳 마감 검사 + 꾸미기 화면 잠금
- **Verified**: 서버 테스트(TreeClosingTest 포함) · 스크립트 테스트 · Docker e2e 24/24
- **Next**: 디자인 기조가 나오면 꾸미기·상점·트리 구경 화면에 입히기
- **Blocker/Note**: GameStore.now 는 테스트가 시각을 바꾸려고 연 internal 값 — 운영 코드에서 바꾸지 않는다

## 2026-12-19 13:24 동현 — T4 G2 커플템 부수기 완료
- **Branch/Worktree**: `main`
- **Changed**: `client/src/features/couple-slice/`(게임 `#/couple-slice`) · `test/couple-slice.test.js` · `docs/spec.md` G2 줄 · `client/src/assets/README.md` 커플템 부수기 파일명
- **Verified**: `npm run verify` 통과(스크립트 테스트 41개). 브라우저 폰 폭에서 자르기·감점·점수 전송 → 결과 화면까지 확인(시간 규칙을 바꾸기 전 버전). 실제 폰 스와이프는 미확인
- **Next**: 소현 — 커플템 그림 파일명이 바뀌었다: `item-ring` · `item-letter` · `item-chocolate` · `item-bouquet` · `item-photo` (이전 `item-cup` · `item-tshirt` · `item-keyring` 은 안 쓴다). 민석 — 한 판이 1분·커플템 100개라 만점이 100점이다. `Catalog.kt` 의 couple-slice maxScore(40)와 데모 점수를 맞출지 정해 달라
- **Blocker/Note**: 규칙 — 1분, 물체 120개(커플템 100 · 감점 20, 순서 무작위), 뒤로 갈수록 빨리 나옴, 트리·산타를 자르면 −1점 · −1초. 숫자는 `game.js` 위쪽. 게임 설명은 공용 `HowToPlay` 가 아니라 자체 시작 화면을 쓴다

## 2026-12-19 13:16 [Claude] T17 트리 꾸미기 개편 완료 (#7)
- **Branch/Worktree**: ~/playground/hackathon-starter-mvp (feature/mvp → origin main)
- **Changed**: 서버(Catalog kind·GameStore slots/equip·PUT /slots) · 화면(상점 4칸·꾸미기 고정 자리+자유 장식·TreeView) · e2e decorate.spec.js
- **Verified**: 서버 테스트 전부 통과 · Docker e2e 9/9 (rebase 전)
- **Next**: 메인 세션 TREE_CLOSES_AT 들어오면 GameStore 트리 함수 5개에 종료 뒤 400 검사
- **Blocker/Note**: 그림은 소현 몫 — 파일 이름은 client/src/assets/README.md 트리 칸

## 2026-12-19 12:55 민석 — T13 랭킹 · T14 상점·보관함 · T15 트리 구경·좋아요 (디자인 전 기능만)

- **Branch/Worktree**: `main` (작업은 `~/playground/hackathon-starter-mvp` worktree)
- **Changed**: `#/rankings` · `#/shop` + 트리 떼기 · `#/trees` + 트리 인기상 · 데모 참가자 3명 트리 · API 는 `docs/contract.md` 트리 절
- **Verified**: 서버 테스트 26개, `E2E_PORT=8091 npm run e2e:docker` 7개 통과
- **Next**: 디자인 기조가 나오면 화면 입히기 · 기록증 이미지 저장은 디자인 뒤
- **Blocker/Note**: 데모 트리 때문에 "트리 장인상"은 장식 5개 이상부터 받는다(루돌프 4개)

## 2026-12-19 12:38 동현 — T2 공통 껍데기: 입장 인증 · 게임판 · 결과 화면

- **Branch/Worktree**: `main`
- **Changed**: `features/board/`(첫 화면: 9칸 입장 인증 → 닉네임 → 게임판) · `features/result/` · 공용 `ui/player.js`(`submitScore`) · `ui/ui.css`(`.card` `.btn` `.badge`) · `docs/spec.md` 입장 장면
- **Verified**: `npm run verify` 통과(스크립트 테스트 20개). 브라우저 폰 폭에서 인증 → 입장 → 점수 전송 → 결과 확인. 실제 폰은 미확인
- **Next**: 게임 담당 — 한 판이 끝나면 `submitScore(gameId, score)` (`ui/player.js`) 를 부르면 `#/result` 로 간다 (선택). 소현 — 인증 칸 그림은 `assets/entry/<id>.png` (id 는 `features/board/SoloCheck.jsx`)
- **Blocker/Note**: 첫 화면이 `#/board` 로 바뀌었다 (스타터 "홈"은 그대로 남아 있다). 인증 판정은 저장하지 않는다

## 2026-12-19 12:34 민석 — T8 트리 꾸미기 · T9 완성 화면 (디자인 전 기능만)

- **Branch/Worktree**: `main` (작업은 `~/playground/hackathon-starter-mvp` worktree, `feature/mvp`)
- **Changed**: `features/tree/` · `features/finale/` · 공용 `ui/JoinLine.jsx` · `ui/TreeView.jsx` · `e2e/tree-finale.spec.js` · e2e 컨테이너 이름 포트별
- **Verified**: `E2E_PORT=8091 npm run e2e:docker` 4개 통과, 스크립트 테스트 20개, `vite build`
- **Next**: 소현 — `assets/tree/tree.png` · 장식 5종을 넣으면 트리·기록증에 바로 반영. 기록증 이미지 저장은 시간 남으면
- **Blocker/Note**: 장식 떼기·옮기기 API 없음 (잘못 달면 그대로 남는다)

## 2026-12-19 12:26 민석 — 칭호 API + AI 칭호, G4 단어 맞추기 · G5 산타 배달지

- **Branch/Worktree**: `main`
- **Changed**: `features/awards/`(규칙 칭호 + Haiku 5.5 `aiTitle`) · `features/xmas-word/` · `features/santa-map/` · `client/src/player.js`(404 면 재입장)
- **Verified**: 서버 테스트 20개, 스크립트 테스트 18개, `vite build` 통과. 브라우저 한 판·폰 폭·실제 Claude 호출은 미확인
- **Next**: 민석 — `ANTHROPIC_API_KEY` 를 `.env` 와 Render Environment 에 넣고 `GET /api/awards/<id>` 의 `aiTitle` 확인
- **Blocker/Note**: T2 공통 껍데기·T9 완성 화면 담당 없음

## 2026-12-19 12:02 민석 — 기획·화면 초안 표시, 디자인 토큰 규칙, 정각 배포

- **Branch/Worktree**: `main`
- **Changed**: `docs/spec.md` 초안 표시 · `/replan` 추가 · `style.css`·`assets/` 디자이너 소유 · Render 배포를 매시 정각 1회로
- **Verified**: 진행 요약 반복 재시작(다음 12:30), 스크립트 테스트 3/3
- **Next**: @전원: 색·글꼴은 `var(--토큰)` 만 · 기획 바뀌면 `/replan` · 세션 닫기 전 `/export`
- **Blocker/Note**: 마지막 정각 배포 16:00. 급한 배포는 민석에게 요청

## 2026-12-19 11:54 민석 — 초기 세팅 완료 · 배포 주소 https://solo-christmas.onrender.com

- **Branch/Worktree**: `main` · Render 가 main push 마다 자동 재배포 (빌드 5분 안팎)
- **Changed**: Kotlin Spring Boot 서버 · Vite React 화면 · Dockerfile · render.yaml · 제출 도구(`report:pdf`, `history:zip`) · 정시 요약(이슈 #1)
- **Verified**: 배포 주소 `/api/health` 200 · 화면 · JSON 404. CI 통과
- **Next**: 아이디어 확정 → `/kickoff` → 각자 `/claim T번호`
- **Blocker/Note**: 무료 플랜은 15분 무요청 시 잠들어 첫 접속 30~60초. 제출·발표 직전에 한 번 열어 깨운다

## YYYY-MM-DD HH:MM <이름> — <한 줄 제목>

- **Branch/Worktree**: `main` · <누구의 어느 경로>
- **Changed**: <파일 N개, 한 줄 요약>
- **Verified**: <마지막 통과 검증, 안 했으면 "미실행">
- **Next**: <다음에 할 일, 명령 한 줄 수준. 부탁이면 "@이름: ...">
- **Blocker/Note**: <있으면, 없으면 "—">
