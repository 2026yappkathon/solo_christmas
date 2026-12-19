package app.features.game

import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.web.server.ResponseStatusException
import java.time.ZonedDateTime
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList
import java.util.concurrent.atomic.AtomicLong
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.random.Random

// tag: 같은 닉네임끼리 구분하는 4자리 번호 (닉네임 중복 허용). demo: 서버가 심은 가짜 참가자.
data class Player(val playerId: String, val nickname: String, val tag: String, val demo: Boolean = false)

data class Ornament(val itemId: String, val x: Double, val y: Double)

data class Points(val total: Int, val spent: Int, val available: Int)

data class Standing(val player: Player, val best: Int, val rank: Int)

data class SubmitResult(val best: Int, val isNewBest: Boolean)

// 스냅숏 모양 (T33). 화면 계약이 아니라 서버끼리 주고받는 내부 형식이다.
// 규칙: 모든 필드에 기본값을 둔다. 새 필드를 더해도 옛 사본(그 필드가 없음)을 읽을 수 있어야 한다 —
// 못 읽으면 복원이 기동을 멈춘다 (SnapshotRestorer).
data class BestState(val score: Int = 0, val reachedOrder: Long = 0)

data class PlayerState(
    val playerId: String = "",
    val nickname: String = "",
    val tag: String = "",
    val demo: Boolean = false,
    val bests: Map<String, BestState> = emptyMap(),
    val plays: Map<String, Int> = emptyMap(),
    val ornaments: List<Ornament> = emptyList(),
    val purchases: List<String> = emptyList(),
    val equipped: Map<String, String> = emptyMap(),
    val treeName: String? = null,
    // 쓰기 토큰의 해시 (T45). 이 필드가 생기기 전 스냅숏에는 없으므로 기본값을 둔다.
    val tokenHash: String? = null,
    // 이 사람이 지옥 보낸 커플 수 (커플 헌터 자격증). 옛 스냅숏에는 없어 기본값을 둔다.
    val couplesSent: Long = 0,
)

// couplesSent (T51): 지옥 보낸 커플 수. 기본값이 있어 이 필드가 없던 옛 사본도 그대로 읽힌다.
data class GameState(val order: Long = 0, val players: List<PlayerState> = emptyList(), val couplesSent: Long = 0)

private const val NICKNAME_MAX_LENGTH = 12
private const val TREE_NAME_MAX_LENGTH = 16
private const val PARTICIPATION_POINTS = 50
private const val SCORE_POINTS = 100
private const val TOP_TEN_BONUS = 10
private val PODIUM_BONUS = mapOf(1 to 50, 2 to 30, 3 to 20)
// 한 게임에 실제 참가자가 이만큼 기록을 남기면 그 게임 순위에서 데모 참가자가 빠진다.
private const val REAL_PLAYERS_TO_HIDE_DEMO = 10
private const val TAG_DIGITS = 4
private val TAG_COUNT = Math.pow(10.0, TAG_DIGITS.toDouble()).toInt()
// 서버 메모리(무료 512MB)와 5분마다 저장하는 사본 크기를 지키는 상한. 데모 씨앗도 센다 — 8명이라 차이가 없고 셈이 단순하다.
const val MAX_PLAYERS = 5000

// 서버 메모리가 유일한 저장소다. 재시작하면 사라진다 (해커톤 데모 범위).
// 포인트는 쌓지 않고 게임별 최고 점수·등수·단 장식에서 매번 계산한다 (contract 포인트 규칙).
// 트리 구경(T15)이 심사 때 비지 않게 데모 참가자 몇 명은 장식을 미리 단다. (itemId, x, y)
private val DEMO_TREES = mapOf(
    "루돌프" to listOf(Triple("light", 0.4, 0.35), Triple("ball", 0.6, 0.55), Triple("bell", 0.45, 0.7), Triple("candy", 0.62, 0.32)),
    "눈사람" to listOf(Triple("snow", 0.45, 0.3), Triple("snow", 0.6, 0.6), Triple("ball", 0.35, 0.7)),
    "진저브레드" to listOf(Triple("ball", 0.55, 0.45), Triple("candy", 0.4, 0.6)),
)

