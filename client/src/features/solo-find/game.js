// 솔로 찾기의 배치·점수 규칙. 화면과 떨어진 순수 함수라 node --test 로 검사한다 (test/solo-find.test.js).
export const GAME_SECONDS = 60;
export const MAX_SCORE = 60; // docs/contract.md solo-find maxScore (남은 초)
export const SOLO_COUNT = 5;
export const COUPLE_COUNT = 50;
export const COUPLE_VARIANTS = 3;
export const SOLO_VARIANTS = 2;

// 장면 좌표계. 칸 하나에 한 명만 두고 칸 안에서만 흔들어 겹치지 않게 한다.
export const SCENE_WIDTH = 360;
export const SCENE_HEIGHT = 520;
export const CELL = 40;
export const ITEM_SIZE = 32;
const COLS = Math.floor(SCENE_WIDTH / CELL);
const ROWS = Math.floor(SCENE_HEIGHT / CELL);
const JITTER = (CELL - ITEM_SIZE) / 2;

// 시드가 같으면 같은 판이 나오는 난수 (mulberry32). 0 이상 1 미만.
export function createRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// [{ id, kind: 'couple' | 'solo', variant, x, y }] — x·y 는 사람 칸의 중심.
export function layoutScene(seed) {
  const rng = createRng(seed);
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const total = COUPLE_COUNT + SOLO_COUNT;
  return cells.slice(0, total).map((cell, i) => {
    const kind = i < SOLO_COUNT ? 'solo' : 'couple';
    const variants = kind === 'solo' ? SOLO_VARIANTS : COUPLE_VARIANTS;
    return {
      id: i,
      kind,
      variant: Math.floor(rng() * variants) + 1,
      x: (cell % COLS) * CELL + CELL / 2 + (rng() * 2 - 1) * JITTER,
      y: Math.floor(cell / COLS) * CELL + CELL / 2 + (rng() * 2 - 1) * JITTER,
    };
  });
}

export function overlaps(a, b) {
  return Math.abs(a.x - b.x) < ITEM_SIZE && Math.abs(a.y - b.y) < ITEM_SIZE;
}

// 점수 = 남은 초. 정수로, 0 ~ MAX_SCORE 로 자른다.
export function scoreFor(secondsLeft) {
  return Math.min(Math.max(Math.floor(secondsLeft), 0), MAX_SCORE);
}
