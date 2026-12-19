# 디자인 에셋 넣는 곳 (소현)

아래 **파일명 그대로** `client/src/assets/<게임>/` 에 넣고 push 하면, 화면의 이모지 자리표시가 그 그림으로 바로 바뀐다. 코드 수정은 필요 없다.

- 규격: 투명 PNG · 캐릭터 256×256 · 배경 1920×1080 · 파일명은 영어 소문자와 `-` 만
- 이름이 다르면 붙지 않는다. 새 그림이 필요하면 이 표에 줄을 추가하고 개발자에게 알린다
- 색·글꼴·간격은 `client/src/style.css` 의 CSS 변수(토큰)로 바꾼다. 개발자는 토큰만 쓴다

## 공통 `common/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `logo.png` | 서비스 로고 (24도트 트리, 72px로 저장) | 🎄 → **도트 1차본 들어감** |
| `bg-main.png` | 게임판 배경 1920×1080 | — |
| `point.png` | 포인트 아이콘 (16도트 별, 64px로 저장) | ⭐ → **도트 1차본 들어감** |

## 입장 체크 `entry/` — 도트 1차본 들어감 (16도트 × 3 = 48px로 저장)

게임판 첫 화면 "커플이 아님을 증명하세요" 9칸 × 3문제. 이름은 화면 코드(`SoloCheck.jsx`)가 하이픈을 써서 그대로 맞췄다 (DESIGN.md 13.4 밑줄 규칙과 다름 — 바꾸려면 코드와 같이).

| 문제 | 파일 |
|---|---|
| 1인분 | `cup-ramen` · `whole-cake` · `lunch-box` · `pizza` · `rice-ball` · `hot-pot` · `cupcake` · `wine` · `burger` |
| 오늘 저녁 내 옆자리 | `cat` · `lover` · `tv` · `bouquet` · `game-pad` · `candle` · `teddy` · `ring` · `blanket` |
| 크리스마스에 온 연락 | `delivery` · `love-letter` · `mom` · `honey` · `ad` · `couple-photo` · `card-bill` · `date` · `boss` |

> 위 1차본(로고·포인트·입장 27·커플템 7)은 `node scripts/design-sprites.mjs` 가 DESIGN.md 팔레트·6.5 아웃라인으로 그린다. 직접 그린 그림으로 바꿀 때는 같은 이름으로 덮어쓴다. 화면 코드가 `is-pixel` 을 안 붙이는 곳이 있어 표시 크기에 맞춰 정수 배로 키워 저장했다.

## 입장 체크 `entry/` — 도트 1차본 들어감 (16도트 × 3 = 48px로 저장)

게임판 첫 화면 "솔로 천국 입국 심사" 9칸 × 3문제. 이름은 화면 코드(`SoloCheck.jsx`)가 하이픈을 써서 그대로 맞췄다 (DESIGN.md 13.4 밑줄 규칙과 다름 — 바꾸려면 코드와 같이).

| 문제 | 파일 |
|---|---|
| 1인분 | `cup-ramen` · `whole-cake` · `lunch-box` · `pizza` · `rice-ball` · `hot-pot` · `cupcake` · `wine` · `burger` |
| 오늘 저녁 내 옆자리 | `cat` · `lover` · `tv` · `bouquet` · `game-pad` · `candle` · `teddy` · `ring` · `blanket` |
| 크리스마스에 온 연락 | `delivery` · `love-letter` · `mom` · `honey` · `ad` · `couple-photo` · `card-bill` · `date` · `boss` |

> 위 1차본(로고·포인트·입장 27·커플템 7)은 `node scripts/design-sprites.mjs` 가 DESIGN.md 팔레트·6.5 아웃라인으로 그린다. 직접 그린 그림으로 바꿀 때는 같은 이름으로 덮어쓴다. 화면 코드가 `is-pixel` 을 안 붙이는 곳이 있어 표시 크기에 맞춰 정수 배로 키워 저장했다.

## 랜딩 `landing/`

| 파일 | 원본 크기 | 용도 | 자리표시 |
|---|---|---|---|
| `signpost.png` | 960×800 | 첫 화면 그림: 솔로 천국 ← 이정표 → 커플 지옥, 앞에 솔로냥. **하늘은 투명**(화면이 반짝이는 별을 뒤에 깐다) | 로고 |


## 솔로냥 이야기 `prologue/`

| 파일 | 원본 크기 | 용도 | 자리표시 |
|---|---|---|---|
| `bg.png` | 768×680 (192×170 도트 × 4) | 솔로냥 뒤 무대: 눈밭 · 왼쪽 트리 · 오른쪽 집(뒤에 트리), 좌우가 화면 밖으로 잘림. **하늘은 투명**(화면이 반짝이는 별을 뒤에 깐다), 가운데는 비워 솔로냥 뒤가 검게. 눈밭 윗선 y=146 도트에 솔로냥 발을 맞춘다. 다시 그리기: `node scripts/prologue-bg.mjs` | 없음(별·솔로냥만) |

## G1 커플 잡기 `couple-catch/` — 1순위 (도트 1차본 들어감)

