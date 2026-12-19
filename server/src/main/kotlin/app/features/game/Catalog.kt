package app.features.game

import java.time.ZoneId
import java.time.ZonedDateTime

// 게임 표·장식 목록의 정본 (docs/contract.md "게임 id · 포인트 규칙", "GET /api/tree/shop").
data class GameInfo(val gameId: String, val title: String, val maxScore: Int, val opensAt: ZonedDateTime)

data class ShopItem(val itemId: String, val name: String, val price: Int)

private val SEOUL = ZoneId.of("Asia/Seoul")

private fun christmasEve(hour: Int) = ZonedDateTime.of(2026, 12, 24, hour, 0, 0, 0, SEOUL)

val GAMES = listOf(
    GameInfo("couple-catch", "커플 잡기", 40, christmasEve(17)),
    GameInfo("couple-slice", "커플템 부수기", 40, christmasEve(18)),
    GameInfo("solo-find", "솔로 찾기", 60, christmasEve(19)),
    GameInfo("xmas-word", "크리스마스 단어 맞추기", 6, christmasEve(20)),
    GameInfo("santa-map", "산타 배달지 찾기", 10, christmasEve(21)),
)

val TREE_OPENS_AT: ZonedDateTime = christmasEve(22)

val SHOP_ITEMS = listOf(
    ShopItem("star", "별", 100),
    ShopItem("light", "전구", 40),
    ShopItem("ball", "오너먼트", 20),
    ShopItem("gift", "선물 상자", 60),
    ShopItem("snow", "눈송이", 10),
)
