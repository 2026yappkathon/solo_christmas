# 디자인 에셋 넣는 곳 (소현)

아래 **파일명 그대로** `client/src/assets/<게임>/` 에 넣고 push 하면, 화면의 이모지 자리표시가 그 그림으로 바로 바뀐다. 코드 수정은 필요 없다.

- 규격: 투명 PNG · 캐릭터 256×256 · 배경 1920×1080 · 파일명은 영어 소문자와 `-` 만
- 이름이 다르면 붙지 않는다. 새 그림이 필요하면 이 표에 줄을 추가하고 개발자에게 알린다
- 색·글꼴·간격은 `client/src/style.css` 의 CSS 변수(토큰)로 바꾼다. 개발자는 토큰만 쓴다

## 공통 `common/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `logo.png` | 서비스 로고 | 🎄 |
| `bg-main.png` | 게임판 배경 1920×1080 | — |
| `point.png` | 포인트 아이콘 | ⭐ |

## G1 커플 잡기 `couple-catch/` — 1순위

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `bg.png` | 크리스마스 밤 배경, 3×3 구멍 자리 1920×1080 | — |
| `hole.png` | 구멍 (굴뚝·선물 상자) | 🎁 |
| `couple.png` · `couple-hit.png` | 커플 / 맞은 상태 | 💑 / 💥 |
| `heart-balloon.png` · `heart-balloon-hit.png` | 하트 풍선 / 맞은 상태 | 🎈 / 💥 |
| `couple-ring.png` · `couple-ring-hit.png` | 커플링 / 맞은 상태 | 💍 / 💥 |
| `santa.png` | 감점 대상 산타 | 🎅 |
| `solo-friend.png` | 감점 대상 솔로 친구 | 🧍 |
| `hammer.png` | 망치 커서 (2순위) | 🔨 |
| `hit-effect.png` | 타격 효과 (2순위) | 💥 |

## G2 커플템 부수기 `couple-slice/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `item-ring.png` · `item-letter.png` · `item-chocolate.png` · `item-bouquet.png` · `item-photo.png` | 자를 커플템 — 커플링 · 러브레터 · 하트 초콜릿 상자 · 꽃다발 · 커플 사진 | 💍 💌 💝 💐 💑 |
| `penalty-tree.png` · `penalty-santa.png` | 자르면 감점 | 🎄 🎅 |

## G3 솔로 찾기 `solo-find/`

장면 그림 한 장이 한 판이다. 판마다 장면 하나가 무작위로 나온다. **사람(커플 여럿 + 혼자인 사람 5명)을 그림 안에 직접 그린다** — 그림이 있으면 코드는 이모지를 그리지 않고, 정답 자리에 투명한 판정 원만 얹는다.

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `scene-street.png` | 크리스마스 거리 장면 | SVG 거리 + 이모지 |
| `scene-plaza.png` | 광장 트리 앞 장면 | SVG 광장 + 이모지 |
| `scene-cafe.png` | 크리스마스 카페 장면 | SVG 카페 + 이모지 |

- 비율: **가로 3 : 세로 4** (예: 900×1200). 비율이 다르면 그림이 늘어나 보인다. 다른 비율이 필요하면 개발자에게 알려 `scenes.js` 의 `aspect` 를 바꾼다
- 혼자인 사람은 서로 그림 너비의 10% 이상 떨어뜨린다 (판정 원이 겹치지 않게). 손가락으로 누를 수 있게 사람 크기는 너비의 7~10%
- 장면을 더 넣으려면 `scene-<영문>.png` 로 넣고 개발자에게 알린다 (`scenes.js` 에 한 줄 추가가 필요하다)

**정답 좌표 찍는 법** — 그림을 넣은 뒤 한 번만 하면 된다.

1. `npm run dev` → `#/solo-find` → 화면 맨 아래 **좌표 찍기 (디자이너용)**
2. 위 선택 상자에서 장면을 고르고, 혼자인 사람 5명의 몸 가운데를 차례로 누른다 (빨간 점선 원 = 판정 범위, 크기는 반지름 칸에서 조절)
3. **복사** → `client/src/features/solo-find/scenes.js` 의 그 장면 `targets` 를 붙여 넣은 내용으로 바꾼다. 좌표는 브라우저 console 에도 찍힌다
4. 게임으로 돌아가 다섯 명이 모두 맞는지 눌러 본다 (`node --test` 가 5명·범위·겹침을 검사한다)

## G4 단어 맞추기 `xmas-word/` · G5 배달지 찾기 `santa-map/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `xmas-word/title.png` | 제목 옆 아이콘 | 🎄 |
| `xmas-word/win.png` · `xmas-word/lose.png` | 맞혔을 때 / 못 맞혔을 때 결과 그림 | 🎁 / ☃️ |
| ~~`santa-map/map.png`~~ | 필요 없음 — 지도는 시군구 경계 데이터(통계청 SGIS 2018)로 코드가 그린다 | — |
| `santa-map/santa.png` | 문제 옆 산타 | 🎅 |
| `santa-map/gift.png` | 배달 성공 | 🎁 |
| `santa-map/sled.png` | 배달 실패 | 🛷 |

## 트리 `tree/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `fir.png` · `snowy.png` · `golden.png` | 나무 3종 (기본 전나무 · 눈 덮인 전나무 · 금빛 트리), 3:4 비율 투명 PNG. 꼭대기 끝이 위 7%, 밑동이 아래 92% 쯤 오게 | SVG 나무 |
| `star.png` · `bow.png` | 꼭대기 (별 · 리본), 52px 자리 | ⭐ 🎀 |
| `gift.png` · `skirt.png` | 나무 아래 (선물 더미 · 트리 스커트), 72px 자리 | 🎁 🧣 |
| `ball.png` · `light.png` · `snow.png` · `bell.png` · `candy.png` | 자유 장식 (오너먼트 · 전구 · 눈송이 · 종 · 지팡이 사탕), 32px 자리 | 🔴 💡 ❄️ 🔔 🍭 |

파일 이름 = 상점 itemId. 상점·꾸미기·트리 구경·완성 화면이 모두 같은 파일을 쓴다.
