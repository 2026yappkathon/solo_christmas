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
| `item-ring.png` · `item-cup.png` · `item-tshirt.png` · `item-keyring.png` | 자를 커플템 | 💍 ☕ 👕 🔑 |
| `penalty-tree.png` · `penalty-santa.png` | 자르면 감점 | 🎄 🎅 |

## G3 솔로 찾기 `solo-find/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `street.png` | 거리 배경 360×520 비율. 사람은 코드가 위에 무작위로 얹는다 (그림 안에 사람을 그리지 않는다) | — |
| `couple-1.png` · `couple-2.png` · `couple-3.png` | 커플 세 종류 (누르면 흔들림) | 🧑‍🤝‍🧑 · 💑 · 👫 |
| `solo-1.png` · `solo-2.png` | 혼자인 사람 두 종류 | 🧍 · 🚶 |
| `solo-found.png` | 찾은 솔로 (손 흔들기) | 👋 |

## G4 단어 맞추기 `xmas-word/` · G5 배달지 찾기 `santa-map/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `xmas-word/title.png` | 제목 옆 아이콘 | 🎄 |
| `xmas-word/win.png` · `xmas-word/lose.png` | 맞혔을 때 / 못 맞혔을 때 결과 그림 | 🎁 / ☃️ |
| `santa-map/map.png` | 대한민국 지도 380×580 비율. 점 지도 뒤에 깔린다 — 서쪽 끝 경도 125.5 · 북쪽 끝 위도 38.8, 1도 = 세로 100px · 가로 81px 에 맞춰야 점이 제자리에 온다 (없으면 선으로 그린 윤곽) | — |
| `santa-map/santa.png` | 문제 옆 산타 | 🎅 |
| `santa-map/gift.png` | 배달 성공 | 🎁 |
| `santa-map/sled.png` | 배달 실패 | 🛷 |

## 트리 `tree/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `tree.png` | 빈 트리 | 🎄 |
| `star.png` · `light.png` · `ball.png` · `gift.png` · `snow.png` | 장식 (itemId 와 같은 이름) | ⭐ 💡 🔴 🎁 ❄️ |
