# API 계약

> 서버·화면 사이의 **유일한 약속**. 바꾸려면 이 문서부터 고치고 `contract:` 커밋 + handoff 로 알린다.
> 서버는 구현 전에 아래 응답 예시를 그대로 돌려주는 목부터 올린다.

## 공통

- 모든 API 는 `/api/<기능>` 아래. 기능 하나 = `server/src/main/kotlin/app/features/<기능>/` 폴더 하나 (`@RequestMapping("/api/<기능>")`).
- 성공은 2xx + JSON. 실패는 4xx·5xx + `{ "error": "사람이 읽는 메시지" }`.
- 요청 모양이 틀리면(본문 없음·깨진 JSON·숫자 자리에 글자·필수 파라미터 없음) 400 "요청 형식이 올바르지 않습니다", 없는 요청 방식은 405. 500 은 고정 문구만 내보낸다(내부 메시지 노출 없음).
- 닉네임·트리 이름에 제어·방향 문자(`\p{C}`, 예: U+202E)가 있으면 400. 참가자가 5000명이면 입장은 503 "지금은 입장이 몰려 있어요".
- 시각은 ISO 8601 문자열. id 는 문자열.
- **쓰기 토큰 (T45)**: `playerId` 는 트리 구경·공유 링크·스냅숏에 공개되므로 신원이 아니다. 입장·이어 하기 응답의 `token` 을 화면이 localStorage `playerToken` 에 저장하고, 모든 요청에 헤더 `X-Player-Token: <token>` 으로 붙인다.
  - 서버가 검사하는 쓰기: `POST /api/scores`, `PUT /api/players/{id}/nickname`·`/pin`, `/api/tree/{id}/…` 의 모든 쓰기(사기·달기·옮기기·떼기·자리·이름), 좋아요 `POST`·`DELETE`(요청의 `playerId` 가 행위자).
  - 토큰이 없거나 틀리면 **401** `{ "error": "다시 입장해 주세요" }`. 화면은 401 에 `playerId` 를 지우지 않는다(지우면 기록을 잃는다). 404(없는 플레이어)만 지운다.
  - 서버는 토큰의 SHA-256 만 둔다. 32바이트 무작위라 해시는 스냅숏에 들어가도 안전하다. 토큰이 생기기 전 참가자(이전 스냅숏에서 복원된 사람·데모)는 토큰 없이 허용한다.

## GET /api/health

| 항목 | 값 |
|---|---|
| 담당 | (예시) |
| 상태 | 구현됨 |

응답 200

```json
{ "ok": true, "time": "2026-12-19T10:00:00.000Z" }
```

## 게임 id · 포인트 규칙 (서버·화면 공통)

| gameId | 게임 | maxScore (환산 기준) |
|---|---|---|
| `couple-catch` | 커플 잡기 | 40 |
| `couple-slice` | 커플템 부수기 | 100 (자른 커플템 수 − 감점. 한 판에 커플템 100개가 준비된다) |
| `solo-find` | 솔로 찾기 | 100 (다 찾으면 max(10, 100 − 5×오답 − 걸린 초÷3 내림), 포기 0. 힌트는 걸린 시간 +10초) |
| `xmas-word` | 크리스마스 단어 맞추기 | 100 (맞히면 max(10, 100 − 8×(시도 수 − 1) − ⌊걸린 초 ÷ 3⌋), 포기하면 0. 시도 횟수 제한 없음) |
| `santa-map` | 커플 번개 배달지 찾기 | 100 (맞히면 max(10, 100 − 5×(시도 수 − 1) − ⌊걸린 초 ÷ 3⌋), 포기 0) |

게임별 포인트 = **참여 50** (한 판이라도 하면) + **점수 환산** `round(100 × min(best, maxScore) / maxScore)` + **등수 보너스** (1위 50 · 2위 30 · 3위 20 · 4~10위 10).
- 포인트는 쌓는 값이 아니라 **게임별 최고 점수로 매번 계산**한다. 같은 게임을 여러 번 해도 참여 포인트는 한 번만 붙는다.
- `available` = 전체 포인트 − 트리에 쓴 포인트 (0 미만이면 0). 등수가 밀려 포인트가 줄어도 이미 단 장식은 그대로 둔다.
- 5개 게임을 한 번씩만 해도 참여 포인트만 250 → 기본 트리를 완성할 수 있다.

