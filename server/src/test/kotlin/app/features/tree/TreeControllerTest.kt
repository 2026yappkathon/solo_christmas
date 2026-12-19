package app.features.tree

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
class TreeControllerTest(@Value("\${local.server.port}") private val port: Int) {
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
    fun `상점 목록은 종류를 함께 준다`() {
        val shop = get("/api/tree/shop").body()
        assertContains(shop, "{\"itemId\":\"star\",\"name\":\"별\",\"price\":100,\"kind\":\"topper\"}")
        assertContains(shop, "{\"itemId\":\"fir\",\"name\":\"기본 전나무\",\"price\":0,\"kind\":\"tree\"}")
        assertContains(shop, "{\"itemId\":\"ball\",\"name\":\"오너먼트\",\"price\":20,\"kind\":\"ornament\"}")
    }

    @Test
    fun `포인트가 없으면 400, 게임을 하면 사서 단다`() {
        val id = join("트리꾼")
        val broke = post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.5,"y":0.5}""")
        assertEquals(400, broke.statusCode())
        assertContains(broke.body(), "포인트가 부족")

        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":0}""")
        val bought = post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.42,"y":0.55}""")
        assertEquals(200, bought.statusCode())
        assertContains(bought.body(), "\"ornaments\":[{\"itemId\":\"snow\",\"x\":0.42,\"y\":0.55}]")
        assertContains(bought.body(), "\"spent\":10")
    }

    @Test
    fun `없는 장식이나 0~1 밖 좌표는 400`() {
        val id = join("좌표검사")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":0}""")
        assertEquals(400, post("/api/tree/$id/ornaments", """{"itemId":"nope","x":0.5,"y":0.5}""").statusCode())
        assertEquals(400, post("/api/tree/$id/ornaments", """{"itemId":"snow","x":1.5,"y":0.5}""").statusCode())
    }

    private fun delete(path: String): HttpResponse<String> =
        http.send(HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, null).DELETE().build(), HttpResponse.BodyHandlers.ofString())

    @Test
    fun `상점에서 사면 포인트가 줄고 보관함에 담긴다, 보관함 장식은 포인트 없이 단다`() {
        val id = join("상점손님")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":0}""")
        val bought = post("/api/tree/$id/purchases", """{"itemId":"snow"}""")
        assertEquals(200, bought.statusCode())
        assertContains(bought.body(), "\"inventory\":{\"snow\":1}")
        assertContains(bought.body(), "\"spent\":10")

        val placed = post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.5,"y":0.5}""")
        assertContains(placed.body(), "\"inventory\":{}")
        assertContains(placed.body(), "\"spent\":10")
    }

    @Test
    fun `떼면 보관함으로 돌아가고 환불은 없다`() {
        val id = join("떼기손님")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":0}""")
        post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.5,"y":0.5}""")
        val removed = delete("/api/tree/$id/ornaments/0")
        assertEquals(200, removed.statusCode())
        assertContains(removed.body(), "\"ornaments\":[]")
        assertContains(removed.body(), "\"inventory\":{\"snow\":1}")
        assertContains(removed.body(), "\"spent\":10")
        assertEquals(400, delete("/api/tree/$id/ornaments/5").statusCode())
    }

    @Test
    fun `포인트가 모자라면 살 수 없다`() {
        val id = join("빈지갑")
        val broke = post("/api/tree/$id/purchases", """{"itemId":"star"}""")
        assertEquals(400, broke.statusCode())
        assertContains(broke.body(), "포인트가 부족")
    }

    private fun patch(path: String, json: String): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, json).header("Content-Type", "application/json")
                .method("PATCH", HttpRequest.BodyPublishers.ofString(json)).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    @Test
    fun `단 장식은 위치만 옮긴다, 포인트는 그대로`() {
        val id = join("옮기기손님")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":0}""")
        post("/api/tree/$id/ornaments", """{"itemId":"snow","x":0.5,"y":0.5}""")
        val moved = patch("/api/tree/$id/ornaments/0", """{"x":0.25,"y":0.75}""")
        assertEquals(200, moved.statusCode())
        assertContains(moved.body(), "\"ornaments\":[{\"itemId\":\"snow\",\"x\":0.25,\"y\":0.75}]")
        assertContains(moved.body(), "\"spent\":10")
        assertEquals(400, patch("/api/tree/$id/ornaments/0", """{"x":1.5,"y":0.5}""").statusCode())
        assertEquals(400, patch("/api/tree/$id/ornaments/9", """{"x":0.5,"y":0.5}""").statusCode())
    }

    private fun put(path: String, json: String): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, json).header("Content-Type", "application/json")
                .PUT(HttpRequest.BodyPublishers.ofString(json)).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    @Test
    fun `처음엔 기본 전나무, 고정 자리는 비어 있다`() {
        val id = join("새트리")
        assertContains(get("/api/tree/$id").body(), "\"slots\":{\"tree\":\"fir\",\"topper\":null,\"base\":null}")
        assertContains(get("/api/tree/$id").body(), "\"owned\":[\"fir\"]")
    }

    @Test
    fun `꼭대기는 사서 갈아 끼우고 비울 수 있다, 같은 걸 두 번 사지는 않는다`() {
        val id = join("꼭대기손님")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":100}""")
        assertEquals(400, put("/api/tree/$id/slots/topper", """{"itemId":"bow"}""").statusCode())

        val bought = post("/api/tree/$id/purchases", """{"itemId":"bow"}""")
        assertContains(bought.body(), "\"owned\":[\"fir\",\"bow\"]")
        assertContains(bought.body(), "\"inventory\":{}")
        assertEquals(400, post("/api/tree/$id/purchases", """{"itemId":"bow"}""").statusCode())

        assertContains(put("/api/tree/$id/slots/topper", """{"itemId":"bow"}""").body(), "\"topper\":\"bow\"")
        assertContains(put("/api/tree/$id/slots/topper", """{"itemId":null}""").body(), "\"topper\":null")
        assertContains(get("/api/tree/$id").body(), "\"spent\":40")
    }

    @Test
    fun `종류가 안 맞으면 400 — 꼭대기에 나무, 자유 장식으로 꼭대기 장식, 나무 비우기`() {
        val id = join("종류검사")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":100}""")
        post("/api/tree/$id/purchases", """{"itemId":"bow"}""")
        assertEquals(400, put("/api/tree/$id/slots/topper", """{"itemId":"fir"}""").statusCode())
        assertEquals(400, post("/api/tree/$id/ornaments", """{"itemId":"bow","x":0.5,"y":0.5}""").statusCode())
        assertEquals(400, put("/api/tree/$id/slots/tree", """{"itemId":null}""").statusCode())
        assertEquals(400, put("/api/tree/$id/slots/roof", """{"itemId":"bow"}""").statusCode())
    }

    @Test
    fun `나무를 사서 바꾼다`() {
        val id = join("나무손님")
        post("/api/scores", """{"playerId":"$id","gameId":"couple-split","score":100}""")
        post("/api/tree/$id/purchases", """{"itemId":"snowy"}""")
        assertContains(put("/api/tree/$id/slots/tree", """{"itemId":"snowy"}""").body(), "\"tree\":\"snowy\"")
    }

    @Test
    fun `트리 이름은 처음엔 닉네임의 트리, 지으면 바뀌고 비우면 돌아간다`() {
        val id = join("이름짓기")
        assertContains(get("/api/tree/$id").body(), "\"name\":\"이름짓기의 트리\"")

        val named = put("/api/tree/$id/name", """{"name":"  혼자서도 반짝  "}""")
        assertEquals(200, named.statusCode())
        assertContains(named.body(), "\"name\":\"혼자서도 반짝\"")
        assertContains(get("/api/tree/$id").body(), "\"name\":\"혼자서도 반짝\"")

        assertContains(put("/api/tree/$id/name", """{"name":"   "}""").body(), "\"name\":\"이름짓기의 트리\"")
    }

    @Test
    fun `트리 이름은 16자까지, 넘으면 400`() {
        val id = join("긴이름")
        assertEquals(200, put("/api/tree/$id/name", """{"name":"${"가".repeat(16)}"}""").statusCode())
        val tooLong = put("/api/tree/$id/name", """{"name":"${"가".repeat(17)}"}""")
        assertEquals(400, tooLong.statusCode())
        assertContains(tooLong.body(), "16자")
    }
}
