package app.features.tree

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
class TreeControllerTest(@Value("\${local.server.port}") private val port: Int) {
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
    fun `장식 목록은 계약의 5종`() {
        assertContains(get("/api/tree/shop").body(), "{\"itemId\":\"star\",\"name\":\"별\",\"price\":100}")
    }

    @Test
    fun `포인트가 없으면 400, 게임을 하면 사서 단다`() {
        val id = join("트리꾼")
        val broke = post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.5,"y":0.5}""")
        assertEquals(400, broke.statusCode())
        assertContains(broke.body(), "포인트가 부족")

        post("/api/scores", """{"playerId":"$id","gameId":"xmas-word","score":0}""")
        val bought = post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.42,"y":0.55}""")
        assertEquals(200, bought.statusCode())
        assertContains(bought.body(), "\"ornaments\":[{\"itemId\":\"snow\",\"x\":0.42,\"y\":0.55}]")
        assertContains(bought.body(), "\"spent\":10")
    }

    @Test
    fun `없는 장식이나 0~1 밖 좌표는 400`() {
        val id = join("좌표검사")
        post("/api/scores", """{"playerId":"$id","gameId":"xmas-word","score":0}""")
        assertEquals(400, post("/api/tree/$id/ornaments", """{"itemId":"nope","x":0.5,"y":0.5}""").statusCode())
        assertEquals(400, post("/api/tree/$id/ornaments", """{"itemId":"snow","x":1.5,"y":0.5}""").statusCode())
    }
}
