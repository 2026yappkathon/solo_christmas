package app.features.players

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertContains
import kotlin.test.assertEquals
import kotlin.test.assertNotEquals

// 공유 메모리 상태라 테스트끼리 서로 다른 게임·아주 큰 점수를 써서 순위가 겹치지 않게 한다.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class PlayersControllerTest(@Value("\${local.server.port}") private val port: Int) {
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
    fun `입장 후 1위 점수를 내면 포인트는 참여 50 + 환산 100 + 1위 50`() {
        val id = join("  솔로산타  ")
        val score = post("/api/scores", """{"playerId":"$id","gameId":"solo-find","score":100}""")
        assertEquals(200, score.statusCode())
        assertContains(score.body(), "\"isNewBest\":true")
        assertContains(score.body(), "\"rank\":1")
        assertContains(score.body(), "\"gamePoints\":200")

        val state = get("/api/players/$id")
        assertEquals(200, state.statusCode())
        assertContains(state.body(), "\"nickname\":\"솔로산타\"")
        assertContains(state.body(), "\"points\":{\"total\":200,\"spent\":0,\"available\":200}")
        assertContains(state.body(), "{\"gameId\":\"solo-find\",\"best\":100,\"rank\":1,\"points\":200}")
    }

    @Test
    fun `닉네임이 비었거나 12자를 넘으면 400`() {
        assertEquals(400, post("/api/players", """{"nickname":"   "}""").statusCode())
        assertEquals(400, post("/api/players", """{"nickname":"열세글자닉네임입니다요요요"}""").statusCode())
    }

    @Test
    fun `같은 닉네임도 입장되고 서로 다른 4자리 tag 를 받는다`() {
        val tagOf = { body: String -> Regex("\"tag\":\"(\\d{4})\"").find(body)!!.groupValues[1] }
        val first = post("/api/players", """{"nickname":"겹치는이름"}""")
        val second = post("/api/players", """{"nickname":"겹치는이름"}""")
        assertEquals(200, first.statusCode())
        assertEquals(200, second.statusCode())
        assertNotEquals(tagOf(first.body()), tagOf(second.body()))
    }

    @Test
    fun `욕설·운영자 사칭 닉네임은 띄어 써도 400`() {
        assertEquals(400, post("/api/players", """{"nickname":"씨 발"}""").statusCode())
        assertEquals(400, post("/api/players", """{"nickname":"운영자"}""").statusCode())
        assertEquals(400, post("/api/players", """{"nickname":"F.U.C.K"}""").statusCode())
    }

    @Test
    fun `없는 플레이어는 404`() {
        assertEquals(404, get("/api/players/p_00000000").statusCode())
    }
}
