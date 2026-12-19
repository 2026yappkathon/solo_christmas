package app.features.game

import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

// 스프링 없이 저장소 하나를 새로 만들어 본다 — 다른 테스트의 참가자와 섞이지 않는다.
class GameStoreTest {
    private val game = GAMES.first()

    @Test
    fun `실제 참가자가 10명이 되면 그 게임 순위에서 데모 참가자가 빠진다`() {
        val store = GameStore(demoMode = true)
        val demoCount = store.standings(game.gameId).count { it.player.demo }
        assertTrue(demoCount > 0, "데모 참가자가 심어져 있어야 한다")

        repeat(9) { store.submit(store.join("참가자$it").playerId, game, 1) }
        assertEquals(demoCount, store.standings(game.gameId).count { it.player.demo }, "9명일 때는 그대로")

        store.submit(store.join("열번째").playerId, game, 1)
        val standings = store.standings(game.gameId)
        assertFalse(standings.any { it.player.demo })
        assertEquals((1..10).toList(), standings.map { it.rank }, "데모가 빠진 자리를 실제 참가자가 1위부터 채운다")
    }

    @Test
    fun `트리 이름에도 금칙어를 막는다`() {
        val store = GameStore(demoMode = false)
        val id = store.join("이름짓기").playerId
        assertThrows<IllegalArgumentException> { store.renameTree(id, "병신 트리") }
        store.renameTree(id, "반짝반짝 트리")
        assertEquals("반짝반짝 트리", store.treeName(id))
    }

    @Test
    fun `금칙어는 띄어쓰기·숫자·기호를 지우고 대소문자 없이 찾는다`() {
        assertTrue(containsBlockedWord("시 1 발"))
        assertTrue(containsBlockedWord("S.h.I.t"))
        assertFalse(containsBlockedWord("솔로산타"))
    }
}
