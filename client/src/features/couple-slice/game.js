// G2 커플템 부수기의 규칙. 좌표는 무대 기준 비율(0~1, y 는 아래로 커진다). 화면 코드는 index.jsx.
export const GAME_SECONDS = 60; // 한 판 길이. 늘어나지 않는다
export const PENALTY_SECONDS = 1; // 감점 물체를 자르면 남은 시간도 이만큼 줄어든다
export const STAGE_RATIO = 4 / 3; // 무대 세로 ÷ 가로
export const SLICED_SHOW = 0.5; // 잘린 조각이 날아가는 시간(초). couple-slice.css 의 애니메이션 길이와 같다
export const TRAIL_SECONDS = 0.18; // 칼자국이 남는 시간
export const LOW_SECONDS = 5; // 이보다 적게 남으면 시간 막대가 경고색이 된다

// 한 판에 준비되는 물체는 매번 120개 (커플템 100 · 감점 20). 개수만 같고 순서는 완전히 무작위다.
// 감점 물체를 잘라 시간이 줄면 그만큼 뒤쪽 물체는 못 보고 끝난다.
export const TOTAL_ITEMS = 120;
export const PENALTY_COUNT = 20;
// 뒤로 갈수록 빨리 나온다. 첫 간격 0.6초 → 마지막 간격 0.4초. 마지막 물체는 끝나기 0.5초 전(59.5초)에 나온다.
const FIRST_GAP = 0.6;
const LAST_GAP = 0.4;

const GRAVITY = 1.3;
const HIT_RADIUS = 0.1; // 무대 가로 기준

// name 은 assets/couple-slice/<name>.png (client/src/assets/README.md)
// 누가 봐도 커플 것인 것만 둔다 (컵·티셔츠·열쇠고리는 그림만으로는 커플템인지 알 수 없어 뺐다).
export const COUPLE_ITEMS = [
  { name: 'item-ring', emoji: '💍' }, // 커플링
  { name: 'item-letter', emoji: '💌' }, // 러브레터
  { name: 'item-chocolate', emoji: '💝' }, // 하트 초콜릿 상자
  { name: 'item-bouquet', emoji: '💐' }, // 꽃다발
  { name: 'item-photo', emoji: '💑' }, // 커플 사진
];
export const PENALTY_ITEMS = [
  { name: 'penalty-tree', emoji: '🎄' },
  { name: 'penalty-santa', emoji: '🎅' },
];

function pick(list, rand) {
  return list[Math.floor(rand() * list.length)];
}

// 물체가 나오는 시각(초) 120개. 판마다 같다.
export const SPAWN_TIMES = (() => {
  const times = [0];
  for (let i = 0; i < TOTAL_ITEMS - 1; i++) {
    times.push(times[i] + FIRST_GAP + ((LAST_GAP - FIRST_GAP) * i) / (TOTAL_ITEMS - 2));
  }
  return times;
})();

// 한 판에 나올 물체 120개의 순서. 감점 20개 · 커플템 100개를 만들어 통째로 섞는다.
// 개수만 고정이라 감점이 연달아 나올 수도 있다. 종류(트리·산타, 커플템 5종)도 그때그때 무작위.
export function buildDeck(rand = Math.random) {
  const deck = [];
  for (let i = 0; i < TOTAL_ITEMS; i++) {
    const penalty = i < PENALTY_COUNT;
    deck.push({ penalty, ...pick(penalty ? PENALTY_ITEMS : COUPLE_ITEMS, rand) });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// 화면 아래에서 위로 던져 올린다. 꼭대기는 무대 높이의 20~50% 지점. kind 는 buildDeck 이 정한 물체.
export function spawnItem(id, kind, rand = Math.random) {
  const x = 0.15 + rand() * 0.7;
  return {
    id,
    ...kind,
    x,
    y: 1.08,
    vx: (0.5 - x) * (0.3 + rand() * 0.4),
    vy: -(1.25 + rand() * 0.3),
    spin: (rand() - 0.5) * 240, // 도/초
    angle: 0,
    slicedFor: null, // 잘린 뒤 흐른 시간(초). null 이면 아직 안 잘림
  };
}

export function stepItem(item, dt) {
  if (item.slicedFor !== null) return { ...item, slicedFor: item.slicedFor + dt };
  return {
    ...item,
    x: item.x + item.vx * dt,
    y: item.y + item.vy * dt,
    vy: item.vy + GRAVITY * dt,
    angle: item.angle + item.spin * dt,
  };
}

// 다 떨어졌거나 잘린 모습을 다 보여 줬으면 치운다.
export function isGone(item) {
  if (item.slicedFor !== null) return item.slicedFor > SLICED_SHOW;
  return item.vy > 0 && item.y > 1.15;
}

// 포인터가 a → b 로 움직인 선분이 물체를 지나갔는가. 빠르게 그어도 건너뛰지 않게 점이 아니라 선분으로 본다.
export function isHit(item, a, b) {
  if (item.slicedFor !== null) return false;
  const ax = a.x - item.x;
  const ay = (a.y - item.y) * STAGE_RATIO;
  const bx = b.x - item.x;
  const by = (b.y - item.y) * STAGE_RATIO;
  const dx = bx - ax;
  const dy = by - ay;
  const length2 = dx * dx + dy * dy;
  const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length2));
  const cx = ax + dx * t;
  const cy = ay + dy * t;
  return cx * cx + cy * cy < HIT_RADIUS * HIT_RADIUS;
}

// 자른 수 − 감점. 0 아래로는 내려가지 않는다.
export function finalScore(hits, penalties) {
  return Math.max(0, hits - penalties);
}
