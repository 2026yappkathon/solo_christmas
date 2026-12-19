package app.features.schedule

import app.features.game.GAMES
import app.features.game.GameStore
import app.features.game.TREE_CLOSES_AT
import app.features.game.TREE_OPENS_AT
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.time.format.DateTimeFormatter

data class ScheduleGame(val gameId: String, val title: String, val opensAt: String, val open: Boolean, val maxScore: Int)

data class TreeSchedule(val opensAt: String, val open: Boolean, val closesAt: String, val closed: Boolean)

data class ScheduleResponse(val demoMode: Boolean, val games: List<ScheduleGame>, val tree: TreeSchedule)

@RestController
@RequestMapping("/api/schedule")
class ScheduleController(private val store: GameStore) {
    @GetMapping
    fun schedule() = ScheduleResponse(
        demoMode = store.demoMode,
        games = GAMES.map {
            ScheduleGame(it.gameId, it.title, it.opensAt.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME), store.isOpen(it.opensAt), it.maxScore)
        },
        tree = TreeSchedule(
            TREE_OPENS_AT.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME),
            store.isOpen(TREE_OPENS_AT),
            TREE_CLOSES_AT.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME),
            store.isClosed(TREE_CLOSES_AT),
        ),
    )
}
