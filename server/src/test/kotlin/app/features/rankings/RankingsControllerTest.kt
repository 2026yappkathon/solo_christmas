package app.features.rankings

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
import kotlin.test.assertTrue

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class RankingsControllerTest(@Value("\${local.server.port}") private val port: Int) {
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
    fun `높은 점수순, 같은 점수면 먼저 낸 사람이 앞서고 me 가 붙는다`() {
        val first = join("랭킹A")
        val second = join("랭킹B")
        val third = join("랭킹C")
        // 점수는 최대 점수(10)에서 잘리므로 범위 안 값으로 순서를 만든다. 다른 테스트의 기록과 섞여도 셋의 상대 순서만 본다.
        post("/api/scores", """{"playerId":"$first","gameId":"santa-map","score":10}""")
        post("/api/scores", """{"playerId":"$third","gameId":"santa-map","score":9}""")
        post("/api/scores", """{"playerId":"$second","gameId":"santa-map","score":10}""")

        val res = get("/api/rankings/santa-map?playerId=$third")
        assertEquals(200, res.statusCode())
        val body = res.body()
        val order = listOf("랭킹A", "랭킹B", "랭킹C").map { body.indexOf("\"nickname\":\"$it\"") }
        assertTrue(order.all { it >= 0 } && order == order.sorted(), "A(10, 먼저) → B(10, 나중) → C(9) 순이어야 한다: $body")
        assertContains(body, Regex("\"me\":\\{\"rank\":\\d+,\"nickname\":\"랭킹C\",\"tag\":\"\\d{4}\",\"best\":9}"))
    }

    @Test
    fun `above 는 내 바로 위 한 사람, 내가 1위면 null`() {
        val low = join("위아래A")
        val high = join("위아래B")
        post("/api/scores", """{"playerId":"$low","gameId":"solo-find","score":3}""")
        post("/api/scores", """{"playerId":"$high","gameId":"solo-find","score":100}""")

        val lowBody = get("/api/rankings/solo-find?playerId=$low").body()
        val lowRank = Regex("\"me\":\\{\"rank\":(\\d+)").find(lowBody)!!.groupValues[1].toInt()
        assertContains(lowBody, Regex("\"above\":\\{\"rank\":${lowRank - 1},"))

        // 100 점 만점을 먼저 낸 다른 테스트 참가자가 없으면 1위 → above 는 null
        val highBody = get("/api/rankings/solo-find?playerId=$high").body()
        if (highBody.contains("\"me\":{\"rank\":1,")) assertContains(highBody, "\"above\":null")
        assertContains(get("/api/rankings/solo-find").body(), "\"above\":null")
    }

    @Test
    fun `없는 게임 순위는 400`() {
        assertEquals(400, get("/api/rankings/nope").statusCode())
    }
}
