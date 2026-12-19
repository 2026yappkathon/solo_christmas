package app.features.game

import java.security.MessageDigest
import java.security.SecureRandom

// 쓰기 요청을 보낸 사람이 그 플레이어 본인인지 가리는 비밀 토큰 (T45).
// playerId 는 트리 구경·공유 링크·스냅숏에 공개되므로 신원으로 쓰지 않는다.
// 토큰은 입장·이어 하기 응답에서 한 번만 주고, 서버는 해시만 둔다. 32바이트 무작위라 해시가 공개돼도 되돌릴 수 없다.
const val TOKEN_HEADER = "X-Player-Token"
private const val TOKEN_BYTES = 32

private val random = SecureRandom()

fun newPlayerToken(): String {
    val bytes = ByteArray(TOKEN_BYTES).also(random::nextBytes)
    return bytes.joinToString("") { "%02x".format(it) }
}

fun hashPlayerToken(token: String): String =
    MessageDigest.getInstance("SHA-256").digest(token.toByteArray()).joinToString("") { "%02x".format(it) }

// 상수 시간 비교 — 응답 시간으로 해시를 한 글자씩 맞혀 가지 못하게.
fun tokenMatches(token: String?, expectedHash: String): Boolean =
    token != null && MessageDigest.isEqual(hashPlayerToken(token).toByteArray(), expectedHash.toByteArray())
