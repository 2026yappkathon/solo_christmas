// 워들 판정과 점수. 화면과 떨어진 순수 함수라 test/xmas-word.test.js 가 직접 검사한다.
// 점수 기준은 docs/contract.md 게임 표·Catalog.kt 의 maxScore 와 같아야 한다.
export const MAX_SCORE = 100;
const MIN_SCORE = 10;
const TRY_PENALTY = 8;
const SECONDS_PER_PENALTY = 3;

const RANK = { absent: 1, present: 2, correct: 3 };

// answer·guess 는 같은 길이의 자모 배열. 칸마다 'correct' | 'present' | 'absent'.
// 같은 자모가 여러 번 나오면 정답에 남은 개수만큼만 present 를 준다 (맞은 칸이 먼저 개수를 쓴다).
export function judge(answer, guess) {
  const marks = guess.map(() => 'absent');
  const remaining = {};
  answer.forEach((jamo, i) => {
    if (guess[i] === jamo) marks[i] = 'correct';
    else remaining[jamo] = (remaining[jamo] ?? 0) + 1;
  });
  guess.forEach((jamo, i) => {
    if (marks[i] === 'correct' || !remaining[jamo]) return;
    marks[i] = 'present';
    remaining[jamo] -= 1;
  });
  return marks;
}

// 키보드 색: 자모마다 지금까지 받은 가장 좋은 판정.
export function keyStates(rows) {
  const states = {};
  for (const { guess, marks } of rows) {
    guess.forEach((jamo, i) => {
      if (!states[jamo] || RANK[marks[i]] > RANK[states[jamo]]) states[jamo] = marks[i];
    });
  }
  return states;
}

// 맞히면 100 에서 시도 한 번 더할 때마다 8점, 3초마다 1점을 뺀다 (최소 10). 포기하면 0.
export function scoreFor(won, triesUsed, secondsTaken) {
  if (!won) return 0;
  const penalty = TRY_PENALTY * (triesUsed - 1) + Math.floor(secondsTaken / SECONDS_PER_PENALTY);
  return Math.max(MIN_SCORE, MAX_SCORE - penalty);
}
