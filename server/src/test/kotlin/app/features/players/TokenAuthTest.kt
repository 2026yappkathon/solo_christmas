package app.features.players

import app.features.game.GameStore
import app.features.game.TOKEN_HEADER
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertDoesNotThrow
import org.junit.jupiter.api.assertThrows
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.web.server.ResponseStatusException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertEquals

// 쓰기 요청 토큰 (T45). 헤더를 직접 다루려고 자동으로 토큰을 붙이는 TokenClient 를 쓰지 않는다.
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class TokenAuthTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = HttpClient.newHttpClient()
    private val session = Regex("\"playerId\":\"(p_[0-9a-f]{8})\".*\"token\":\"([0-9a-f]{64})\"")

    private fun send(method: String, path: String, json: String, token: String? = null): HttpResponse<String> {
        val builder = HttpRequest.newBuilder(URI("http://localhost:$port$path"))
            .header("Content-Type", "application/json")
            .method(method, HttpRequest.BodyPublishers.ofString(json))
        token?.let { builder.header(TOKEN_HEADER, it) }
        return http.send(builder.build(), HttpResponse.BodyHandlers.ofString())
    }

    private fun join(nickname: String): Pair<String, String> {
        val (id, token) = session.find(send("POST", "/api/players", """{"nickname":"$nickname"}""").body())!!.destructured
        return id to token
    }

    @Test
    fun `토큰이 없거나 남의 토큰이면 쓰기는 401, 내 토큰이면 된다`() {
        val (me, myToken) = join("토큰주인")
        val (_, otherToken) = join("토큰남")
        val score = """{"playerId":"$me","gameId":"couple-split","score":3}"""
        assertEquals(401, send("POST", "/api/scores", score).statusCode())
        assertEquals(401, send("POST", "/api/scores", score, otherToken).statusCode())
        assertEquals(401, send("PUT", "/api/players/$me/pin", """{"pin":"1111"}""", otherToken).statusCode())
        assertEquals(401, send("PUT", "/api/tree/$me/name", """{"name":"뺏은 트리"}""").statusCode())
        assertEquals(200, send("POST", "/api/scores", score, myToken).statusCode())
        assertEquals(200, send("PUT", "/api/tree/$me/name", """{"name":"내 트리"}""", myToken).statusCode())
    }

    @Test
    fun `이어 하기는 새 토큰을 주고 예전 기기의 토큰은 401`() {
        val (id, oldToken) = join("기기옮김")
        assertEquals(200, send("PUT", "/api/players/$id/pin", """{"pin":"2468"}""", oldToken).statusCode())
        val tag = Regex("\"tag\":\"(\\d{4})\"").find(send("PUT", "/api/players/$id/nickname", """{"nickname":"기기옮김"}""", oldToken).body())!!.groupValues[1]
        val resumed = send("POST", "/api/players/resume", """{"nickname":"기기옮김","tag":"$tag","pin":"2468"}""")
        val newToken = session.find(resumed.body())!!.groupValues[2]
        assertEquals(401, send("PUT", "/api/tree/$id/name", """{"name":"옛 기기"}""", oldToken).statusCode())
        assertEquals(200, send("PUT", "/api/tree/$id/name", """{"name":"새 기기"}""", newToken).statusCode())
    }

    @Test
    fun `토큰이 없던 참가자(도입 전 스냅숏·데모)는 토큰 없이 허용하고, 스냅숏 왕복 뒤에도 토큰은 유효하다`() {
        val store = GameStore(demoMode = false)
        val legacy = store.join("옛참가자").playerId
        assertDoesNotThrow { store.requireToken(legacy, null) }

        val id = store.join("왕복").playerId
        val token = store.issueToken(id)
        val restored = GameStore(demoMode = false).apply { importState(store.exportState()) }
        assertDoesNotThrow { restored.requireToken(id, token) }
        assertThrows<ResponseStatusException> { restored.requireToken(id, "0".repeat(64)) }
        assertThrows<ResponseStatusException> { restored.requireToken(id, null) }
    }
}
