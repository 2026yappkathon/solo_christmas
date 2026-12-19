package app.features.friends

import app.TokenClient
import app.withToken
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Value
import org.springframework.boot.test.context.SpringBootTest
import java.net.URI
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import kotlin.test.assertContains
import kotlin.test.assertEquals
import kotlin.test.assertFalse

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FriendsControllerTest(@Value("\${local.server.port}") private val port: Int) {
    private val http = TokenClient()

    // 입장 때 받은 토큰을 쓰기 요청에 붙인다 (T45). withToken = false 면 토큰 없이 보낸다.
    private fun send(method: String, path: String, json: String? = null, withToken: Boolean = true): HttpResponse<String> =
        http.send(
            HttpRequest.newBuilder(URI("http://localhost:$port$path"))
                .header("Content-Type", "application/json")
                .let { if (withToken) it.withToken(path, json) else it }
                .method(method, json?.let { HttpRequest.BodyPublishers.ofString(it) } ?: HttpRequest.BodyPublishers.noBody()).build(),
            HttpResponse.BodyHandlers.ofString(),
        )

    private data class Joined(val id: String, val tag: String)

    private fun join(nickname: String): Joined {
        val body = send("POST", "/api/players", """{"nickname":"$nickname"}""").body()
        return Joined(
            Regex("\"playerId\":\"(p_[0-9a-f]{8})\"").find(body)!!.groupValues[1],
            Regex("\"tag\":\"(\\d{4})\"").find(body)!!.groupValues[1],
        )
    }

    @Test
    // 점수는 낮게 낸다 — 공유 메모리라 높은 점수는 다른 테스트 참가자의 등수(포인트)를 밀어낸다.
    fun `닉네임#번호로 맺으면 서로 친구 목록에 점수·트리와 함께 보인다`() {
        val me = join("친구A")
        val other = join("친구B")
        send("POST", "/api/scores", """{"playerId":"${other.id}","gameId":"couple-split","score":1}""")

        val added = send("POST", "/api/friends", """{"playerId":"${me.id}","nickname":"친구B","tag":"#${other.tag}"}""")
        assertEquals(200, added.statusCode())
        assertContains(added.body(), "\"nickname\":\"친구B\",\"tag\":\"${other.tag}\",\"treeName\":\"친구B의 트리\"")
        assertContains(added.body(), "{\"gameId\":\"couple-split\",\"title\":\"커플 갈라놓기\",\"best\":1,")
        assertContains(send("GET", "/api/friends/${other.id}").body(), "\"playerId\":\"${me.id}\"")
    }

    @Test
    fun `없는 닉네임#번호는 404, 나 자신과 데모 참가자는 400, 토큰 없이 남의 id 로 맺으면 401`() {
        val me = join("혼자")
        val other = join("남남")
        assertEquals(401, send("POST", "/api/friends/invite", """{"playerId":"${me.id}","inviterId":"${other.id}"}""", withToken = false).statusCode())
        assertEquals(404, send("POST", "/api/friends", """{"playerId":"${me.id}","nickname":"없는사람","tag":"0000"}""").statusCode())
        assertEquals(400, send("POST", "/api/friends", """{"playerId":"${me.id}","nickname":"혼자","tag":"${me.tag}"}""").statusCode())
        val demo = Regex("\"playerId\":\"(p_[0-9a-f]{8})\",\"nickname\":\"루돌프\"").find(send("GET", "/api/trees").body())!!.groupValues[1]
        assertEquals(400, send("POST", "/api/friends/invite", """{"playerId":"${me.id}","inviterId":"$demo"}""").statusCode())
    }

    @Test
    fun `초대 링크로 맺고, 친구 순위는 나와 친구만 1위부터 다시 센다`() {
        val inviter = join("초대한")
        val guest = join("초대받은")
        assertEquals(200, send("POST", "/api/friends/invite", """{"playerId":"${guest.id}","inviterId":"${inviter.id}"}""").statusCode())
        send("POST", "/api/scores", """{"playerId":"${inviter.id}","gameId":"santa-map","score":3}""")
        send("POST", "/api/scores", """{"playerId":"${guest.id}","gameId":"santa-map","score":2}""")

        val body = send("GET", "/api/rankings/santa-map?playerId=${guest.id}&scope=friends").body()
        assertContains(body, "\"top\":[{\"rank\":1,\"nickname\":\"초대한\"")
        assertContains(body, "\"me\":{\"rank\":2,\"nickname\":\"초대받은\"")
        assertContains(body, "\"scope\":\"friends\"")
        assertFalse(body.contains("루돌프"), "친구 순위에는 친구가 아닌 사람이 없다")

        send("DELETE", "/api/friends/${guest.id}/${inviter.id}")
        assertFalse(send("GET", "/api/friends/${inviter.id}").body().contains(guest.id), "끊으면 양쪽에서 사라진다")
    }
}