## POST /api/players — 입장

| 항목 | 값 |
|---|---|
| 담당 | 서버 공통 (T1) |
| 상태 | 목 |

요청 `{ "nickname": "솔로산타" }` (1~12자) → 응답 200

```json
{ "playerId": "p_8f3a", "nickname": "솔로산타", "tag": "4821", "token": "<64자리 16진수>" }
```

화면은 `playerId` 를 localStorage `playerId` 에, `token` 을 `playerToken` 에 저장하고 이후 요청에 쓴다 (공통의 쓰기 토큰). 에러: 400 닉네임 비었거나 12자 초과 · 금칙어(욕설·운영자 사칭, 띄어쓰기·숫자·기호를 지우고 대조).

닉네임은 겹쳐도 된다. `tag` 는 같은 닉네임끼리 겹치지 않는 4자리 번호이고, 화면은 닉네임 뒤에 `#4821` 처럼 붙인다. 닉네임이 나오는 응답(내 상태·순위·트리 구경·기록증)에는 모두 `tag` 가 함께 온다.

## GET /api/players/{playerId} — 내 상태

```json
{
  "playerId": "p_8f3a",
  "nickname": "솔로산타",
  "tag": "4821",
  "hasPin": false,
  "points": { "total": 310, "spent": 120, "available": 190 },
  "games": [
    { "gameId": "couple-catch", "best": 28, "rank": 4, "points": 130 }
  ]
}
```

하지 않은 게임은 `games` 에 없다. 에러: 404 없는 플레이어.

## PUT /api/players/{playerId}/nickname — 닉네임 바꾸기 (T32)

| 상태 | 구현됨 |

요청 `{ "nickname": "새이름" }` → 200 `{ "playerId", "nickname", "tag" }`. 닉네임이 바뀌면 `tag` 도 새 닉네임 안에서 다시 받는다(같은 닉네임이면 그대로). 에러: 400 1~12자 아님 · 금칙어, 404 없는 플레이어.

## PUT /api/players/{playerId}/pin — 이어 하기 비밀번호 (T32)

| 상태 | 구현됨 |

요청 `{ "pin": "2412" }` (숫자 4자리) → 200 `{ "hasPin": true }`. 서버는 사람마다 다른 솔트를 붙인 SHA-256 만 메모리에 둔다. 평문은 어디에도 남지 않고 응답에도 나오지 않는다. `/api/snapshot` 에도 넣지 않으므로 서버가 다시 뜨면 비밀번호는 사라진다(닉네임·`tag` 는 스냅숏으로 남는다). 에러: 400 숫자 4자리 아님, 404 없는 플레이어.

## POST /api/players/resume — 다른 기기에서 이어 하기 (T32)

| 상태 | 구현됨 |

요청 `{ "nickname": "솔로산타", "tag": "4821", "pin": "2412" }` (`tag` 앞의 `#` 은 있어도 된다) → 200 `{ "playerId", "nickname", "tag", "token" }`. 화면은 받은 `playerId`·`token` 을 localStorage 에 저장한다. 새 토큰이 나가면 예전 기기의 토큰은 401 이 된다.

에러: 401 닉네임#번호가 없거나 비밀번호가 틀림(같은 말로 거절) · 비밀번호를 정하지 않은 사람 · 데모 참가자, 429 한 사람에게 5번 틀려 10분 잠김(맞는 번호도 거절).

## GET /api/schedule — 게임판

```json
{
  "demoMode": true,
  "games": [
    { "gameId": "couple-catch", "title": "커플 잡기", "opensAt": "2026-12-24T17:00:00+09:00", "open": true, "maxScore": 40 }
  ],
  "tree": { "opensAt": "2026-12-24T22:00:00+09:00", "open": true, "closesAt": "2026-12-25T00:00:00+09:00", "closed": false }
}
```

게임 5개가 위 표 순서로 17·18·19·20·21시에 열린다. `demoMode` 면 `open` 이 전부 `true`.

## POST /api/scores — 한 판 끝

요청 `{ "playerId": "p_8f3a", "gameId": "couple-catch", "score": 28 }` → 응답 200

```json
{ "best": 28, "isNewBest": true, "rank": 4, "gamePoints": 130, "points": { "total": 310, "spent": 120, "available": 190 } }
```

