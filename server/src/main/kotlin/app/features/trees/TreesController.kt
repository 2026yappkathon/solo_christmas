package app.features.trees

import app.features.game.GameStore
import app.features.game.Ornament
import app.features.game.Slots
import app.features.game.TOKEN_HEADER
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController

// 남의 트리 구경 + 좋아요 (T15). 순위권 밖 사람도 트리로 인정받는 자리.
data class TreeCard(val playerId: String, val nickname: String, val tag: String, val name: String, val slots: Slots, val ornaments: List<Ornament>, val likes: Int, val likedByMe: Boolean)

data class TreesResponse(val trees: List<TreeCard>)

data class LikeRequest(val playerId: String? = null)

data class LikeResponse(val likes: Int, val likedByMe: Boolean)

// 한 화면에 그리기 부담 없는 수. 좋아요 많은 순으로 자른다.
private const val MAX_TREES = 50

@RestController
@RequestMapping("/api/trees")
class TreesController(private val store: GameStore, private val likes: LikeStore) {
    @GetMapping
    fun trees(@RequestParam(required = false) playerId: String?): TreesResponse {
        val cards = store.allPlayerIds()
            .filter { store.decorations(it) > 0 } // 완성 기준과 같은 셈(자유 장식 + 꼭대기 + 아래)
            .map { id -> TreeCard(id, store.player(id).nickname, store.player(id).tag, store.treeName(id), store.slots(id), store.ornaments(id), likes.count(id), likes.likedBy(id, playerId)) }
            .sortedWith(compareByDescending<TreeCard> { it.likes }.thenByDescending { it.ornaments.size })
            .take(MAX_TREES)
        return TreesResponse(cards)
    }

    @PostMapping("/{ownerId}/likes")
    fun like(@PathVariable ownerId: String, @RequestBody request: LikeRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): LikeResponse {
        val playerId = requireNotNull(request.playerId) { "playerId 가 필요합니다" }
        store.player(ownerId)
        store.requireToken(playerId, token)
        likes.like(ownerId, playerId)
        return LikeResponse(likes.count(ownerId), true)
    }

    @DeleteMapping("/{ownerId}/likes")
    fun unlike(@PathVariable ownerId: String, @RequestParam playerId: String, @RequestHeader(TOKEN_HEADER, required = false) token: String?): LikeResponse {
        store.player(ownerId)
        store.requireToken(playerId, token)
        likes.unlike(ownerId, playerId)
        return LikeResponse(likes.count(ownerId), false)
    }
}
