package app.features.operation

import app.features.game.GameStore
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

// T51 크리스마스 탈환 작전. 모든 솔로의 한 판 점수 합이 지옥 보낸 커플 수이고, 단계마다 도시의 커플 명소가 하나씩 무너진다.
// 데모 씨앗만으로 약 1,500쌍에서 시작한다. 첫 단계는 심사 중 몇 판이면 보이게, 마지막은 실제 행사 규모(수십 명 × 5게임)에 맞췄다.
data class Stage(val goal: Long, val title: String, val reached: Boolean)

data class OperationResponse(val couples: Long, val stages: List<Stage>)

private val STAGES = listOf(
    3_000L to "커플석에 눈폭탄",
    10_000L to "광장 트리 조명 소등",
    30_000L to "크리스마스 탈환",
)

@RestController
@RequestMapping("/api/operation")
class OperationController(private val store: GameStore) {
    @GetMapping
    fun operation(): OperationResponse {
        val couples = store.couplesSentToHell()
        return OperationResponse(couples, STAGES.map { (goal, title) -> Stage(goal, title, couples >= goal) })
    }
}
