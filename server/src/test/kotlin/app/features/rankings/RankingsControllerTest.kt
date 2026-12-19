package app.features.rankings

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertContains
import kotlin.test.assertEquals

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class RankingsControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = HttpClient.newHttpClient()

    private fun get(path: String): HttpResponse<String> =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).build(), HttpResponse.BodyHandlers.ofString())

    private fun post(path: String, json: String): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json)).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    private fun join(nickname: String): String =
        Regex("\"playerId\":\"(p_[0-9a-f]{8})\"").find(post("/api/players", """{"nickname":"$nickname"}""").body())!!.groupValues[1]

    @Test
    fun `높은 점수순, 같은 점수면 먼저 낸 사람이 앞서고 me 가 붙는다`() {
        val first = join("랭킹A")
        val second = join("랭킹B")
        val third = join("랭킹C")
        post("/api/scores", """{"playerId":"$first","gameId":"santa-map","score":500000}""")
        post("/api/scores", """{"playerId":"$third","gameId":"santa-map","score":400000}""")
        post("/api/scores", """{"playerId":"$second","gameId":"santa-map","score":500000}""")

        val res = get("/api/rankings/santa-map?playerId=$third")
        assertEquals(200, res.statusCode())
        assertContains(res.body(), "\"top\":[{\"rank\":1,\"nickname\":\"랭킹A\",\"best\":500000},{\"rank\":2,\"nickname\":\"랭킹B\",\"best\":500000},{\"rank\":3,\"nickname\":\"랭킹C\",\"best\":400000}")
        assertContains(res.body(), "\"me\":{\"rank\":3,\"nickname\":\"랭킹C\",\"best\":400000}")
    }

    @Test
    fun `없는 게임 순위는 400`() {
        assertEquals(400, get("/api/rankings/nope").statusCode())
    }
}