에러: 400 없는 gameId · 음수 점수 · 열리지 않은 게임, 404 없는 플레이어. 최대 점수(`maxScore`)를 넘는 값은 에러 없이 최대 점수로 잘라 저장한다.

## GET /api/rankings/{gameId} — 게임별 순위 (상위 10 + 나)

`?playerId=p_8f3a` 를 주면 `me` 가 붙는다.

```json
{
  "gameId": "couple-catch",
  "top": [ { "rank": 1, "nickname": "루돌프", "tag": "0917", "best": 39 } ],
  "me": { "rank": 14, "nickname": "솔로산타", "tag": "4821", "best": 12 },
  "above": { "rank": 13, "nickname": "호빵", "tag": "0003", "best": 15 }
}
```

`above` (T41): 내 바로 위 한 사람. 상위 10 밖이어도 온다. 내가 1위거나 `playerId` 가 없거나 기록이 없으면 `null`. 같은 점수면 먼저 낸 사람이 앞서므로 넘으려면 `above.best − me.best + 1` 점이 필요하다.

데모 참가자(데모 모드에서 서버가 심은 8명)는 한 게임에 실제 참가자 기록이 10명 이상 쌓이면 그 게임 순위에서 빠진다. 등수와 순위 포인트도 빠진 순위로 다시 계산된다.

`scope` (T48): `?playerId=…&scope=friends` 면 나와 친구만 남기고 등수를 그 안에서 1부터 다시 매긴다. 이때 `top` 은 10명으로 자르지 않는다(친구는 50명까지). 응답에 `"scope": "friends"` 가 붙고, 없으면 `"all"`. `scope=friends` 인데 `playerId` 가 없으면 400. 포인트는 전체 등수 기준 그대로다.

## 친구 (T48)

친구는 서로 맺어진다(수락 단계 없음). 한 사람당 50명까지. 데모 참가자와 나 자신은 친구로 맺을 수 없다.

| 요청 | 응답 · 에러 |
|---|---|
| `GET /api/friends/{playerId}` | 200 친구 목록 · 404 없는 플레이어 |
| `POST /api/friends` `{ "playerId", "nickname", "tag" }` | 200 내 친구 목록. 401 `X-Player-Token` 이 `playerId` 의 것이 아님(T45, 아래 둘도 같다). `tag` 앞의 `#` 은 붙여도 된다 · 400 빈 값·나 자신·인원 초과 · 404 그 닉네임#번호 없음(데모 포함) |
| `POST /api/friends/invite` `{ "playerId", "inviterId" }` | 200 내 친구 목록 · 400 데모·나 자신·인원 초과 · 404 없는 플레이어 |
| `DELETE /api/friends/{playerId}/{friendId}` | 200 내 친구 목록 (양쪽에서 끊긴다) |

```json
{ "friends": [ { "playerId": "p_2", "nickname": "호빵", "tag": "0003", "treeName": "호빵의 트리", "decorations": 3, "totalPoints": 42,
    "games": [ { "gameId": "santa-map", "title": "커플 번개 배달지 찾기", "best": 80, "rank": 4 } ] } ] }
```

목록은 `totalPoints` 큰 순. `games` 는 기록이 있는 게임만. 초대 링크는 화면 주소 `#/board?invite=<보낸 사람 playerId>` — 게임판이 열리면 입장 뒤(이미 입장했으면 바로) 이 요청을 보낸다.

## GET /api/operation — 크리스마스 탈환 작전 (T51)

```json
{ "couples": 1557, "stages": [ { "goal": 3000, "title": "커플석에 눈폭탄", "reached": false }, { "goal": 10000, "title": "광장 트리 조명 소등", "reached": false }, { "goal": 30000, "title": "크리스마스 탈환", "reached": false } ] }
```

`couples` = 모든 참가자가 낸 한 판 점수(최대 점수에서 자른 값)의 합. 최고 점수가 아니라 판마다 더한다. 데모 씨앗 점수도 들어간다. 재시작 사본(T33)에 함께 저장된다.

## GET /api/tree/shop — 장식 목록

