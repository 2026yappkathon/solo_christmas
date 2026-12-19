package app.features.game

import org.junit.jupiter.api.Test
import java.time.Duration
import kotlin.test.assertContains
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

// 트리 시간이 끝나면(12/25 00:00) 트리를 바꾸는 모든 동작이 막힌다. 데모 모드는 늘 열려 있다.
class TreeClosingTest {
    private fun storeAt(demoMode: Boolean, offset: Duration) = GameStore(demoMode).also { store ->
        store.now = { TREE_CLOSES_AT.plus(offset) }
    }

    private fun assertClosed(block: () -> Unit) {
        val error = assertFailsWith<IllegalArgumentException> { block() }
        assertContains(error.message.orEmpty(), "트리 꾸미기가 끝났습니다")
    }

    @Test
    fun `끝난 뒤에는 사기·달기·옮기기·떼기·끼우기·이름 짓기가 모두 막힌다`() {
        val store = storeAt(demoMode = false, offset = Duration.ofMinutes(-1))
        val id = store.join("마감직전").playerId
        store.submit(id, store.game("couple-split"), 6)
        store.buy(id, "bow")
        store.addOrnament(id, "snow", 0.5, 0.5)

        store.now = { TREE_CLOSES_AT }
        assertClosed { store.buy(id, "ball") }
        assertClosed { store.addOrnament(id, "snow", 0.4, 0.4) }
        assertClosed { store.moveOrnament(id, 0, 0.3, 0.3) }
        assertClosed { store.removeOrnament(id, 0) }
        assertClosed { store.equip(id, KIND_TOPPER, "bow") }
        assertClosed { store.renameTree(id, "늦은 이름") }
        assertEquals(1, store.ornaments(id).size)
    }

    @Test
    fun `데모 모드는 끝난 뒤에도 꾸밀 수 있다`() {
        val store = storeAt(demoMode = true, offset = Duration.ofDays(1))
        val id = store.join("데모").playerId
        store.renameTree(id, "데모 트리")
        assertEquals("데모 트리", store.treeName(id))
    }
}
