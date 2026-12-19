package app.features.snapshot

import app.features.friends.FriendStore
import app.features.game.GameState
import app.features.game.GameStore
import app.features.trees.LikeStore
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.time.Instant

// 서버 메모리 전체 (T33). 무료 호스팅은 디스크가 없어서, 다시 뜬 서버가 이것을 받아 이어 간다.
// 받아 가는 곳: 배포 중 새 서버(SnapshotRestorer) · 5분마다 data 브랜치에 저장하는 GitHub Actions(keep-alive.yml).
// 화면은 쓰지 않는다. 닉네임·점수·트리처럼 이미 다른 API 로 공개된 것만 담는다 — 비밀번호 같은 값을 여기에 넣지 않는다.
// 모든 필드에 기본값 — 새 필드를 더해도 옛 사본을 읽을 수 있게 (GameStore 의 PlayerState 와 같은 규칙).
data class Snapshot(
    val version: Int = SNAPSHOT_VERSION,
    val takenAt: String = "",
    val game: GameState = GameState(),
    val likes: Map<String, List<String>> = emptyMap(),
    val friends: Map<String, List<String>> = emptyMap(),
)

const val SNAPSHOT_VERSION = 1

@RestController
@RequestMapping("/api/snapshot")
class SnapshotController(private val store: GameStore, private val likes: LikeStore, private val friends: FriendStore) {
    @GetMapping
    fun snapshot() = Snapshot(SNAPSHOT_VERSION, Instant.now().toString(), store.exportState(), likes.exportState(), friends.exportState())
}
