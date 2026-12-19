package app.features.schedule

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
class ScheduleControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = TokenClient()

    private fun get(path: String): HttpResponse<String> =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, null).build(), HttpResponse.BodyHandlers.ofString())

    @Test
    fun `데모 모드면 게임 5개와 트리가 모두 열려 있다`() {
        val body = get("/api/schedule").body()
        assertContains(body, "\"demoMode\":true")
        assertContains(body, "{\"gameId\":\"couple-catch\",\"title\":\"커플 잡기\",\"opensAt\":\"2026-12-24T17:00:00+09:00\",\"open\":true,\"maxScore\":40}")
        assertContains(body, "\"gameId\":\"santa-map\"")
        assertContains(body, "\"tree\":{\"opensAt\":\"2026-12-24T22:00:00+09:00\",\"open\":true,\"closesAt\":\"2026-12-25T00:00:00+09:00\",\"closed\":false}")
        assertEquals(5, Regex("\"gameId\"").findAll(body).count())
    }
}
