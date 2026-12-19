package app.features.friends

import org.springframework.stereotype.Service
import java.util.concurrent.ConcurrentHashMap

// 한 사람이 맺을 수 있는 친구 수. 친구 화면·친구 순위를 한 번에 그리기 부담 없는 수이고, 가짜 계정으로 끝없이 늘리지 못하게.
const val MAX_FRIENDS = 50

// 친구 관계. playerId → 친구 playerId 집합. 수락 단계 없이 맺는 순간 서로 친구다(맞팔).
@Service
class FriendStore {
    private val friends = ConcurrentHashMap<String, MutableSet<String>>()

    @Synchronized
    fun befriend(playerId: String, otherId: String) {
        require(playerId != otherId) { "나 자신과는 친구를 맺을 수 없어요" }
        if (friendsOf(playerId).contains(otherId)) return
        require(friendsOf(playerId).size < MAX_FRIENDS) { "친구는 ${MAX_FRIENDS}명까지예요" }
        require(friendsOf(otherId).size < MAX_FRIENDS) { "상대의 친구가 가득 찼어요" }
        setFor(playerId).add(otherId)
        setFor(otherId).add(playerId)
    }

    @Synchronized
    fun unfriend(playerId: String, otherId: String) {
        friends[playerId]?.remove(otherId)
        friends[otherId]?.remove(playerId)
    }

    fun friendsOf(playerId: String): Set<String> = friends[playerId].orEmpty()

    private fun setFor(playerId: String): MutableSet<String> = friends.computeIfAbsent(playerId) { ConcurrentHashMap.newKeySet() }

    // 재시작 대비 스냅숏 (T33). playerId → 친구 id 목록. playerId 는 이미 트리 구경 등으로 공개된 값이다.
    fun exportState(): Map<String, List<String>> = friends.filterValues { it.isNotEmpty() }.mapValues { it.value.toList() }

    @Synchronized
    fun importState(state: Map<String, List<String>>) {
        friends.clear()
        state.forEach { (id, list) -> friends[id] = ConcurrentHashMap.newKeySet<String>().apply { addAll(list) } }
    }
}
