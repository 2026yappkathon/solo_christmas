package app.features.players

import app.features.game.GAMES
import app.features.game.GameStore
import app.features.game.Points
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class JoinRequest(val nickname: String? = null)

data class JoinResponse(val playerId: String, val nickname: String, val tag: String)

data class PlayerGame(val gameId: String, val best: Int, val rank: Int, val points: Int)

data class PlayerResponse(val playerId: String, val nickname: String, val tag: String, val points: Points, val games: List<PlayerGame>)

@RestController
@RequestMapping("/api/players")
class PlayersController(private val store: GameStore) {
    @PostMapping
    fun join(@RequestBody request: JoinRequest): JoinResponse {
        val player = store.join(request.nickname)
        return JoinResponse(player.playerId, player.nickname, player.tag)
    }

    @GetMapping("/{playerId}")
    fun state(@PathVariable playerId: String): PlayerResponse {
        val player = store.player(playerId)
        val games = GAMES.mapNotNull { game ->
            store.standing(game.gameId, playerId)?.let {
                PlayerGame(game.gameId, it.best, it.rank, store.gamePoints(game, it.best, it.rank))
            }
        }
        return PlayerResponse(player.playerId, player.nickname, player.tag, store.points(playerId), games)
    }
}
