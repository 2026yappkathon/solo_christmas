// 솔로 찾기의 판정·점수 규칙. 화면과 떨어진 순수 함수라 node --test 로 검사한다 (test/solo-find.test.js).
// 시간·횟수 제한 없이 5명을 다 찾을 때까지 한다. 점수는 틀린 횟수와 걸린 시간으로 깎는다.
export const MAX_SCORE = 100; // docs/contract.md solo-find maxScore
export const MIN_WIN_SCORE = 10; // 다 찾았으면 아무리 늦어도 이만큼은 준다
export const MISS_PENALTY = 5; // 오답 1번당 감점
export const SECONDS_PER_POINT = 3; // 걸린 시간 3초마다 1점 감점
export const TARGET_COUNT = 5;
export const HINT_PENALTY_SECONDS = 10; // 힌트를 쓰면 걸린 시간에 더한다
const MS_PER_SECOND = 1000;

// 두 점 사이 거리를 그림 너비 단위로 잰다. y 는 높이 비율이라 aspect(가로/세로)로 나눠 너비 단위로 바꾼다.
export function distance(a, b, aspect) {
  return Math.hypot(a.x - b.x, (a.y - b.y) / aspect);
}

// 정규화 좌표 point 가 맞힌 target 의 인덱스. 원 경계(거리 = r)까지 정답, 어디에도 없으면 null.
export function hitTarget(targets, point, aspect) {
  let hit = null;
  let nearest = Infinity;
  targets.forEach((target, index) => {
    const d = distance(target, point, aspect);
    if (d <= target.r && d < nearest) {
      hit = index;
      nearest = d;
    }
  });
  return hit;
}

// 화면 좌표(clientX·clientY)를 장면 상자(rect) 기준 0~1 좌표로 바꾼다.
export function toNormalized(clientX, clientY, rect) {
  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  return { x: clamp((clientX - rect.left) / rect.width), y: clamp((clientY - rect.top) / rect.height) };
}

// 'playing' · 'won'(다 찾음) · 'gaveUp'(포기). 다 찾은 것이 먼저다.
export function gameStatus({ foundCount, gaveUp }) {
  if (foundCount >= TARGET_COUNT) return 'won';
  if (gaveUp) return 'gaveUp';
  return 'playing';
}

// 걸린 시간(정수 초) = 시작부터 지금까지 + 힌트를 썼으면 HINT_PENALTY_SECONDS.
export function elapsedSeconds(startedAt, now, hintUsed) {
  const seconds = Math.floor(Math.max(now - startedAt, 0) / MS_PER_SECOND);
  return seconds + (hintUsed ? HINT_PENALTY_SECONDS : 0);
}

// 점수 = 다 찾으면 max(MIN_WIN_SCORE, MAX_SCORE − MISS_PENALTY×오답 − floor(걸린 초 / SECONDS_PER_POINT)). 포기하면 0.
export function scoreFor(status, missCount, seconds) {
  if (status !== 'won') return 0;
  const raw = MAX_SCORE - MISS_PENALTY * Math.max(missCount, 0) - Math.floor(Math.max(seconds, 0) / SECONDS_PER_POINT);
  return Math.min(Math.max(raw, MIN_WIN_SCORE), MAX_SCORE);
}

// 장면을 무작위로 고른다. 장면이 둘 이상이면 바로 전 장면은 피한다. random 은 0 이상 1 미만.
export function pickScene(count, previous, random = Math.random) {
  if (count <= 1) return 0;
  const pool = Array.from({ length: count }, (_, i) => i).filter((i) => i !== previous);
  return pool[Math.floor(random() * pool.length)];
}

// 아직 못 찾은 정답 중 하나. 다 찾았으면 null.
export function pickHintTarget(found, total, random = Math.random) {
  const left = Array.from({ length: total }, (_, i) => i).filter((i) => !found.has(i));
  if (left.length === 0) return null;
  return left[Math.floor(random() * left.length)];
}
