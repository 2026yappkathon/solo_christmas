package app.features.awards

import org.junit.jupiter.api.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class TitleWriterTest {
    @Test
    fun `두 줄 형식을 읽는다`() {
        assertEquals(AiTitle("굴뚝 정복자", "다섯 굴뚝을 모두 넘은 당신, 올해의 산타입니다."),
            parseAiTitle("칭호: 굴뚝 정복자\n한마디: 다섯 굴뚝을 모두 넘은 당신, 올해의 산타입니다."))
    }

    @Test
    fun `앞뒤 군말과 따옴표는 무시한다`() {
        assertEquals(AiTitle("트리 장인", "반짝임은 혼자서도 충분해요."),
            parseAiTitle("좋아요!\n칭호: \"트리 장인\"\n한마디: 반짝임은 혼자서도 충분해요.\n"))
    }

    @Test
    fun `한 줄이 없거나 너무 길면 버린다`() {
        assertNull(parseAiTitle("칭호: 트리 장인"))
        assertNull(parseAiTitle("칭호: ${"가".repeat(21)}\n한마디: 좋아요"))
    }

    @Test
    fun `키가 없으면 부르지 않고 null`() {
        assertNull(TitleWriter("").write("p_1", "참여한 게임: 0/5개"))
    }

    @Test
    fun `표창 줄이 있으면 함께 읽는다`() {
        assertEquals(AiTitle("커플 사냥꾼", "오늘 밤 거리는 당신 덕에 조용해요.", "위 요원은 커플 42쌍을 지옥으로 보냈기에 이 상을 드립니다."),
            parseAiTitle("칭호: 커플 사냥꾼\n한마디: 오늘 밤 거리는 당신 덕에 조용해요.\n표창: 위 요원은 커플 42쌍을 지옥으로 보냈기에 이 상을 드립니다."))
    }
}
