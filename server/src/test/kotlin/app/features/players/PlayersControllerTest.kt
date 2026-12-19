package app.features.players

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
import kotlin.test.assertNotEquals

// 공유 메모리 상태라 테스트끼리 서로 다른 게임·아주 큰 점수를 써서 순위가 겹치지 않게 한다.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class PlayersControllerTest(@Value("\${local.server.port}") private val port: Int) {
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

    private fun put(path: String, json: String): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path")).withToken(path, json)
                .header("Content-Type", "application/json")
                .PUT(HttpRequest.BodyPublishers.ofString(json)).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    private fun tagOf(body: String) = Regex("\"tag\":\"(\\d{4})\"").find(body)!!.groupValues[1]

    @Test
    fun `비밀번호를 정하면 닉네임#번호와 비밀번호로 같은 playerId 로 이어 한다`() {
        val id = join("이어하기")
        val tag = tagOf(get("/api/players/$id").body())
        assertContains(get("/api/players/$id").body(), "\"hasPin\":false")
        assertEquals(401, post("/api/players/resume", """{"nickname":"이어하기","tag":"$tag","pin":"1234"}""").statusCode(), "비밀번호를 정하기 전에는 이어 할 수 없다")

        assertEquals(400, put("/api/players/$id/pin", """{"pin":"12"}""").statusCode())
        assertEquals(200, put("/api/players/$id/pin", """{"pin":"1234"}""").statusCode())
        assertContains(get("/api/players/$id").body(), "\"hasPin\":true")
        assertFalse(get("/api/players/$id").body().contains("1234"), "비밀번호는 응답에 나오지 않는다")

        val resumed = post("/api/players/resume", """{"nickname":"이어하기","tag":"#$tag","pin":"1234"}""")
        assertEquals(200, resumed.statusCode())
        assertContains(resumed.body(), "\"playerId\":\"$id\"")
        assertEquals(401, post("/api/players/resume", """{"nickname":"이어하기","tag":"$tag","pin":"9999"}""").statusCode())
    }

    @Test
    fun `5번 틀리면 맞는 비밀번호도 429`() {
        val id = join("잠금확인")
        val tag = tagOf(get("/api/players/$id").body())
        put("/api/players/$id/pin", """{"pin":"5678"}""")
        repeat(4) { assertEquals(401, post("/api/players/resume", """{"nickname":"잠금확인","tag":"$tag","pin":"0000"}""").statusCode()) }
        assertEquals(429, post("/api/players/resume", """{"nickname":"잠금확인","tag":"$tag","pin":"0000"}""").statusCode())
        assertEquals(429, post("/api/players/resume", """{"nickname":"잠금확인","tag":"$tag","pin":"5678"}""").statusCode())
    }

    @Test
    fun `닉네임을 바꾸면 새 닉네임과 번호로 보이고 금칙어는 400`() {
        val id = join("옛이름")
        val renamed = put("/api/players/$id/nickname", """{"nickname":"  새이름 "}""")
        assertEquals(200, renamed.statusCode())
        assertContains(renamed.body(), "\"nickname\":\"새이름\"")
        assertContains(get("/api/players/$id").body(), "\"tag\":\"${tagOf(renamed.body())}\"")
        assertEquals(400, put("/api/players/$id/nickname", """{"nickname":"관리자"}""").statusCode())
        assertEquals(404, put("/api/players/p_00000000/nickname", """{"nickname":"누구"}""").statusCode())
    }

    @Test
    fun `스냅숏(공개 저장)에는 바뀐 닉네임·번호는 들어가고 비밀번호 흔적은 없다`() {
        val id = join("스냅숏전")
        val renamed = put("/api/players/$id/nickname", """{"nickname":"스냅숏후"}""").body()
        put("/api/players/$id/pin", """{"pin":"7391"}""")
        val snapshot = get("/api/snapshot").body().lowercase()
        assertContains(snapshot, "\"nickname\":\"스냅숏후\",\"tag\":\"${tagOf(renamed)}\"")
        // 쓰기 토큰 해시(tokenHash)는 들어가도 된다 — 32바이트 무작위라 되돌릴 수 없다 (T45). 비밀번호는 4자리라 해시도 빼야 한다.
        listOf("pin", "salt", "7391").forEach { assertFalse(snapshot.contains(it), "스냅숏에 $it 가 있으면 안 된다") }
    }

    private fun send(method: String, path: String, json: String?): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path"))
                .header("Content-Type", "application/json")
                .method(method, json?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    @Test
    fun `깨진 JSON·숫자 자리에 글자는 400, 내부 메시지를 내보내지 않는다`() {
        val broken = send("POST", "/api/players", "{nickname:")
        assertEquals(400, broken.statusCode())
        assertEquals("{\"error\":\"요청 형식이 올바르지 않습니다\"}", broken.body())
        val id = join("형식검사")
        assertEquals(400, send("PATCH", "/api/tree/$id/ornaments/abc", """{"x":0.5,"y":0.5}""").statusCode())
    }

    @Test
    fun `지원하지 않는 요청 방식은 405`() {
        assertEquals(405, send("DELETE", "/api/players", null).statusCode())
    }

    @Test
    fun `없는 플레이어는 404`() {
        assertEquals(404, get("/api/players/p_00000000").statusCode())
    }
}
