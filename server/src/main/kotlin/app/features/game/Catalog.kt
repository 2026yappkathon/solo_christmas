package app.features.game

import java.time.ZoneId
import java.time.ZonedDateTime

// 게임 표·장식 목록의 정본 (docs/contract.md "게임 id · 포인트 규칙", "GET /api/tree/shop").
data class GameInfo(val gameId: String, val title: String, val maxScore: Int, val opensAt: ZonedDateTime)

data class ShopItem(val itemId: String, val name: String, val price: Int, val kind: String)

private val SEOUL = ZoneId.of("Asia/Seoul")

private fun christmasEve(hour: Int) = ZonedDateTime.of(2026, 12, 24, hour, 0, 0, 0, SEOUL)

val GAMES = listOf(
    GameInfo("couple-catch", "커플 잡기", 40, christmasEve(17)),
    GameInfo("couple-slice", "커플템 부수기", 100, christmasEve(18)),
    GameInfo("solo-find", "솔로 찾기", 100, christmasEve(19)),
    GameInfo("couple-split", "커플 갈라놓기", 100, christmasEve(20)),
    GameInfo("santa-map", "커플 번개 배달지 찾기", 100, christmasEve(21)),
)

val TREE_OPENS_AT: ZonedDateTime = christmasEve(22)

// 꾸미기 종류 (T17). 나무·꼭대기·아래는 한 번 사면 갖고 갈아 끼운다. 장식은 산 개수만큼 원하는 곳에 단다.
const val KIND_TREE = "tree"
const val KIND_TOPPER = "topper"
const val KIND_BASE = "base"
const val KIND_ORNAMENT = "ornament"

// 고정 자리 이름 = 그 자리에 들어가는 kind
val SLOTS = listOf(KIND_TREE, KIND_TOPPER, KIND_BASE)

// 처음부터 가진 나무
const val DEFAULT_TREE = "fir"

// 이 시각이 지나면 모든 트리가 자동으로 완성된다 (docs/spec.md 완성 기준). 데모 모드에서는 닫히지 않는다.
val TREE_CLOSES_AT: ZonedDateTime = ZonedDateTime.of(2026, 12, 25, 0, 0, 0, 0, SEOUL)

val SHOP_ITEMS = listOf(
    ShopItem("fir", "기본 전나무", 0, KIND_TREE),
    ShopItem("snowy", "눈 덮인 전나무", 60, KIND_TREE),
    ShopItem("golden", "금빛 트리", 120, KIND_TREE),
    ShopItem("star", "별", 100, KIND_TOPPER),
    ShopItem("bow", "리본", 40, KIND_TOPPER),
    ShopItem("gift", "선물 더미", 60, KIND_BASE),
    ShopItem("skirt", "트리 스커트", 30, KIND_BASE),
    ShopItem("ball", "오너먼트", 20, KIND_ORNAMENT),
    ShopItem("light", "전구", 40, KIND_ORNAMENT),
    ShopItem("snow", "눈송이", 10, KIND_ORNAMENT),
    ShopItem("bell", "종", 25, KIND_ORNAMENT),
    ShopItem("candy", "지팡이 사탕", 15, KIND_ORNAMENT),
)

