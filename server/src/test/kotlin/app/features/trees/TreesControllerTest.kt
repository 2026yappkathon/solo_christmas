package app.features.trees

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
import kotlin.test.assertFalse

// 공유 메모리 상태라 다른 테스트와 겹쳐도 성립하는 것만 확인한다. 한 트리에 좋아요는 최대 1개만 준다(칭호 동점 유지).
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = ["ANTHROPIC_API_KEY="])
class TreesControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = TokenClient()

    private fun send(method: String, path: String, json: String? = null): HttpResponse<String> {
        val body = json?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()
        val request = HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, json)
            .header("Content-Type", "application/json").method(method, body).build()
        return http.send(request, HttpResponse.BodyHandlers.ofString())
    }

    private fun joinWithTree(nickname: String): String {
        val id = Regex("\"playerId\":\"(p_[0-9a-f]{8})\"")
            .find(send("POST", "/api/players", """{"nickname":"$nickname"}""").body())!!.groupValues[1]
        send("POST", "/api/scores", """{"playerId":"$id","gameId":"couple-split","score":0}""")
        send("POST", "/api/tree/$id/ornaments", """{"itemId":"snow","x":0.5,"y":0.5}""")
        return id
    }

    private fun join(nickname: String): String =
        Regex("\"playerId\":\"(p_[0-9a-f]{8})\"").find(send("POST", "/api/players", """{"nickname":"$nickname"}""").body())!!.groupValues[1]

    @Test
    fun `장식이 있는 트리만 목록에 나온다`() {
        joinWithTree("구경트리")
        join("빈트리")
        val list = send("GET", "/api/trees").body()
        assertContains(list, "\"nickname\":\"구경트리\"")
        assertContains(list, "\"name\":\"구경트리의 트리\"")
        assertFalse(list.contains("\"nickname\":\"빈트리\""))
    }

    @Test
    fun `좋아요는 한 번만 오르고 취소하면 내려간다`() {
        val owner = joinWithTree("좋아요주인")
        val fan = join("좋아요팬")
        assertContains(send("POST", "/api/trees/$owner/likes", """{"playerId":"$fan"}""").body(), "\"likes\":1,\"likedByMe\":true")
        assertContains(send("POST", "/api/trees/$owner/likes", """{"playerId":"$fan"}""").body(), "\"likes\":1")
        val body = send("GET", "/api/trees?playerId=$fan").body()
        assertContains(body, Regex("\"nickname\":\"좋아요주인\",\"tag\":\"\\d{4}\","))
        assertContains(body.replace(Regex(",\"tag\":\"\\d{4}\""), ""), "\"nickname\":\"좋아요주인\",\"name\":\"좋아요주인의 트리\",\"slots\":{\"tree\":\"fir\",\"topper\":null,\"base\":null},\"ornaments\":[{\"itemId\":\"snow\",\"x\":0.5,\"y\":0.5}],\"likes\":1,\"likedByMe\":true")
        assertContains(send("DELETE", "/api/trees/$owner/likes?playerId=$fan").body(), "\"likes\":0,\"likedByMe\":false")
    }

    @Test
    fun `내 트리에는 못 누르고 없는 사람은 404`() {
        val owner = joinWithTree("셀프좋아요")
        assertEquals(400, send("POST", "/api/trees/$owner/likes", """{"playerId":"$owner"}""").statusCode())
        assertEquals(404, send("POST", "/api/trees/p_nobody00/likes", """{"playerId":"$owner"}""").statusCode())
        assertEquals(404, send("POST", "/api/trees/$owner/likes", """{"playerId":"p_nobody00"}""").statusCode())
    }

    @Test
    fun `좋아요 최다면 트리 인기상`() {
        val owner = joinWithTree("인기트리")
        val fan = join("인기팬")
        send("POST", "/api/trees/$owner/likes", """{"playerId":"$fan"}""")
        assertContains(send("GET", "/api/awards/$owner").body(), "\"id\":\"tree-popular\"")
    }
}
