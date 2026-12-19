// 솔로 찾기의 판정·점수 규칙. 화면과 떨어진 순수 함수라 node --test 로 검사한다 (test/solo-find.test.js).
export const GAME_SECONDS = 60;
export const MAX_SCORE = 60; // docs/contract.md solo-find maxScore (남은 초)
export const TARGET_COUNT = 5;
export const LIVES = 3;
export const HINT_PENALTY_SECONDS = 5;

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

// 'playing' · 'won'(다 찾음) · 'dead'(목숨 0) · 'timeout'(시간 끝). 다 찾은 것이 가장 먼저다.
export function gameStatus({ foundCount, lives, secondsLeft }) {
  if (foundCount >= TARGET_COUNT) return 'won';
  if (lives <= 0) return 'dead';
  if (secondsLeft <= 0) return 'timeout';
  return 'playing';
}

// 점수 = 다 찾았을 때만 남은 초 (정수, 0 ~ MAX_SCORE). 못 찾고 끝나면 0.
export function scoreFor(status, secondsLeft) {
  if (status !== 'won') return 0;
  return Math.min(Math.max(Math.floor(secondsLeft), 0), MAX_SCORE);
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
