package app.features.game

// 닉네임·트리 이름은 트리 구경·랭킹에서 남에게 보인다. 공개 주소라 욕설과 운영자 사칭만 막는다.
// 키워드 대조라 자모를 쪼개는 식의 우회는 못 막는다 — 해커톤 범위에서 받아들인 한계 (decisions.md 13:45).
private val BLOCKED_WORDS = listOf(
    "시발", "씨발", "씨바", "시바", "ㅅㅂ", "ㅆㅂ", "병신", "븅신", "ㅂㅅ", "좆", "존나", "졸라", "지랄", "ㅈㄹ",
    "개새", "새끼", "ㅅㄲ", "미친", "염병", "닥쳐", "꺼져", "느금", "니애미", "애미", "애비", "엠창",
    "섹스", "보지", "자지", "야동", "한남", "김치녀", "일베", "메갈",
    "fuck", "shit", "bitch", "sex", "porn", "nigger",
    "운영자", "관리자", "admin",
)

// 띄어쓰기·숫자·기호를 끼워 넣는 흔한 우회를 줄이려고 글자만 남겨 비교한다.
private val NOT_LETTER = Regex("[^\\p{L}]")

fun containsBlockedWord(text: String): Boolean {
    val letters = text.lowercase().replace(NOT_LETTER, "")
    return BLOCKED_WORDS.any { letters.contains(it) }
}

// 제어·방향 문자(예: U+202E 오른쪽→왼쪽)를 넣으면 화면에서 "#번호"를 뒤집어 남의 닉네임#번호를 흉내 낼 수 있다.
private val CONTROL_CHAR = Regex("\\p{C}")

fun containsControlChar(text: String): Boolean = CONTROL_CHAR.containsMatchIn(text)
