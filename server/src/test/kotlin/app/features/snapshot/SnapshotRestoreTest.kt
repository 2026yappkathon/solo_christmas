package app.features.snapshot

import app.withToken
import app.TokenClient
import com.sun.net.httpserver.HttpServer
import org.junit.jupiter.api.AfterAll
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.context.DynamicPropertyRegistry
import org.springframework.test.context.DynamicPropertySource
import java.net.InetSocketAddress
import java.net.URI
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertContains
import kotlin.test.assertEquals

// 다시 뜬 서버가 스냅숏 출처 여럿 중 순번이 가장 큰 것으로 채워지는지 본다. 출처 하나는 죽어 있다.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class SnapshotRestoreTest(@Value("\${local.server.port}") private val port: Int) {
    companion object {
        private fun snapshot(order: Long, playerId: String, nickname: String) = """
            {"version":1,"takenAt":"2026-12-19T05:00:00Z","game":{"order":$order,"players":[
              {"playerId":"$playerId","nickname":"$nickname","tag":"0420","demo":false,
               "bests":{"solo-find":{"score":70,"reachedOrder":$order}},"plays":{"solo-find":2},
               "ornaments":[{"itemId":"snow","x":0.5,"y":0.5}],"purchases":["snow"],"equipped":{},"treeName":"복원 트리"}]},
             "likes":{"$playerId":["p_fan00001"]}}
        """.trimIndent()

        private val source: HttpServer = HttpServer.create(InetSocketAddress("127.0.0.1", 0), 0).apply {
            createContext("/old") { it.sendResponseHeaders(200, 0); it.responseBody.use { b -> b.write(snapshot(5, "p_old00001", "옛날솔로").toByteArray()) } }
            createContext("/new") { it.sendResponseHeaders(200, 0); it.responseBody.use { b -> b.write(snapshot(50, "p_new00001", "최신솔로").toByteArray()) } }
            start()
        }

        @JvmStatic
        @DynamicPropertySource
        fun sources(registry: DynamicPropertyRegistry) {
            val base = "http://127.0.0.1:${source.address.port}"
            registry.add("SNAPSHOT_URLS") { "$base/old,http://127.0.0.1:1/dead,$base/new" }
        }

        @JvmStatic
        @AfterAll
        fun stop() = source.stop(0)
    }

    private val http = TokenClient()

    private fun get(path: String): HttpResponse<String> =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, null).build(), HttpResponse.BodyHandlers.ofString())

    @Test
    fun `순번이 가장 큰 스냅숏으로 참가자·점수·트리·좋아요가 돌아온다`() {
        val player = get("/api/players/p_new00001")
        assertEquals(200, player.statusCode())
        assertContains(player.body(), "\"nickname\":\"최신솔로\",\"tag\":\"0420\"")
        assertContains(player.body(), "\"gameId\":\"solo-find\",\"best\":70")
        assertEquals(404, get("/api/players/p_old00001").statusCode(), "순번이 작은 스냅숏은 버린다")
        assertEquals(404, get("/api/players/p_fan00001").statusCode())

        val trees = get("/api/trees").body()
        assertContains(trees, "\"name\":\"복원 트리\"")
        assertContains(trees, "\"likes\":1")
    }

    @Test
    fun `내보낸 스냅숏을 그대로 다시 들여올 수 있는 모양이다`() {
        val body = get("/api/snapshot").body()
        assertContains(body, "\"version\":1")
        assertContains(body, "\"playerId\":\"p_new00001\"")
        assertContains(body, "\"bests\":{\"solo-find\":{\"score\":70,\"reachedOrder\":50}}")
    }
}
