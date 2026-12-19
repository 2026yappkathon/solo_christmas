package app.features.health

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

// 계약 테스트: docs/contract.md 의 응답 모양을 지키는지 본다.
// 새 API 를 만들면 이 파일을 복사해 응답의 필수 필드만 확인한다 (해커톤이라 그 이상은 쓰지 않는다).
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class HealthControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = TokenClient()

    private fun get(path: String): HttpResponse<String> =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, null).build(), HttpResponse.BodyHandlers.ofString())

    @Test
    fun `GET api health 는 ok 와 time 을 준다`() {
        val res = get("/api/health")
        assertEquals(200, res.statusCode())
        assertContains(res.body(), "\"ok\":true")
        assertContains(res.body(), "\"time\":\"")
    }

    @Test
    fun `없는 API 는 JSON 404`() {
        val res = get("/api/nope")
        assertEquals(404, res.statusCode())
        assertContains(res.body(), "없는 API")
    }
}
