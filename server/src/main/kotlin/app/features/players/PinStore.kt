package app.features.players

import org.springframework.stereotype.Service
import java.security.MessageDigest
import java.security.SecureRandom
import java.time.Duration
import java.time.Instant
import java.util.concurrent.ConcurrentHashMap

private const val PIN_LENGTH = 4
private const val SALT_BYTES = 16
// 4자리라 경우의 수가 1만 개뿐이다. 한 사람에게 5번 틀리면 10분 동안 이어 하기를 막아 맞혀 보기를 늦춘다.
private const val MAX_FAILED_ATTEMPTS = 5
internal val LOCK_DURATION: Duration = Duration.ofMinutes(10)

enum class PinCheck { OK, WRONG, LOCKED, NOT_SET }

// 이어 하기 비밀번호. 평문은 저장하지 않고 사람마다 다른 솔트를 붙인 SHA-256 만 둔다. 서버 메모리에만 있다.
@Service
class PinStore {
    private class Saved(val salt: ByteArray, val hash: ByteArray)
    private class Failures(val count: Int, val lockedUntil: Instant?)

    private val pins = ConcurrentHashMap<String, Saved>()
    private val failures = ConcurrentHashMap<String, Failures>()
    private val random = SecureRandom()
    internal var now: () -> Instant = Instant::now

    fun hasPin(playerId: String) = pins.containsKey(playerId)

    fun set(playerId: String, pin: String?) {
        require(pin != null && pin.length == PIN_LENGTH && pin.all { it in '0'..'9' }) { "비밀번호는 숫자 ${PIN_LENGTH}자리로 정해 주세요" }
        val salt = ByteArray(SALT_BYTES).also(random::nextBytes)
        pins[playerId] = Saved(salt, hash(salt, pin))
        failures.remove(playerId)
    }

    @Synchronized
    fun check(playerId: String, pin: String?): PinCheck {
        val saved = pins[playerId] ?: return PinCheck.NOT_SET
        val failed = failures[playerId]
        if (failed?.lockedUntil != null && now().isBefore(failed.lockedUntil)) return PinCheck.LOCKED
        if (pin != null && MessageDigest.isEqual(saved.hash, hash(saved.salt, pin))) {
            failures.remove(playerId)
            return PinCheck.OK
        }
        val count = (if (failed?.lockedUntil != null) 0 else failed?.count ?: 0) + 1
        val locked = count >= MAX_FAILED_ATTEMPTS
        failures[playerId] = Failures(if (locked) 0 else count, if (locked) now().plus(LOCK_DURATION) else null)
        return if (locked) PinCheck.LOCKED else PinCheck.WRONG
    }

    private fun hash(salt: ByteArray, pin: String): ByteArray =
        MessageDigest.getInstance("SHA-256").apply { update(salt) }.digest(pin.toByteArray())
}
