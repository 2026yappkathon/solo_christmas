package app.features.awards

import com.anthropic.client.AnthropicClient
import com.anthropic.client.okhttp.AnthropicOkHttpClient
import com.anthropic.errors.AnthropicException
import com.anthropic.models.messages.MessageCreateParams
import com.anthropic.models.messages.OutputConfig
import com.anthropic.models.messages.ThinkingConfigDisabled
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import java.time.Duration
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger

// 기록을 보고 Claude 가 그 사람만의 칭호 + 한마디를 쓴다. 키가 없거나 실패하면 null — 규칙 칭호만으로도 시상식은 성립한다.
// citation: 솔로 사령부 표창장 본문 (완성 화면 엔딩). 없거나 형식이 틀려도 칭호는 그대로 쓴다.
data class AiTitle(val name: String, val line: String, val citation: String? = null)

private const val MODEL = "claude-haiku-5-5"
// 세 줄(칭호 12자 + 한마디 40자 + 표창 120자)이면 충분하다. 생각은 끈다(effort LOW 라 Haiku 5.5 가 받아 준다) — 생각이 이 상한을 먹지 않게.
private const val MAX_TOKENS = 500L

// 공개 URL 이라 누가 반복 호출해도 비용이 묶이도록 호출 수에 상한을 둔다. Haiku 5.5 기준 3000회 ≈ 1달러 미만.
private const val MAX_CALLS = 3000
// 점수를 낼 때마다 판 수가 바뀌어 facts 가 달라진다. 한 사람이 반복해서 전체 상한을 다 쓰지 못하게 사람당 상한을 둔다.
private const val MAX_CALLS_PER_PLAYER = 3
// 시상 API 가 Claude 를 기다리는 최대 시간. 늦으면 규칙 칭호만 보여 준다.
private val CALL_TIMEOUT: Duration = Duration.ofSeconds(5)
private const val MAX_NAME_LENGTH = 20
private const val MAX_LINE_LENGTH = 80
private const val MAX_CITATION_LENGTH = 200

// 닉네임은 사용자가 입력한 값이라 프롬프트에 넣지 않는다 (지시문 주입 방지). 숫자와 게임 이름만 보낸다.
private val SYSTEM = """
너는 '솔로 크리스마스' 미니게임 대회의 시상식 작가다.
참가자 한 사람의 기록을 보고, 이 사람만을 위한 칭호 하나와 한 줄 축사, 그리고 표창장 본문을 쓴다.
세계관: 크리스마스 이브에 커플이 거리를 차지하자, 마지막 남은 '솔로 천국'의 고양이 솔로냥이 커플을 전부 지옥으로 보내고 크리스마스를 되찾는 '크리스마스 탈환 작전'을 벌였다. 참가자는 입국 심사를 통과한 요원이고, 미션 한 판 점수만큼 커플을 지옥으로 보냈다.
표창장은 솔로 천국이 이 요원에게 주는 글이다. 기록의 숫자를 한두 개 넣어 공을 치하한다.
크리스마스를 혼자 보내는 사람들이 웃으면서 뿌듯해하도록 따뜻하고 재치 있게 쓴다. 놀리거나 깎아내리지 않는다.
기록에 없는 사실은 지어내지 않는다.
포인트(P)는 장식을 사는 돈이다. 게임 점수와 섞어 말하지 않는다. 점수를 말할 때는 그 게임의 점수만 쓴다.
출력은 정확히 아래 세 줄이고 다른 말은 쓰지 않는다.
칭호: <12자 이내, 명사형>
한마디: <40자 이내 한 문장>
표창: <120자 이내, 두세 문장, 한 줄로. "위 요원은"으로 시작한다>
""".trimIndent()

@Component
class TitleWriter(@Value("\${ANTHROPIC_API_KEY:}") apiKey: String) {
    private val log = LoggerFactory.getLogger(javaClass)
    private val client: AnthropicClient? = apiKey.takeIf { it.isNotBlank() }?.let {
        AnthropicOkHttpClient.builder().apiKey(it).timeout(CALL_TIMEOUT).maxRetries(0).build()
    }
    private val cache = ConcurrentHashMap<String, AiTitle>()
    private val calls = AtomicInteger()
    private val callsByPlayer = ConcurrentHashMap<String, AtomicInteger>()
    // 사람당 상한에 걸리면 그 사람이 마지막으로 받은 칭호를 그대로 보여 준다.
    private val latest = ConcurrentHashMap<String, AiTitle>()

    // 같은 사람의 같은 기록이면 다시 부르지 않는다. 기록이 바뀌면 새로 쓴다.
    fun write(playerId: String, facts: String): AiTitle? {
        val client = client ?: return null
        val key = "$playerId\n$facts"
        cache[key]?.let { return it }
        if (callsByPlayer.computeIfAbsent(playerId) { AtomicInteger() }.incrementAndGet() > MAX_CALLS_PER_PLAYER) return latest[playerId]
        if (calls.incrementAndGet() > MAX_CALLS) return latest[playerId]

        val params = MessageCreateParams.builder()
            .model(MODEL)
            .maxTokens(MAX_TOKENS)
            .outputConfig(OutputConfig.builder().effort(OutputConfig.Effort.LOW).build())
            .thinking(ThinkingConfigDisabled.builder().build())
            .system(SYSTEM)
            .addUserMessage(facts)
            .build()
        return try {
            val text = client.messages().create(params).content()
                .flatMap { block -> block.text().map { listOf(it.text()) }.orElse(emptyList()) }
                .joinToString("\n")
            parseAiTitle(text)?.also { cache[key] = it; latest[playerId] = it }
                ?: latest[playerId].also { log.warn("칭호 응답 형식이 맞지 않아 버림: {}", text.take(200)) }
        } catch (e: AnthropicException) {
            log.warn("칭호 생성 실패, 마지막 칭호(없으면 규칙 칭호만)를 쓴다: {}", e.message)
            latest[playerId]
        }
    }
}

// "칭호: …" "한마디: …" 두 줄을 읽는다. 하나라도 없거나 너무 길면 null.
internal fun parseAiTitle(text: String): AiTitle? {
    fun field(label: String) = text.lineSequence()
        .map { it.trim() }
        .firstOrNull { it.startsWith("$label:") }
        ?.removePrefix("$label:")?.trim()?.trim('"', '「', '」')
    val name = field("칭호")?.takeIf { it.isNotEmpty() && it.length <= MAX_NAME_LENGTH } ?: return null
    val line = field("한마디")?.takeIf { it.isNotEmpty() && it.length <= MAX_LINE_LENGTH } ?: return null
    val citation = field("표창")?.takeIf { it.isNotEmpty() && it.length <= MAX_CITATION_LENGTH }
    return AiTitle(name, line, citation)
}
