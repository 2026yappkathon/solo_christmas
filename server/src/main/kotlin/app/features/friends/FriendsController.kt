package app.features.friends

import app.features.game.GAMES
import app.features.game.GameStore
import app.features.game.TOKEN_HEADER
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException

data class AddFriendRequest(val playerId: String? = null, val nickname: String? = null, val tag: String? = null)

data class InviteRequest(val playerId: String? = null, val inviterId: String? = null)

data class FriendGame(val gameId: String, val title: String, val best: Int, val rank: Int)

// 친구 한 명의 요약: 점수·등수·트리. playerId 는 트리 구경 링크(#/trees?tree=)에 쓴다.
data class FriendCard(
    val playerId: String,
    val nickname: String,
    val tag: String,
    val treeName: String,
    val decorations: Int,
    val totalPoints: Int,
    val games: List<FriendGame>,
)

data class FriendsResponse(val friends: List<FriendCard>)

@RestController
@RequestMapping("/api/friends")
class FriendsController(private val store: GameStore, private val friends: FriendStore) {
    @GetMapping("/{playerId}")
    fun list(@PathVariable playerId: String): FriendsResponse {
        store.player(playerId)
        return response(playerId)
    }

    // 닉네임#번호로 친구 맺기. 데모 참가자는 찾지 않는다(findByTag).
    @PostMapping
    fun add(@RequestBody request: AddFriendRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): FriendsResponse {
        val playerId = requireNotNull(request.playerId) { "playerId 가 필요합니다" }
        store.requireToken(playerId, token)
        val nickname = request.nickname?.trim().orEmpty()
        val tag = request.tag?.trim()?.removePrefix("#").orEmpty()
        require(nickname.isNotEmpty() && tag.isNotEmpty()) { "닉네임과 번호를 모두 넣어 주세요" }
        val other = store.findByTag(nickname, tag)
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "$nickname#$tag 을(를) 찾지 못했어요")
        friends.befriend(playerId, other.playerId)
        return response(playerId)
    }

    // 초대 링크(#/board?invite=<초대한 사람 id>)로 들어온 사람이 초대한 사람과 친구가 된다.
    @PostMapping("/invite")
    fun invite(@RequestBody request: InviteRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): FriendsResponse {
        val playerId = requireNotNull(request.playerId) { "playerId 가 필요합니다" }
        val inviterId = requireNotNull(request.inviterId) { "inviterId 가 필요합니다" }
        store.requireToken(playerId, token)
        val inviter = store.player(inviterId)
        require(!inviter.demo) { "데모 참가자와는 친구를 맺을 수 없어요" }
        friends.befriend(playerId, inviterId)
        return response(playerId)
    }

    @DeleteMapping("/{playerId}/{friendId}")
    fun remove(@PathVariable playerId: String, @PathVariable friendId: String, @RequestHeader(TOKEN_HEADER, required = false) token: String?): FriendsResponse {
        store.requireToken(playerId, token)
        friends.unfriend(playerId, friendId)
        return response(playerId)
    }

    private fun response(playerId: String) = FriendsResponse(
        friends.friendsOf(playerId).map { card(it) }.sortedByDescending { it.totalPoints },
    )

    private fun card(id: String): FriendCard {
        val player = store.player(id)
        val games = GAMES.mapNotNull { game -> store.standing(game.gameId, id)?.let { FriendGame(game.gameId, game.title, it.best, it.rank) } }
        return FriendCard(id, player.nickname, player.tag, store.treeName(id), store.decorations(id), store.points(id).total, games)
    }
}