DESIGN.md 규칙대로 만든 도트 PNG 가 들어가 있다 (1도트 = 1px 원본 · 화면 2배 · 3.1 팔레트 · 6.5 아웃라인 · 13.4 snake_case). 다시 그리면 같은 이름으로 덮어쓴다.

| 파일 | 원본 크기 | 용도 | 자리표시 |
|---|---|---|---|
| `bg.png` | 220×280 | 밤하늘 · 달 · 눈 덮인 마을 (가운데 아래 기준으로 깔림) | — |
| `hole.png` | 32×20 | 눈 쌓인 굴뚝. 캐릭터가 뒤에서 올라온다 | 🎁 |
| `couple.png` | 40×32 | 잡는 대상: 큰 하트를 같이 안은 커플 | 💑 |
| `couple_hit.png` | 40×32 | 맞은 커플: 절규하는 표정 | — |
| `santa.png` · `santa_hit.png` | 32×32 | 감점 대상: 산타 / 맞으면 눈물 | 🎅 |
| `solo_friend.png` · `solo_friend_hit.png` | 32×32 | 감점 대상: 손 흔드는 솔로 친구 / 맞으면 눈물 | 🧍 |
| `hit_effect.png` | 16×16 | 잘 잡았을 때 노란 별 (효과라 아웃라인 없음) | 💥 |
| `miss_mark.png` | 16×16 | 감점일 때 빨간 X (효과라 아웃라인 없음) | ❌ |
| `hammer.png` | 32×32 | 망치. 탭한 자리에 나타나 휘두른다 (화면 64px) | 🔨 |
| `{대상}_hit.png` | 대상과 같음 | (선택) 맞은 모습. 있으면 맞았을 때 이 그림으로 바뀐다 | — |

- 잡을 대상은 커플 하나뿐이다 (헷갈리지 않게). 감점은 산타·솔로 친구.

## G2 커플템 부수기 `couple-slice/` — 도트 1차본 들어감 (32도트, 64px로 저장)

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `item_ring.png` · `item_letter.png` · `item_chocolate.png` · `item_bouquet.png` · `item_photo.png` | 자를 커플템 — 커플링 · 러브레터 · 하트 초콜릿 상자 · 꽃다발 · 커플 사진 | 💍 💌 💝 💐 💑 |
| `penalty_tree.png` · `penalty_santa.png` | 자르면 감점 | 🎄 🎅 |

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

## G4 커플 갈라놓기 `couple-split/` (도트 1차본 들어감)

`scripts/couple-split-sprites.mjs` 로 만든 2배 도트 그림이다. 같은 이름으로 덮어쓰면 바뀐다.

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `couple-split/man.png` · `woman.png` | 커플 둘 (나란히 붙는다) | 👨 / 👩 |
| `couple-split/man_hit.png` · `woman_hit.png` | 갈라졌을 때 놀란 모습 | 👨 / 👩 |
| `couple-split/heart.png` · `heart_left.png` · `heart_right.png` | 둘 사이 하트, 쪼개진 반쪽 | ❤️ / 💔 |
| `couple-split/solo.png` · `solo_hit.png` | 솔로, 인어공주 자세로 우는 솔로 | 🧍 / 😭 |
| `couple-split/runner_1.png` · `runner_2.png` | 달리는 캐릭터 뒷모습 2장 | 🏃 |

## G5 배달지 찾기 `santa-map/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| ~~`santa-map/map.png`~~ | 필요 없음 — 지도는 시군구 경계 데이터(통계청 SGIS 2018)로 코드가 그린다 | — |
| `santa-map/santa.png` | 문제 옆 산타 | 🎅 |
| `santa-map/gift.png` | 배달 성공 | 🎁 |
| `santa-map/sled.png` | 배달 실패 | 🛷 |

## 트리 `tree/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `fir.png` · `snowy.png` · `golden.png` | 나무 3종 (기본 전나무 · 눈 덮인 전나무 · 금빛 트리), 3:4 비율 투명 PNG. 꼭대기 끝이 위 7%, 밑동이 아래 92% 쯤 오게 | SVG 나무 |
| `star.png` · `bow.png` | 꼭대기 (별 · 리본), 48px 자리 (16도트 × 3) | ⭐ 🎀 |
| `gift.png` · `skirt.png` | 나무 아래 (선물 더미 · 트리 스커트), 64px 자리 (16도트 × 4), 가운데가 위에서 88% | 🎁 🧣 |
| `ball.png` · `light.png` · `snow.png` · `bell.png` · `candy.png` | 자유 장식 (오너먼트 · 전구 · 눈송이 · 종 · 지팡이 사탕), 32px 자리 (16도트 × 2) | 🔴 💡 ❄️ 🔔 🍭 |

파일 이름 = 상점 itemId. 상점·꾸미기·트리 구경·완성 화면이 모두 같은 파일을 쓴다.

지금 들어 있는 `tree/*.svg` 12개는 민석(Claude)이 DESIGN.md 팔레트로 그린 **자리표시 도트 그림**이다(T26). 소현 그림을 넣을 때는 같은 이름의 `.svg` 를 지우고 넣는다 — 이름이 같은 파일이 두 개면 어느 쪽이 보일지 정해지지 않는다.
