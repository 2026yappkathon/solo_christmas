package app.features.scores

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

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class ScoresControllerTest(@Value("\${local.server.port}") private val port: Int) {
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
    fun `없는 게임과 음수 점수는 400, 없는 플레이어는 404`() {
        val id = join("점수검사")
        val unknown = post("/api/scores", """{"playerId":"$id","gameId":"nope","score":1}""")
        assertEquals(400, unknown.statusCode())
        assertContains(unknown.body(), "\"error\":")
        assertEquals(400, post("/api/scores", """{"playerId":"$id","gameId":"couple-catch","score":-1}""").statusCode())
        assertEquals(404, post("/api/scores", """{"playerId":"p_00000000","gameId":"couple-catch","score":1}""").statusCode())
    }

    @Test
    fun `최고 점수보다 낮으면 isNewBest 는 false 이고 best 는 그대로`() {
        val id = join("두판")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-slice","score":20}""")
        val second = post("/api/scores", """{"playerId":"$id","gameId":"couple-slice","score":5}""")
        assertContains(second.body(), "\"best\":20,\"isNewBest\":false")
    }

    @Test
    fun `최대 점수를 넘으면 최대 점수로 잘라 저장한다`() {
        val id = join("넘침")
        val res = post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":9999}""")
        assertEquals(200, res.statusCode())
        assertContains(res.body(), "\"best\":100,")
    }
}