// 데모 참가자의 나무·꼭대기·아래 (slot → itemId)
private val DEMO_SLOTS = mapOf(
    "루돌프" to mapOf(KIND_TREE to "golden", KIND_TOPPER to "star", KIND_BASE to "gift"),
    "눈사람" to mapOf(KIND_TREE to "snowy", KIND_TOPPER to "bow"),
    "진저브레드" to mapOf(KIND_TOPPER to "star", KIND_BASE to "skirt"),
)

data class Slots(val tree: String, val topper: String?, val base: String?)

@Service
class GameStore(@Value("\${DEMO_MODE:true}") val demoMode: Boolean) {
    // T51 크리스마스 탈환 작전: 모든 솔로가 낸 한 판 점수의 합 = 지옥으로 보낸 커플 수 (최고 점수가 아니라 판마다 더한다).
    private val couplesSent = AtomicLong(0)

    fun couplesSentToHell(): Long = couplesSent.get()

    private val couplesSentByPlayer = ConcurrentHashMap<String, AtomicLong>()

    fun couplesSentBy(playerId: String): Long = couplesSentByPlayer[playerId]?.get() ?: 0

    // 같은 점수면 먼저 도달한 사람이 앞선다. 그 "먼저"를 정하는 순번.
    private class Best(val score: Int, val reachedOrder: Long)

    private val players = ConcurrentHashMap<String, Player>()
    private val bests = ConcurrentHashMap<String, ConcurrentHashMap<String, Best>>()
    private val ornaments = ConcurrentHashMap<String, CopyOnWriteArrayList<Ornament>>()
    // 산 품목의 itemId. 쓴 포인트는 여기서 계산하고, 산 장식 중 트리에 안 단 것이 보관함이다. 떼도 환불하지 않는다.
    private val purchases = ConcurrentHashMap<String, CopyOnWriteArrayList<String>>()
    // playerId → 고정 자리(tree·topper·base) → 끼운 itemId. 나무가 없으면 기본 전나무.
    private val equipped = ConcurrentHashMap<String, ConcurrentHashMap<String, String>>()
    // playerId → 지은 트리 이름. 없으면 "<닉네임>의 트리".
    private val treeNames = ConcurrentHashMap<String, String>()
    // playerId → gameId → 판 수. 칭호(오뚝이상·꾸준상)와 기록증에 쓴다.
    private val plays = ConcurrentHashMap<String, ConcurrentHashMap<String, Int>>()
    private val order = AtomicLong()
    // playerId → 쓰기 토큰 해시 (T45). 없는 사람은 토큰 도입 전 참가자·데모라 토큰 없이 허용한다.
    private val tokenHashes = ConcurrentHashMap<String, String>()
    // 게임별 순위표 캐시. 순위는 점수 제출·닉네임 변경·스냅숏 복원 때만 바뀌므로 그때 지운다.
    // 포인트를 셀 때마다 게임 5개를 전부 다시 정렬하면 무료 서버(CPU 0.1개)에 150명이 몰릴 때 쓰기 락을 쥔 채 수십 초가 걸렸다.
    private class Ranked(val list: List<Standing>, val byPlayer: Map<String, Standing>)
    private val rankedCache = ConcurrentHashMap<String, Ranked>()

    init {
        if (demoMode) seedDemoPlayers()
    }

    // 지금 시각. 트리 마감 테스트(TreeClosingTest)가 시각을 바꿔 끼우려고 열어 둔다. 운영 코드는 바꾸지 않는다.
    internal var now: () -> ZonedDateTime = { ZonedDateTime.now() }

    fun isOpen(opensAt: ZonedDateTime) = demoMode || !now().isBefore(opensAt)

    fun isClosed(closesAt: ZonedDateTime) = !demoMode && !now().isBefore(closesAt)

    // 트리를 바꾸는 동작(사기·달기·옮기기·떼기·끼우기·이름 짓기)은 모두 이 검사를 먼저 거친다.
    private fun requireTreeEditable() = require(!isClosed(TREE_CLOSES_AT)) { "트리 꾸미기가 끝났습니다" }

