package app.features.awards

import app.features.game.GAMES
import app.features.game.GameStore
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

// 시상식: 순위권 밖도 상을 받게 여러 기준으로 칭호를 준다. 모든 참가자가 최소 하나 받는다 (docs/spec.md 시상식).
data class Title(val id: String, val name: String, val reason: String)

data class BestRank(val gameId: String, val rank: Int)

data class Record(
    val nickname: String,
    val gamesPlayed: Int,
    val plays: Int,
    val totalPoints: Int,
    val bestRank: BestRank?,
    val ornaments: Int,
)

data class AwardsResponse(val titles: List<Title>, val record: Record)

private const val PERSISTENT_PLAYS = 5
private val SURVIVOR = Title("survivor", "솔로 크리스마스 생존자", "오늘 밤을 끝까지 함께했다")

@RestController
@RequestMapping("/api/awards")
class AwardsController(private val store: GameStore) {
    @GetMapping("/{playerId}")
    fun awards(@PathVariable playerId: String): AwardsResponse {
        val player = store.player(playerId)
        val plays = store.plays(playerId)
        val standings = GAMES.mapNotNull { game -> store.standing(game.gameId, playerId)?.let { game to it } }
        val titles = mutableListOf<Title>()

        standings.filter { (_, s) -> s.rank == 1 }
            .forEach { (game, _) -> titles += Title("champion-${game.gameId}", "${game.title} 챔피언", "${game.title} 1위") }
        if (standings.size == GAMES.size) titles += Title("all-clear", "완주상", "${GAMES.size}개 게임을 모두 했다")
        if (plays.values.any { it >= PERSISTENT_PLAYS }) titles += Title("persistent", "오뚝이상", "한 게임을 ${PERSISTENT_PLAYS}판 이상 도전했다")
        if (isTopOf(playerId) { store.plays(it).values.sum() }) titles += Title("steady", "꾸준상", "가장 많은 판을 했다")
        if (isTopOf(playerId) { store.ornaments(it).size }) titles += Title("tree-master", "트리 장인상", "장식을 가장 많이 달았다")
        if (isTopOf(playerId) { store.points(it).available }) titles += Title("thrifty", "알뜰살뜰상", "포인트를 가장 많이 남겼다")
        if (titles.isEmpty()) titles += SURVIVOR

        val record = Record(
            nickname = player.nickname,
            gamesPlayed = standings.size,
            plays = plays.values.sum(),
            totalPoints = store.points(playerId).total,
            bestRank = standings.minByOrNull { (_, s) -> s.rank }?.let { (game, s) -> BestRank(game.gameId, s.rank) },
            ornaments = store.ornaments(playerId).size,
        )
        return AwardsResponse(titles, record)
    }

    // 값이 0보다 크고 모든 참가자 중 최댓값이면 그 칭호를 받는다 (동점이면 모두 받는다).
    private fun isTopOf(playerId: String, value: (String) -> Int): Boolean {
        val mine = value(playerId)
        return mine > 0 && store.allPlayerIds().all { value(it) <= mine }
    }
}
