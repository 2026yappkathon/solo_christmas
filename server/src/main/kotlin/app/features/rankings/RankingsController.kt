package app.features.rankings

import app.features.friends.FriendStore
import app.features.game.GameStore
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

private const val TOP_SIZE = 10

data class RankEntry(val rank: Int, val nickname: String, val tag: String, val best: Int)

// above: 내 바로 위 한 사람 (내가 1위거나 기록이 없으면 null). 상위 10 밖이어도 "한 칸 위까지 몇 점"을 보여 주려고 둔다.
data class RankingResponse(val gameId: String, val top: List<RankEntry>, val me: RankEntry?, val above: RankEntry?, val scope: String = SCOPE_ALL)

private const val SCOPE_ALL = "all"
private const val SCOPE_FRIENDS = "friends"

@RestController
@RequestMapping("/api/rankings")
class RankingsController(private val store: GameStore, private val friends: FriendStore) {
    // scope=friends 면 나와 친구만 남기고 등수를 그 안에서 다시 매긴다. 친구는 MAX_FRIENDS 명까지라 자르지 않는다.
    @GetMapping("/{gameId}")
    fun ranking(
        @PathVariable gameId: String,
        @RequestParam(required = false) playerId: String?,
        @RequestParam(required = false) scope: String?,
    ): RankingResponse {
        val game = store.game(gameId)
        val friendsOnly = scope == SCOPE_FRIENDS
        require(!friendsOnly || playerId != null) { "친구 순위는 playerId 가 필요합니다" }
        val circle = if (friendsOnly) friends.friendsOf(playerId!!) + playerId else null
        val entries = store.standings(game.gameId)
            .filter { circle == null || it.player.playerId in circle }
            .mapIndexed { index, s -> s.player.playerId to RankEntry(if (circle == null) s.rank else index + 1, s.player.nickname, s.player.tag, s.best) }
        val myIndex = playerId?.let { id -> entries.indexOfFirst { it.first == id } } ?: -1
        val me = entries.getOrNull(myIndex)?.second
        val above = if (myIndex > 0) entries[myIndex - 1].second else null
        val top = if (friendsOnly) entries else entries.take(TOP_SIZE)
        return RankingResponse(game.gameId, top.map { it.second }, me, above, if (friendsOnly) SCOPE_FRIENDS else SCOPE_ALL)
    }
}