```json
{ "items": [ { "itemId": "fir", "name": "기본 전나무", "price": 0, "kind": "tree" }, { "itemId": "star", "name": "별", "price": 100, "kind": "topper" }, { "itemId": "gift", "name": "선물 더미", "price": 60, "kind": "base" }, { "itemId": "ball", "name": "오너먼트", "price": 20, "kind": "ornament" } ] }
```

`kind` (T17): `tree` 나무 · `topper` 꼭대기 · `base` 아래 — 고정 자리, 한 번 사면 계속 갖고 갈아 끼운다. `ornament` — 자유 장식, 산 개수만큼 원하는 곳에 단다. 전체 목록은 `server/.../game/Catalog.kt` `SHOP_ITEMS`.

## GET /api/tree/{playerId} — 내 트리

```json
{ "name": "솔로산타의 트리", "slots": { "tree": "fir", "topper": "star", "base": null }, "ornaments": [ { "itemId": "ball", "x": 0.5, "y": 0.4 } ], "inventory": { "ball": 2 }, "owned": [ "fir", "star" ], "points": { "total": 310, "spent": 160, "available": 150 } }
```

`name` 은 트리 이름(안 지었으면 `"<닉네임>의 트리"`). `slots` 는 고정 자리에 끼운 것(나무는 늘 있다, 처음엔 `fir`). `owned` 는 가진 나무·꼭대기·아래 품목. `x`·`y` 는 자유 장식의 트리 그림 안 비율 좌표(0~1). `inventory` 는 사 놓고 아직 안 단 자유 장식 개수(0개는 빠짐). `spent` 는 산 장식 값의 합이다 — 떼어도 돌려받지 않는다.

## POST /api/tree/{playerId}/purchases — 상점에서 사기 (T14)

요청 `{ "itemId": "ball" }` → 응답 200 은 `GET /api/tree/{playerId}` 와 같은 모양 (`inventory` 에 담긴다).
에러: 400 포인트 부족 · 없는 itemId · 트리 시간이 아님.

트리를 바꾸는 요청(사기 · 달기 · 옮기기 · 떼기 · 끼우기 · 이름)은 `TREE_CLOSES_AT`(12/25 00:00) 이후 400 `트리 꾸미기가 끝났습니다`. 데모 모드는 막지 않는다.

## PUT /api/tree/{playerId}/name — 트리 이름 짓기 (T23)

요청 `{ "name": "혼자서도 반짝이는 트리" }` (앞뒤 공백 지움, 16자까지, 비우면 기본 이름) → 응답 200 은 `GET /api/tree/{playerId}` 와 같은 모양. 트리가 열리기 전에도 지을 수 있다.
에러: 400 16자 초과 · 트리 꾸미기가 끝남.

## PUT /api/tree/{playerId}/slots/{tree|topper|base} — 고정 자리 끼우기 (T17)

요청 `{ "itemId": "star" }` (비우기는 `{ "itemId": null }`, 나무는 못 비움) → 응답 200 은 `GET /api/tree/{playerId}` 와 같은 모양.
에러: 400 없는 자리 · 종류가 안 맞음 · 안 산 품목 · 나무 비우기.

## PATCH /api/tree/{playerId}/ornaments/{index} — 장식 옮기기 (T16)

요청 `{ "x": 0.25, "y": 0.75 }` → 응답 200 은 `GET /api/tree/{playerId}` 와 같은 모양. 위치만 바뀌고 포인트는 그대로. 에러: 400 없는 번호 · 0~1 밖 좌표.

## DELETE /api/tree/{playerId}/ornaments/{index} — 장식 떼기 (T14)

`index` 는 `ornaments` 배열의 순번(0부터). 뗀 장식은 `inventory` 로 돌아간다. 응답 200 은 `GET /api/tree/{playerId}` 와 같은 모양. 에러: 400 없는 번호.

## POST /api/tree/{playerId}/ornaments — 장식 달기

요청 `{ "itemId": "ball", "x": 0.42, "y": 0.55 }` → 응답 200 은 `GET /api/tree/{playerId}` 와 같은 모양. 보관함에 그 장식이 있으면 그것을 달고, 없으면 그 자리에서 사서 단다. 자유 장식(`kind: ornament`)만 — 나무·꼭대기·아래는 400.
에러: 400 포인트 부족 · 없는 itemId · 트리 시간이 아님(데모 모드면 항상 가능).

## GET /api/trees — 트리 구경 (T15)

