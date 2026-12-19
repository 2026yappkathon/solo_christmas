package app.features.awards

import app.withToken
import app.TokenClient
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import java.net.URI
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertContains
import kotlin.test.assertEquals

// 공유 메모리 상태라 다른 테스트와 겹쳐도 성립하는 것만 확인한다. .env 에 키가 있어도 테스트는 Claude 를 부르지 않는다.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = ["ANTHROPIC_API_KEY="])
class AwardsControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = TokenClient()

    private fun get(path: String): HttpResponse<String> =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, null).build(), HttpResponse.BodyHandlers.ofString())

    private fun post(path: String, json: String): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, json)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json)).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    private fun join(nickname: String): String =
        Regex("\"playerId\":\"(p_[0-9a-f]{8})\"").find(post("/api/players", """{"nickname":"$nickname"}""").body())!!.groupValues[1]

    @Test
    fun `아무것도 안 한 참가자도 생존자 칭호를 받는다`() {
        val res = get("/api/awards/${join("빈손")}")
        assertEquals(200, res.statusCode())
        assertContains(res.body(), "\"id\":\"survivor\"")
        assertContains(res.body(), "\"gamesPlayed\":0")
        assertContains(res.body(), "\"bestRank\":null")
    }

    @Test
    fun `5개 게임을 모두 하면 완주상, 한 게임 5판이면 오뚝이상, 판 수가 기록된다`() {
        val id = join("완주러")
        listOf("couple-catch", "couple-slice", "solo-find", "couple-split", "santa-map").forEach {
            post("/api/scores", """{"playerId":"$id","gameId":"$it","score":1}""")
        }
        repeat(4) { post("/api/scores", """{"playerId":"$id","gameId":"couple-catch","score":1}""") }

        val body = get("/api/awards/$id").body()
        assertContains(body, "\"id\":\"all-clear\"")
        assertContains(body, "\"id\":\"persistent\"")
        assertContains(body, "\"plays\":9")
        assertContains(body, "\"gamesPlayed\":5")
    }

    @Test
    fun `커플 헌터 자격증 — 낸 점수를 모두 더한 만큼 지옥 보낸 커플 수가 쌓인다`() {
        val id = join("헌터")
        assertContains(get("/api/awards/$id").body(), "\"couplesSent\":0")
        post("/api/scores", """{"playerId":"$id","gameId":"solo-find","score":30}""")
        post("/api/scores", """{"playerId":"$id","gameId":"solo-find","score":20}""")
        assertContains(get("/api/awards/$id").body(), "\"couplesSent\":50")
    }

    @Test
    fun `없는 플레이어는 404`() {
        assertEquals(404, get("/api/awards/p_00000000").statusCode())
    }
}