    @Synchronized
    fun join(rawNickname: String?, demo: Boolean = false): Player {
        val nickname = rawNickname?.trim().orEmpty()
        val length = nickname.codePointCount(0, nickname.length)
        require(length in 1..NICKNAME_MAX_LENGTH) { "닉네임은 1~${NICKNAME_MAX_LENGTH}자로 입력해 주세요" }
        require(!containsBlockedWord(nickname)) { "쓸 수 없는 말이 들어 있어요. 다른 닉네임을 써 주세요" }
        require(!containsControlChar(nickname)) { "보이지 않는 특수 문자는 쓸 수 없어요" }
        if (players.size >= MAX_PLAYERS) throw ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "지금은 입장이 몰려 있어요. 잠시 뒤 다시 와 주세요")
        val player = Player("p_" + UUID.randomUUID().toString().take(8), nickname, newTag(nickname), demo)
        players[player.playerId] = player
        return player
    }

    // 같은 닉네임 안에서 겹치지 않는 번호. 번호가 다 찼으면 400 — 빈 번호를 찾는 무한 루프가 락을 쥔 채 서버를 멈추지 않게.
    private fun newTag(nickname: String): String {
        val taken = players.values.filter { it.nickname == nickname }.map { it.tag }.toSet()
        require(taken.size < TAG_COUNT) { "이 닉네임은 번호가 다 찼어요. 다른 닉네임을 써 주세요" }
        return generateSequence { Random.nextInt(TAG_COUNT).toString().padStart(TAG_DIGITS, '0') }.first { it !in taken }
    }

    // 새 토큰을 발급하고 예전 토큰은 무효로 만든다 (입장·이어 하기).
    fun issueToken(playerId: String): String {
        player(playerId)
        return newPlayerToken().also { tokenHashes[playerId] = hashPlayerToken(it) }
    }

    // 쓰기 요청 직전에 부른다. 없는 플레이어는 404, 토큰이 틀리면 401.
    fun requireToken(playerId: String, token: String?) {
        player(playerId)
        val expected = tokenHashes[playerId] ?: return
        if (!tokenMatches(token, expected)) throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "다시 입장해 주세요")
    }

    fun player(playerId: String): Player =
        players[playerId] ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "없는 플레이어: $playerId")

    // 닉네임을 바꾸면 번호도 새 닉네임 안에서 다시 받는다. 같은 닉네임이면 그대로 둔다.
    @Synchronized
    fun rename(playerId: String, rawNickname: String?): Player {
        val current = player(playerId)
        val nickname = rawNickname?.trim().orEmpty()
        require(nickname.codePointCount(0, nickname.length) in 1..NICKNAME_MAX_LENGTH) { "닉네임은 1~${NICKNAME_MAX_LENGTH}자로 입력해 주세요" }
        require(!containsBlockedWord(nickname)) { "쓸 수 없는 말이 들어 있어요. 다른 닉네임을 써 주세요" }
        require(!containsControlChar(nickname)) { "보이지 않는 특수 문자는 쓸 수 없어요" }
        if (nickname == current.nickname) return current
        val renamed = current.copy(nickname = nickname, tag = newTag(nickname))
        players[playerId] = renamed
        rankedCache.clear() // 순위표의 Standing 이 옛 닉네임을 들고 있다
        return renamed
    }

    // 이어 하기: 닉네임#번호로 사람을 찾는다. 데모 참가자는 이어 할 수 없다.
    fun findByTag(nickname: String, tag: String): Player? =
        players.values.find { it.nickname == nickname && it.tag == tag && !it.demo }

    fun game(gameId: String?): GameInfo =
        GAMES.find { it.gameId == gameId } ?: throw IllegalArgumentException("없는 게임: $gameId")

    @Synchronized
    // 점수는 화면이 보낸 값을 믿되 게임 최대 점수에서 자른다 — 공개 주소라 9999 같은 값으로 순위를 덮지 못하게.
    fun submit(playerId: String, game: GameInfo, sentScore: Int): SubmitResult {
        val score = min(sentScore, game.maxScore)
        couplesSent.addAndGet(max(score, 0).toLong())
        couplesSentByPlayer.getOrPut(playerId) { AtomicLong(0) }.addAndGet(max(score, 0).toLong())
        plays.getOrPut(playerId) { ConcurrentHashMap() }.merge(game.gameId, 1, Int::plus)
        val gameBests = bests.getOrPut(game.gameId) { ConcurrentHashMap() }
        val previous = gameBests[playerId]
        if (previous != null && previous.score >= score) return SubmitResult(previous.score, false)
        gameBests[playerId] = Best(score, order.incrementAndGet())
        rankedCache.remove(game.gameId)
        return SubmitResult(score, true)
    }

    fun standings(gameId: String): List<Standing> = ranked(gameId).list

    fun standing(gameId: String, playerId: String): Standing? = ranked(gameId).byPlayer[playerId]

    private fun ranked(gameId: String): Ranked = rankedCache[gameId] ?: computeRanked(gameId)

    // 순위표를 바꾸는 쓰기(submit·rename·importState)와 같은 락에서 계산한다 — 계산 도중 바뀐 점수로 낡은 표가 캐시에 남지 않게.
    // 실제 참가자가 REAL_PLAYERS_TO_HIDE_DEMO 명 이상이면 데모 참가자는 순위·포인트 계산에서 빠진다.
    @Synchronized
    private fun computeRanked(gameId: String): Ranked = rankedCache.getOrPut(gameId) {
        val entries = bests[gameId].orEmpty().entries
        val realCount = entries.count { !player(it.key).demo }
        val list = entries
            .filter { realCount < REAL_PLAYERS_TO_HIDE_DEMO || !player(it.key).demo }
            .sortedWith(compareByDescending<Map.Entry<String, Best>> { it.value.score }.thenBy { it.value.reachedOrder })
            .mapIndexed { index, (playerId, best) -> Standing(player(playerId), best.score, index + 1) }
        Ranked(list, list.associateBy { it.player.playerId })
    }

    fun gamePoints(game: GameInfo, best: Int, rank: Int): Int {
        val scorePoints = (SCORE_POINTS.toDouble() * min(best, game.maxScore) / game.maxScore).roundToInt()
        val rankBonus = PODIUM_BONUS[rank] ?: if (rank <= 10) TOP_TEN_BONUS else 0
        return PARTICIPATION_POINTS + scorePoints + rankBonus
    }

    fun points(playerId: String): Points {
        val total = GAMES.sumOf { game -> standing(game.gameId, playerId)?.let { gamePoints(game, it.best, it.rank) } ?: 0 }
        return pointsOf(playerId, total)
    }

    // 모든 참가자의 포인트를 게임별 순위를 한 번씩만 계산해서 구한다 (칭호의 "가장 많이 남겼다" 비교용).
    // points(id) 를 사람마다 부르면 사람 수의 제곱만큼 순위를 다시 계산한다.
    fun allPoints(): Map<String, Points> {
        val totals = HashMap<String, Int>()
        for (game in GAMES) {
            for (s in standings(game.gameId)) totals.merge(s.player.playerId, gamePoints(game, s.best, s.rank), Int::plus)
        }
        return players.keys.associateWith { pointsOf(it, totals[it] ?: 0) }
    }

    private fun pointsOf(playerId: String, total: Int): Points {
        val spent = purchases[playerId].orEmpty().sumOf { itemId -> SHOP_ITEMS.first { it.itemId == itemId }.price }
        return Points(total, spent, max(0, total - spent))
    }

    fun ornaments(playerId: String): List<Ornament> = ornaments[playerId].orEmpty()

    // 자유 장식 itemId → 보관함에 남은 개수. 0개인 장식은 빠진다.
    fun inventory(playerId: String): Map<String, Int> {
        val placed = ornaments(playerId).groupingBy { it.itemId }.eachCount()
        return purchases[playerId].orEmpty().filter { item(it).kind == KIND_ORNAMENT }.groupingBy { it }.eachCount()
            .mapValues { (itemId, bought) -> bought - (placed[itemId] ?: 0) }
            .filterValues { it > 0 }
    }

    fun plays(playerId: String): Map<String, Int> = plays[playerId].orEmpty()

    fun allPlayerIds(): Set<String> = players.keys

    // 나무·꼭대기·아래 품목 중 가진 것. 기본 전나무가 맨 앞, 나머지는 산 순서.
    fun owned(playerId: String): List<String> =
        listOf(DEFAULT_TREE) + purchases[playerId].orEmpty().filter { item(it).kind != KIND_ORNAMENT }

    fun slots(playerId: String): Slots {
        val mine = equipped[playerId].orEmpty()
        return Slots(mine[KIND_TREE] ?: DEFAULT_TREE, mine[KIND_TOPPER], mine[KIND_BASE])
    }

    // 완성 기준의 "장식": 자유 장식 + 꼭대기 + 아래 (spec 완성 기준 · 화면 board·finale 와 같은 셈).
    fun decorations(playerId: String): Int {
        val slots = slots(playerId)
        return ornaments(playerId).size + listOfNotNull(slots.topper, slots.base).size
    }

    fun treeName(playerId: String): String = treeNames[playerId] ?: "${player(playerId).nickname}의 트리"

    // 앞뒤 공백은 지우고, 비우면 기본 이름으로 돌아간다.
    @Synchronized
    fun renameTree(playerId: String, rawName: String?) {
        requireTreeEditable()
        val name = rawName?.trim().orEmpty()
        require(name.codePointCount(0, name.length) <= TREE_NAME_MAX_LENGTH) { "트리 이름은 ${TREE_NAME_MAX_LENGTH}자까지입니다" }
        require(!containsBlockedWord(name)) { "쓸 수 없는 말이 들어 있어요. 다른 이름을 써 주세요" }
        require(!containsControlChar(name)) { "보이지 않는 특수 문자는 쓸 수 없어요" }
        if (name.isEmpty()) treeNames.remove(playerId) else treeNames[playerId] = name
    }

    private fun item(itemId: String?): ShopItem =
        SHOP_ITEMS.find { it.itemId == itemId } ?: throw IllegalArgumentException("없는 장식: $itemId")

    @Synchronized
    fun buy(playerId: String, itemId: String?) {
        requireTreeEditable()
        val item = item(itemId)
        require(isOpen(TREE_OPENS_AT)) { "아직 트리를 꾸밀 시간이 아닙니다" }
        require(item.kind == KIND_ORNAMENT || item.itemId !in owned(playerId)) { "이미 가지고 있습니다: ${item.name}" }
        require(points(playerId).available >= item.price) { "포인트가 부족합니다" }
        purchases.getOrPut(playerId) { CopyOnWriteArrayList() }.add(item.itemId)
    }

    // 고정 자리에 가진 품목을 끼운다. itemId 가 null 이면 비운다 (나무는 비울 수 없다).
    @Synchronized
    fun equip(playerId: String, slot: String, itemId: String?) {
        requireTreeEditable()
        require(slot in SLOTS) { "없는 자리: $slot (${SLOTS.joinToString()})" }
        require(isOpen(TREE_OPENS_AT)) { "아직 트리를 꾸밀 시간이 아닙니다" }
        val mine = equipped.getOrPut(playerId) { ConcurrentHashMap() }
        if (itemId == null) {
            require(slot != KIND_TREE) { "나무는 비울 수 없습니다" }
            mine.remove(slot)
            return
        }
        val item = item(itemId)
        require(item.kind == slot) { "${item.name} 은(는) $slot 자리에 못 끼웁니다" }
        require(item.itemId in owned(playerId)) { "먼저 상점에서 사세요: ${item.name}" }
        mine[slot] = item.itemId
    }

    // 보관함에 있으면 그것을 달고, 없으면 사서 단다 (상점이 생기기 전 계약과 호환). 자유 장식만 단다.
    @Synchronized
    fun addOrnament(playerId: String, itemId: String?, x: Double?, y: Double?) {
        requireTreeEditable()
        val item = item(itemId)
        require(item.kind == KIND_ORNAMENT) { "${item.name} 은(는) 고정 자리 품목입니다. PUT /api/tree/{playerId}/slots/${item.kind} 로 끼웁니다" }
        require(x != null && y != null && x in 0.0..1.0 && y in 0.0..1.0) { "x, y 는 0~1 사이여야 합니다" }
        require(isOpen(TREE_OPENS_AT)) { "아직 트리를 꾸밀 시간이 아닙니다" }
        if ((inventory(playerId)[item.itemId] ?: 0) == 0) buy(playerId, item.itemId)
        ornaments.getOrPut(playerId) { CopyOnWriteArrayList() }.add(Ornament(item.itemId, x, y))
    }

    @Synchronized
    fun moveOrnament(playerId: String, index: Int, x: Double?, y: Double?) {
        requireTreeEditable()
        val placed = ornaments[playerId]
        require(placed != null && index in placed.indices) { "없는 장식 번호: $index" }
        require(x != null && y != null && x in 0.0..1.0 && y in 0.0..1.0) { "x, y 는 0~1 사이여야 합니다" }
        placed[index] = placed[index].copy(x = x, y = y)
    }

    // 뗀 장식은 보관함으로 돌아간다.
    @Synchronized
    fun removeOrnament(playerId: String, index: Int) {
        requireTreeEditable()
        val placed = ornaments[playerId]
        require(placed != null && index in placed.indices) { "없는 장식 번호: $index" }
        placed.removeAt(index)
    }

    // 재시작 대비 스냅숏 (T33). 메모리 전체를 한 덩어리로 내보내고, 새로 뜬 서버가 받아서 이어 간다.
    @Synchronized
    fun exportState(): GameState = GameState(
        order = order.get(),
        players = players.values.map { p ->
            val id = p.playerId
            PlayerState(
                playerId = id, nickname = p.nickname, tag = p.tag, demo = p.demo,
                bests = bests.mapNotNull { (gameId, byPlayer) -> byPlayer[id]?.let { gameId to BestState(it.score, it.reachedOrder) } }.toMap(),
                plays = plays[id].orEmpty().toMap(),
                ornaments = ornaments[id].orEmpty().toList(),
                purchases = purchases[id].orEmpty().toList(),
                equipped = equipped[id].orEmpty().toMap(),
                treeName = treeNames[id],
                tokenHash = tokenHashes[id],
                couplesSent = couplesSentBy(id),
            )
        },
        couplesSent = couplesSent.get(),
    )

    // 지금 상태(데모 씨앗 포함)를 지우고 스냅숏으로 갈아 끼운다.
    @Synchronized
    fun importState(state: GameState) {
        listOf(players, bests, ornaments, purchases, equipped, treeNames, plays, tokenHashes, couplesSentByPlayer).forEach { it.clear() }
        for (p in state.players) {
            val id = p.playerId
            players[id] = Player(id, p.nickname, p.tag, p.demo)
            p.bests.forEach { (gameId, b) -> bests.getOrPut(gameId) { ConcurrentHashMap() }[id] = Best(b.score, b.reachedOrder) }
            if (p.plays.isNotEmpty()) plays[id] = ConcurrentHashMap(p.plays)
            if (p.ornaments.isNotEmpty()) ornaments[id] = CopyOnWriteArrayList(p.ornaments)
            if (p.purchases.isNotEmpty()) purchases[id] = CopyOnWriteArrayList(p.purchases)
            if (p.equipped.isNotEmpty()) equipped[id] = ConcurrentHashMap(p.equipped)
            p.treeName?.let { treeNames[id] = it }
            p.tokenHash?.let { tokenHashes[id] = it }
            if (p.couplesSent > 0) couplesSentByPlayer[id] = AtomicLong(p.couplesSent)
        }
        order.set(state.order)
        couplesSent.set(state.couplesSent)
        rankedCache.clear()
    }

    // 무료 호스팅이 재시작돼도 순위표가 비지 않게 하는 가짜 참가자. 만점은 주지 않아 실제 참가자가 1위를 할 수 있다.
    private fun seedDemoPlayers() {
        val seeds = listOf(
            "루돌프" to listOf(33, 75, 68, 82, 80),
            "눈사람" to listOf(28, 62, 58, 67, 70),
            "진저브레드" to listOf(25, 78, 47, 52, 60),
            "산타조수" to listOf(21, 48, 37, 63, 50),
            "캐럴요정" to listOf(18, 55, 50, 36, null),
            "썰매꾼" to listOf(15, 35, null, 48, 40),
            "호빵" to listOf(12, null, 30, null, 30),
            "겨울왕자" to listOf(null, 25, 20, 19, 20),
        )
        for ((nickname, scores) in seeds) {
            val player = join(nickname, demo = true)
            GAMES.zip(scores).forEach { (game, score) -> if (score != null) submit(player.playerId, game, score) }
            DEMO_SLOTS[nickname]?.forEach { (slot, itemId) ->
                buy(player.playerId, itemId)
                equip(player.playerId, slot, itemId)
            }
            DEMO_TREES[nickname]?.forEach { (itemId, x, y) -> addOrnament(player.playerId, itemId, x, y) }
        }
    }
}
