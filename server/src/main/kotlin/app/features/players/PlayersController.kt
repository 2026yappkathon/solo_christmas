package app.features.players

import app.features.game.GAMES
import app.features.game.GameStore
import app.features.game.Points
import app.features.game.TOKEN_HEADER
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException

data class JoinRequest(val nickname: String? = null)

data class JoinResponse(val playerId: String, val nickname: String, val tag: String)

// 입장·이어 하기 응답만 token 을 싣는다 (T45). 화면은 이것을 저장해 쓰기 요청 헤더로 보낸다.
data class SessionResponse(val playerId: String, val nickname: String, val tag: String, val token: String)

data class PlayerGame(val gameId: String, val best: Int, val rank: Int, val points: Int)

data class PlayerResponse(val playerId: String, val nickname: String, val tag: String, val hasPin: Boolean, val points: Points, val games: List<PlayerGame>)

data class NicknameRequest(val nickname: String? = null)

data class PinRequest(val pin: String? = null)

data class PinResponse(val hasPin: Boolean)

data class ResumeRequest(val nickname: String? = null, val tag: String? = null, val pin: String? = null)

private const val RESUME_FAILED = "닉네임#번호나 비밀번호가 맞지 않아요"

@RestController
@RequestMapping("/api/players")
class PlayersController(private val store: GameStore, private val pins: PinStore) {
    @PostMapping
    fun join(@RequestBody request: JoinRequest): SessionResponse {
        val player = store.join(request.nickname)
        return SessionResponse(player.playerId, player.nickname, player.tag, store.issueToken(player.playerId))
    }

    @GetMapping("/{playerId}")
    fun state(@PathVariable playerId: String): PlayerResponse {
        val player = store.player(playerId)
        val games = GAMES.mapNotNull { game ->
            store.standing(game.gameId, playerId)?.let {
                PlayerGame(game.gameId, it.best, it.rank, store.gamePoints(game, it.best, it.rank))
            }
        }
        return PlayerResponse(player.playerId, player.nickname, player.tag, pins.hasPin(playerId), store.points(playerId), games)
    }

    @PutMapping("/{playerId}/nickname")
    fun rename(@PathVariable playerId: String, @RequestBody request: NicknameRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): JoinResponse {
        store.requireToken(playerId, token)
        val player = store.rename(playerId, request.nickname)
        return JoinResponse(player.playerId, player.nickname, player.tag)
    }

    @PutMapping("/{playerId}/pin")
    fun setPin(@PathVariable playerId: String, @RequestBody request: PinRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): PinResponse {
        store.requireToken(playerId, token)
        pins.set(playerId, request.pin)
        return PinResponse(true)
    }

    // 다른 기기에서 이어 하기. 없는 사람과 틀린 비밀번호는 같은 말로 거절한다.
    @PostMapping("/resume")
    fun resume(@RequestBody request: ResumeRequest): SessionResponse {
        val player = store.findByTag(request.nickname?.trim().orEmpty(), request.tag?.trim()?.removePrefix("#").orEmpty())
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, RESUME_FAILED)
        when (pins.check(player.playerId, request.pin)) {
            PinCheck.OK -> return SessionResponse(player.playerId, player.nickname, player.tag, store.issueToken(player.playerId))
            PinCheck.WRONG -> throw ResponseStatusException(HttpStatus.UNAUTHORIZED, RESUME_FAILED)
            PinCheck.NOT_SET -> throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "비밀번호가 없어요. 서버가 다시 시작되면 비밀번호가 지워져요 — 처음 기기의 내 정보에서 다시 정해 주세요")
            PinCheck.LOCKED -> throw ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "비밀번호를 여러 번 틀렸어요. ${LOCK_DURATION.toMinutes()}분 뒤에 다시 해 주세요")
        }
    }
}
