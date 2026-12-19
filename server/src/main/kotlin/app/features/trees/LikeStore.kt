package app.features.trees

import org.springframework.stereotype.Service
import java.util.concurrent.ConcurrentHashMap

// 트리 좋아요. ownerId → 누른 사람 id 집합. 같은 사람이 여러 번 눌러도 1개다. 서버 메모리라 재시작하면 사라진다.
@Service
class LikeStore {
    private val likes = ConcurrentHashMap<String, MutableSet<String>>()

    fun like(ownerId: String, playerId: String) {
        require(ownerId != playerId) { "내 트리에는 좋아요를 누를 수 없습니다" }
        likes.computeIfAbsent(ownerId) { ConcurrentHashMap.newKeySet() }.add(playerId)
    }

    fun unlike(ownerId: String, playerId: String) {
        likes[ownerId]?.remove(playerId)
    }

    fun count(ownerId: String): Int = likes[ownerId]?.size ?: 0

    // 재시작 대비 스냅숏 (T33). ownerId → 누른 사람 id 목록.
    fun exportState(): Map<String, List<String>> = likes.mapValues { it.value.toList() }

    fun importState(state: Map<String, List<String>>) {
        likes.clear()
        state.forEach { (ownerId, fans) -> likes[ownerId] = ConcurrentHashMap.newKeySet<String>().apply { addAll(fans) } }
    }

    fun likedBy(ownerId: String, playerId: String?): Boolean = playerId != null && likes[ownerId]?.contains(playerId) == true
}
