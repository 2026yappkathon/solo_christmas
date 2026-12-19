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
| `street.png` | 커플 가득한 거리 큰 그림 (정답 좌표 5개를 개발자에게 전달) | — |

## G4 단어 맞추기 `xmas-word/` · G5 배달지 찾기 `santa-map/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `santa-map/map.png` | 대한민국 지도 (없으면 점 지도) | — |

## 트리 `tree/`

| 파일 | 용도 | 자리표시 |
|---|---|---|
| `tree.png` | 빈 트리 | 🎄 |
| `star.png` · `light.png` · `ball.png` · `gift.png` · `snow.png` | 장식 (itemId 와 같은 이름) | ⭐ 💡 🔴 🎁 ❄️ |
