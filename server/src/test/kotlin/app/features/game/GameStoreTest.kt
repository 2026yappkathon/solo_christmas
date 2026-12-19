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

    @Test
    fun `내보낸 상태를 새 저장소에 들여오면 순위·포인트·트리가 같다`() {
        val before = GameStore(demoMode = true)
        val id = before.join("옮겨갈솔로").playerId
        before.submit(id, game, game.maxScore)
        before.renameTree(id, "이사 간 트리")

        val after = GameStore(demoMode = false)
        after.importState(before.exportState())

        assertEquals(before.standings(game.gameId).map { it.player to it.rank }, after.standings(game.gameId).map { it.player to it.rank })
        assertEquals(before.points(id), after.points(id))
        assertEquals("이사 간 트리", after.treeName(id))
        val demoId = before.standings(game.gameId).first { it.player.demo }.player.playerId
        assertEquals(before.slots(demoId), after.slots(demoId))
        assertEquals(before.ornaments(demoId), after.ornaments(demoId))
        // 들여온 뒤에 낸 점수는 옛 순번 뒤에 붙어야 같은 점수일 때 먼저 낸 사람이 앞선다.
        val late = after.join("늦은솔로").playerId
        after.submit(late, game, game.maxScore)
        assertEquals(listOf(id, late), after.standings(game.gameId).filter { it.best == game.maxScore }.map { it.player.playerId }.take(2))
    }

    @Test
    fun `참가자가 상한에 차면 입장은 503`() {
        val store = GameStore(demoMode = false)
        repeat(MAX_PLAYERS) { store.join("p$it") }
        val error = assertThrows<org.springframework.web.server.ResponseStatusException> { store.join("하나더") }
        assertEquals(503, error.statusCode.value())
    }

    @Test
    fun `제어·방향 문자가 든 닉네임과 트리 이름은 막는다`() {
        val store = GameStore(demoMode = true)
        assertThrows<IllegalArgumentException> { store.join("솔로\u202E1234#") }
        val id = store.join("정상솔로").playerId
        assertThrows<IllegalArgumentException> { store.rename(id, "솔로\u200B") }
        assertThrows<IllegalArgumentException> { store.renameTree(id, "트리\u0007") }
        assertEquals("정상솔로", store.player(id).nickname)
    }

    @Test
    fun `꼭대기만 끼워도 장식 1개로 센다 (완성 기준과 같은 셈)`() {
        val store = GameStore(demoMode = true)
        val id = store.join("별만").playerId
        GAMES.forEach { store.submit(id, it, it.maxScore) }
        store.buy(id, "star")
        store.equip(id, KIND_TOPPER, "star")
        assertTrue(store.ornaments(id).isEmpty())
        assertEquals(1, store.decorations(id))
    }

    @Test
    fun `전체 포인트를 한 번에 구한 값은 사람별 포인트와 같다`() {
        val store = GameStore(demoMode = true)
        val all = store.allPoints()
        store.allPlayerIds().forEach { assertEquals(store.points(it), all[it]) }
    }
}
