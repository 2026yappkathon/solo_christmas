package app.features.scores

import app.features.game.GameStore
import app.features.game.Points
import app.features.game.TOKEN_HEADER
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class ScoreRequest(val playerId: String? = null, val gameId: String? = null, val score: Int? = null)

data class ScoreResponse(val best: Int, val isNewBest: Boolean, val rank: Int, val gamePoints: Int, val points: Points)

@RestController
@RequestMapping("/api/scores")
class ScoresController(private val store: GameStore) {
    @PostMapping
    fun submit(@RequestBody request: ScoreRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): ScoreResponse {
        val game = store.game(request.gameId)
        val score = request.score
        require(score != null && score >= 0) { "점수는 0 이상이어야 합니다" }
        require(store.isOpen(game.opensAt)) { "아직 열리지 않은 게임입니다: ${game.gameId}" }
        val player = store.player(request.playerId.orEmpty())
        store.requireToken(player.playerId, token)
        val result = store.submit(player.playerId, game, score)
        val standing = store.standing(game.gameId, player.playerId)!!
        return ScoreResponse(
            best = result.best,
            isNewBest = result.isNewBest,
            rank = standing.rank,
            gamePoints = store.gamePoints(game, standing.best, standing.rank),
            points = store.points(player.playerId),
        )
    }
}
