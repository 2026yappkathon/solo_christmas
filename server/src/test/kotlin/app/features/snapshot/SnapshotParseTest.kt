package app.features.snapshot

import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import tools.jackson.databind.json.JsonMapper
import tools.jackson.module.kotlin.KotlinModule
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class SnapshotParseTest {
    private val mapper = JsonMapper.builder().addModule(KotlinModule.Builder().build()).build()

    @Test
    fun `필드가 빠진 옛 사본도 기본값으로 읽는다`() {
        val old = """{"version":1,"game":{"order":7,"players":[{"playerId":"p_1","nickname":"옛솔로","tag":"0001"}]}}"""
        val snapshot = parseSnapshot(mapper, "test", old)
        assertEquals(7, snapshot.game.order)
        val player = snapshot.game.players.single()
        assertEquals("옛솔로", player.nickname)
        assertTrue(player.ornaments.isEmpty() && player.bests.isEmpty() && player.treeName == null)
    }

    @Test
    fun `받았는데 못 읽으면 기동을 멈추도록 예외를 올린다`() {
        assertThrows<IllegalStateException> { parseSnapshot(mapper, "test", "<html>점검 중</html>") }
    }
}
