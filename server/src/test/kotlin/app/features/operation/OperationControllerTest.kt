package app.features.operation

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertContains
import kotlin.test.assertEquals
import kotlin.test.assertTrue

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class OperationControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = HttpClient.newHttpClient()

    private fun get(path: String) =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).build(), HttpResponse.BodyHandlers.ofString())

    private fun post(path: String, json: String) = http.send(
        HttpRequest.newBuilder(URI("http://localhost:$port$path")).header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(json)).build(),
        HttpResponse.BodyHandlers.ofString(),
    )

    private fun couples(): Long = Regex("\"couples\":(\\d+)").find(get("/api/operation").body())!!.groupValues[1].toLong()

    @Test
    fun `한 판 점수만큼 지옥 보낸 커플 수가 늘고, 최고 점수가 아니어도 판마다 더한다`() {
        val joined = post("/api/players", """{"nickname":"작전"}""").body()
        val id = Regex("\"playerId\":\"(p_[0-9a-f]{8})\"").find(joined)!!.groupValues[1]
        val token = Regex("\"token\":\"([^\"]+)\"").find(joined)?.groupValues?.get(1)
        fun score(n: Int) = http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port/api/scores")).header("Content-Type", "application/json")
                .apply { if (token != null) header("X-Player-Token", token) }
                .POST(HttpRequest.BodyPublishers.ofString("""{"playerId":"$id","gameId":"couple-split","score":$n}""")).build(),
            HttpResponse.BodyHandlers.ofString(),
        )
        val before = couples()
        assertEquals(200, score(40).statusCode())
        assertEquals(200, score(10).statusCode()) // 최고 점수(40)보다 낮아도 더한다
        assertTrue(couples() >= before + 50, "50 이상 늘어야 한다")
    }

    @Test
    fun `단계는 3개이고 마지막은 크리스마스 탈환`() {
        val body = get("/api/operation").body()
        assertContains(body, "\"title\":\"커플석에 눈폭탄\"")
        assertContains(body, "{\"goal\":30000,\"title\":\"크리스마스 탈환\",\"reached\":")
    }
}
