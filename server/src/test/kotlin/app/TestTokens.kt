package app

import app.features.game.TOKEN_HEADER
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse
import java.util.concurrent.ConcurrentHashMap

// 테스트가 입장·이어 하기 응답의 token 을 기억했다가 쓰기 요청에 X-Player-Token 으로 붙인다 (T45).
object TestTokens {
    private val tokens = ConcurrentHashMap<String, String>()
    private val SESSION = Regex("\"playerId\":\"(p_[0-9a-f]{8})\"[^}]*\"token\":\"([0-9a-f]{64})\"")
    private val BODY_ACTOR = Regex("\"playerId\":\"(p_[0-9a-f]{8})\"")
    private val QUERY_ACTOR = Regex("playerId=(p_[0-9a-f]{8})")
    private val PATH_ID = Regex("p_[0-9a-f]{8}")

    fun remember(body: String) {
        SESSION.find(body)?.let { tokens[it.groupValues[1]] = it.groupValues[2] }
    }

    fun tokenOf(playerId: String): String? = tokens[playerId]

    // 행위자: 본문의 playerId → 쿼리 playerId → 경로의 첫 플레이어 id.
    fun actor(path: String, body: String?): String? =
        body?.let { BODY_ACTOR.find(it)?.groupValues?.get(1) }
            ?: QUERY_ACTOR.find(path)?.groupValues?.get(1)
            ?: PATH_ID.find(path)?.value
}

fun HttpRequest.Builder.withToken(path: String, body: String?): HttpRequest.Builder {
    val token = TestTokens.actor(path, body)?.let(TestTokens::tokenOf) ?: return this
    return header(TOKEN_HEADER, token)
}

// 응답 본문에 토큰이 있으면 기억해 두는 HttpClient.
class TokenClient {
    private val http = HttpClient.newHttpClient()

    fun <T> send(request: HttpRequest, handler: HttpResponse.BodyHandler<T>): HttpResponse<T> =
        http.send(request, handler).also { response -> (response.body() as? String)?.let(TestTokens::remember) }
}
