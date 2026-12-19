package app.features.players

import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import java.time.Duration
import java.time.Instant
import kotlin.test.assertEquals

class PinStoreTest {
    private var clock = Instant.parse("2026-12-24T13:00:00Z")
    private val pins = PinStore().also { it.now = { clock } }

    @Test
    fun `비밀번호를 정하기 전에는 NOT_SET, 정하면 맞는 번호만 OK`() {
        assertEquals(PinCheck.NOT_SET, pins.check("p1", "1234"))
        pins.set("p1", "1234")
        assertEquals(PinCheck.WRONG, pins.check("p1", "4321"))
        assertEquals(PinCheck.OK, pins.check("p1", "1234"))
    }

    @Test
    fun `숫자 4자리가 아니면 거절`() {
        listOf(null, "123", "12345", "12a4").forEach { pin -> assertThrows<IllegalArgumentException> { pins.set("p1", pin) } }
    }

    @Test
    fun `5번 틀리면 맞는 번호도 10분 동안 LOCKED, 지나면 다시 된다`() {
        pins.set("p1", "1234")
        repeat(4) { assertEquals(PinCheck.WRONG, pins.check("p1", "0000")) }
        assertEquals(PinCheck.LOCKED, pins.check("p1", "0000"))
        assertEquals(PinCheck.LOCKED, pins.check("p1", "1234"))
        clock = clock.plus(Duration.ofMinutes(10))
        assertEquals(PinCheck.OK, pins.check("p1", "1234"))
    }
}
