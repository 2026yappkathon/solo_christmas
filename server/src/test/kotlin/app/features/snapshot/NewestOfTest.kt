package app.features.snapshot

import app.features.game.GameState
import org.junit.jupiter.api.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class NewestOfTest {
    private fun snap(order: Long, version: Int = SNAPSHOT_VERSION, takenAt: String = "t") =
        Snapshot(version, takenAt, GameState(order, emptyList()), emptyMap())

    @Test
    fun `늦게 찍혔어도 순번이 작으면 고르지 않는다`() {
        val restored = snap(120, takenAt = "13:00")
        val freshSeedOnly = snap(30, takenAt = "13:05")
        assertEquals(restored, newestOf(listOf(freshSeedOnly, restored)))
    }

    @Test
    fun `모르는 버전만 있거나 하나도 없으면 null`() {
        assertNull(newestOf(listOf(snap(500, version = 99))))
        assertNull(newestOf(emptyList()))
    }
}
