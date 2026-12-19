package app.features.awards

import app.features.game.GAMES
import app.features.game.GameStore
import app.features.trees.LikeStore
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

// 시상식: 순위권 밖도 상을 받게 여러 기준으로 칭호를 준다. 모든 참가자가 최소 하나 받는다 (docs/spec.md 시상식).
data class Title(val id: String, val name: String, val reason: String)

data class BestRank(val gameId: String, val rank: Int)

data class Record(
    val nickname: String,
    val tag: String,
    val gamesPlayed: Int,
    val plays: Int,
    val totalPoints: Int,
    val bestRank: BestRank?,
    val ornaments: Int,
    val couplesSent: Long = 0,
)

data class AwardsResponse(val titles: List<Title>, val record: Record, val aiTitle: AiTitle?)

private const val PERSISTENT_PLAYS = 5
private val SURVIVOR = Title("survivor", "솔로 크리스마스 생존자", "오늘 밤을 끝까지 함께했다")

@RestController
@RequestMapping("/api/awards")
class AwardsController(private val store: GameStore, private val titleWriter: TitleWriter, private val likes: LikeStore) {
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
        if (isTopOf(playerId) { store.decorations(it) }) titles += Title("tree-master", "트리 장인상", "장식을 가장 많이 달았다")
        val allPoints = store.allPoints()
        if (isTopOf(playerId) { allPoints[it]?.available ?: 0 }) titles += Title("thrifty", "알뜰살뜰상", "포인트를 가장 많이 남겼다")
        if (isTopOf(playerId) { likes.count(it) }) titles += Title("tree-popular", "트리 인기상", "트리 좋아요를 가장 많이 받았다")
        if (titles.isEmpty()) titles += SURVIVOR

        val record = Record(
            nickname = player.nickname,
            tag = player.tag,
            gamesPlayed = standings.size,
            plays = plays.values.sum(),
            totalPoints = store.points(playerId).total,
            bestRank = standings.minByOrNull { (_, s) -> s.rank }?.let { (game, s) -> BestRank(game.gameId, s.rank) },
            // 완성 기준과 같은 셈: 자유 장식 + 꼭대기 + 아래. 별만 끼워 완성한 사람의 기록증이 "0개"가 되지 않게.
            ornaments = store.decorations(playerId),
            couplesSent = store.couplesSentBy(playerId),
        )
        val facts = buildString {
            appendLine("참여한 게임: ${standings.size}/${GAMES.size}개, 총 ${record.plays}판")
            standings.forEach { (game, s) -> appendLine("- ${game.title}: ${plays[game.gameId] ?: 0}판, 최고 점수 ${s.best}점(만점 ${game.maxScore}점), 최고 ${s.rank}위") }
            appendLine("지옥 보낸 커플: ${record.couplesSent}쌍")
            appendLine("트리 장식: ${record.ornaments}개, 모은 포인트(장식을 사는 돈, 게임 점수 아님): ${record.totalPoints}P")
            append("받은 상: ${titles.joinToString { it.name }}")
        }
        return AwardsResponse(titles, record, titleWriter.write(playerId, facts))
    }

    // 값이 0보다 크고 모든 참가자 중 최댓값이면 그 칭호를 받는다 (동점이면 모두 받는다).
    private fun isTopOf(playerId: String, value: (String) -> Int): Boolean {
        val mine = value(playerId)
        return mine > 0 && store.allPlayerIds().all { value(it) <= mine }
    }
}
