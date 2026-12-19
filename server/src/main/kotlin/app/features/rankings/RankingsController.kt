package app.features.rankings

import app.features.game.GameStore
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

private const val TOP_SIZE = 10

data class RankEntry(val rank: Int, val nickname: String, val tag: String, val best: Int)

// above: 내 바로 위 한 사람 (내가 1위거나 기록이 없으면 null). 상위 10 밖이어도 "한 칸 위까지 몇 점"을 보여 주려고 둔다.
data class RankingResponse(val gameId: String, val top: List<RankEntry>, val me: RankEntry?, val above: RankEntry?)

@RestController
@RequestMapping("/api/rankings")
class RankingsController(private val store: GameStore) {
    @GetMapping("/{gameId}")
    fun ranking(@PathVariable gameId: String, @RequestParam(required = false) playerId: String?): RankingResponse {
        val game = store.game(gameId)
        val entries = store.standings(game.gameId).map { it.player.playerId to RankEntry(it.rank, it.player.nickname, it.player.tag, it.best) }
        val myIndex = playerId?.let { id -> entries.indexOfFirst { it.first == id } } ?: -1
        val me = entries.getOrNull(myIndex)?.second
        val above = if (myIndex > 0) entries[myIndex - 1].second else null
        return RankingResponse(game.gameId, entries.take(TOP_SIZE).map { it.second }, me, above)
    }
}
