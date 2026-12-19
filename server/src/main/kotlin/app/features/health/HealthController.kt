package app.features.health

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import java.time.Instant

// 예시 기능. 새 기능은 이 폴더를 복사해 app/features/<이름>/ 으로 만들고 @RequestMapping("/api/<이름>") 을 단다.
// 실제 구현 전에는 docs/contract.md 의 응답 예시를 그대로 돌려주는 목(mock)부터 둔다.
// 그러면 화면 담당이 서버를 기다리지 않고 바로 붙일 수 있다.
data class HealthResponse(val ok: Boolean, val time: String)

@RestController
@RequestMapping("/api/health")
class HealthController {
    @GetMapping
    fun health() = HealthResponse(ok = true, time = Instant.now().toString())
}
