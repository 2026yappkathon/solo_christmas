package app.features.snapshot

import app.features.game.GameStore
import app.features.friends.FriendStore
import app.features.trees.LikeStore
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import tools.jackson.databind.json.JsonMapper
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.time.Duration

// Render 에서 뜰 때만 기본 출처를 쓴다 (Render 가 RENDER=true 를 넣어 준다). 로컬·테스트는 아무것도 받지 않는다.
private val RENDER_SOURCES = listOf(
    // 배포 중이면 이 주소는 아직 살아 있는 이전 서버로 간다 — 잃는 기록이 거의 없다.
    "https://solo-christmas.onrender.com/api/snapshot",
    // 잠들었다 깨거나 죽었다 살아난 경우: GitHub Actions 가 5분마다 저장한 사본.
    "https://raw.githubusercontent.com/2026yappkathon/solo_christmas/data/snapshot.json",
)

// 잠에서 깰 때 첫 출처(우리 자신의 공개 주소)는 우리가 뜰 때까지 대답이 없다. 오래 기다리지 않고 다음 출처로 넘어간다.
private val FETCH_TIMEOUT: Duration = Duration.ofSeconds(8)

// 서버가 요청을 받기 전에(빈 초기화 단계) 이전 기록을 받아 와 GameStore·LikeStore·FriendStore 에 채운다 (T33).
@Component
class SnapshotRestorer(
    private val store: GameStore,
    private val likes: LikeStore,
    private val friends: FriendStore,
    private val mapper: JsonMapper,
    @Value("\${SNAPSHOT_URLS:}") urls: String,
) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val http = HttpClient.newBuilder().connectTimeout(FETCH_TIMEOUT).followRedirects(HttpClient.Redirect.NORMAL).build()
    private val sources = urls.split(",").map { it.trim() }.filter { it.isNotEmpty() }
        .ifEmpty { if (System.getenv("RENDER") != null) RENDER_SOURCES else emptyList() }

    init {
        if (sources.isNotEmpty()) restore()
    }

    private fun restore() {
        val found = sources.mapNotNull { url -> fetch(url)?.also { log.info("스냅숏 {}: 참가자 {}명, 순번 {}", url, it.game.players.size, it.game.order) } }
        val newest = newestOf(found) ?: return log.warn("받아 온 스냅숏이 없다. 빈 상태(데모 씨앗)로 시작한다")
        store.importState(newest.game)
        likes.importState(newest.likes)
        friends.importState(newest.friends)
        log.info("스냅숏으로 복원: 참가자 {}명 ({})", newest.game.players.size, newest.takenAt)
    }

    // 받지 못한 것(네트워크 실패·200 아님)은 다음 출처로 넘어가기 위해 null 로 바꾸고 로그를 남긴다.
    // 받았는데 못 읽는 것은 기동을 멈춘다: 빈 서버로 뜨면 접속한 사람마다 404 → 화면이 플레이어 id 를 지워
    // 기록이 주인을 잃는다. 기동이 실패하면 헬스체크가 실패하고 Render 는 이전 서버를 그대로 둔다.
    private fun fetch(url: String): Snapshot? {
        val body = try {
            val request = HttpRequest.newBuilder(URI(url)).timeout(FETCH_TIMEOUT).GET().build()
            val response = http.send(request, HttpResponse.BodyHandlers.ofString())
            if (response.statusCode() != 200) {
                log.warn("스냅숏 {} 응답 {}", url, response.statusCode())
                return null
            }
            response.body()
        } catch (e: Exception) {
            log.warn("스냅숏 {} 실패: {}", url, e.toString())
            return null
        }
        return parseSnapshot(mapper, url, body)
    }
}

internal fun parseSnapshot(mapper: JsonMapper, url: String, body: String): Snapshot =
    try {
        mapper.readValue(body, Snapshot::class.java)
    } catch (e: Exception) {
        throw IllegalStateException("스냅숏 $url 을(를) 받았지만 읽지 못했다. 빈 서버로 뜨지 않으려고 기동을 멈춘다", e)
    }

// 순번(order)은 점수를 낼 때마다 늘고 복원 뒤에도 이어지므로, 가장 큰 쪽이 가장 최근까지 쌓인 기록이다.
// 막 다시 뜬 서버(데모 씨앗만 있음)의 스냅숏이 더 늦게 찍혔어도 순번이 작아서 고르지 않는다.
fun newestOf(snapshots: List<Snapshot>): Snapshot? =
    snapshots.filter { it.version == SNAPSHOT_VERSION }.maxByOrNull { it.game.order }