`?playerId=p_8f3a` 를 주면 `likedByMe` 가 내 기준으로 채워진다. 장식이 1개 이상인 트리만(자유 장식 + 꼭대기 + 아래를 센다 — 완성 기준과 같다), 좋아요 많은 순, 최대 50개.

```json
{ "trees": [ { "playerId": "p_1a2b", "nickname": "루돌프", "tag": "0917", "name": "루돌프의 트리", "slots": { "tree": "golden", "topper": "star", "base": "gift" }, "ornaments": [ { "itemId": "ball", "x": 0.6, "y": 0.55 } ], "likes": 3, "likedByMe": false } ] }
```

## POST /api/trees/{ownerId}/likes · DELETE /api/trees/{ownerId}/likes?playerId= — 좋아요 · 취소 (T15)

POST 요청 `{ "playerId": "p_8f3a" }` → `{ "likes": 4, "likedByMe": true }`. 여러 번 눌러도 1개. DELETE → `{ "likes": 3, "likedByMe": false }`.
에러: 400 내 트리, 404 없는 플레이어.

## GET /api/awards/{playerId} — 칭호 · 기록증

입장 없이 누구나 부를 수 있다 — 공유된 기록증 화면(`#/certificate?player=`)이 남의 기록증을 이것으로 그린다. `aiTitle` 은 같은 기록이면 서버가 저장해 둔 것을 돌려주므로 공유 화면을 여러 명이 열어도 Claude 를 다시 부르지 않는다.

| 항목 | 값 |
|---|---|
| 담당 | 서버 (T12) |
| 상태 | 구현됨 |

```json
{
  "titles": [ { "id": "all-clear", "name": "완주상", "reason": "5개 게임을 모두 했다" } ],
  "record": {
    "nickname": "솔로산타",
    "tag": "4821",
    "gamesPlayed": 5,
    "plays": 12,
    "totalPoints": 410,
    "bestRank": { "gameId": "couple-catch", "rank": 3 },
    "ornaments": 7,
    "couplesSent": 286
  },
  "aiTitle": { "name": "굴뚝 정복자", "line": "다섯 굴뚝을 모두 넘은 당신, 올해의 산타입니다." }
}
```

`record.ornaments` 는 완성 기준과 같은 셈(자유 장식 + 꼭대기 + 아래)이다. `aiTitle` 은 Claude(Haiku 5.5)가 기록을 보고 쓴 그 사람만의 칭호 + 한마디다. 한 사람당 최대 3번 새로 쓰고, 그 뒤나 실패·5초 초과 때는 그 사람이 마지막으로 받은 칭호를 준다. 받은 적이 없으면 `null` — 화면은 `null` 이면 그 칸을 숨기고 `titles` 만 보여준다. 첫 호출은 1~3초 걸릴 수 있다(같은 기록이면 두 번째부터 바로).

`titles` 는 최소 1개 (없으면 `survivor` "솔로 크리스마스 생존자"). 칭호 기준은 `docs/spec.md` 시상식 표. `bestRank` 는 한 게임이 없으면 `null`.

<!-- 새 API 는 아래 틀을 복사한다

## GET /api/snapshot — 서버 메모리 전체 (T33, 화면은 쓰지 않음)

| 항목 | 값 |
|---|---|
| 상태 | 구현됨 |

서버끼리·GitHub Actions 가 기록을 옮기는 내부 형식이다. `{ "version": 1, "takenAt", "game": { "order", "players": [ { "playerId", "nickname", "tag", "demo", "bests", "plays", "ornaments", "purchases", "equipped", "treeName", "couplesSent" } ] }, "likes": { ownerId: [playerId] }, "friends": { playerId: [friendId] } }`. `friends`(T48)는 없으면 빈 값으로 읽는다. 이 응답은 공개 repo `data` 브랜치에 그대로 저장되므로 비밀번호 같은 값을 넣지 않는다. 새 상태를 서버에 추가하면 `GameStore.exportState`·`importState` 에도 넣어야 재시작 뒤에 남는다.

## METHOD /api/<기능>/<경로>

| 항목 | 값 |
|---|---|
| 담당 | |
| 상태 | 목 / 구현됨 |

요청

```json
{}
```

응답 200

```json
{}
```

에러: 400 `{ "error": "..." }` — 언제

-->
