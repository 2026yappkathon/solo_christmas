// G4 커플 갈라놓기 규칙 (순수 함수). 화면은 index.jsx.
// 한 판에 커플은 늘 50쌍, 한 쌍에 2점 → 다 갈라놓으면 100점 = docs/contract.md couple-split maxScore.
export const LANES = 3;
export const GAME_SECONDS = 40;
export const COUPLE_ROWS = 50;
export const SOLO_ROWS = 20; // 커플 없이 솔로만 내려오는 줄
export const COUPLE_POINTS = 2;
export const SOLO_PENALTY = 3;
export const MAX_SCORE = COUPLE_ROWS * COUPLE_POINTS;

export const RUNNER_Y = 0.84; // 달리는 캐릭터의 세로 위치 (0 = 위, 1 = 아래)
const HIT_TOP = 0.7; // 이 높이부터 HIT_BOTTOM 까지가 부딪히는 구간
const HIT_BOTTOM = 0.88;
export const HIT_SECONDS = 0.6; // 갈라지는 모습·주저앉은 모습을 보여 주는 시간
const START_Y = -0.1;
const GONE_Y = 1.15;

const FIRST_GAP = 0.74;
const LAST_GAP = 0.34; // 줄 사이 간격(초). 뒤로 갈수록 촘촘하다
const FIRST_FALL = 1.8;
const LAST_FALL = 0.9; // 위에서 캐릭터까지 내려오는 시간(초). 뒤로 갈수록 빠르다

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// 이 판에 내려올 줄 전부. 한 줄에 커플은 많아야 한 쌍이고, 빈 라인이나 커플 라인이 늘 있어 피할 수 있다.
export function buildRows(random = Math.random) {
  const kinds = shuffle([...Array(COUPLE_ROWS).fill('couple'), ...Array(SOLO_ROWS).fill('solo')], random);
  let at = 0.3;
  return kinds.map((kind, i) => {
    const t = i / (kinds.length - 1);
    const lanes = shuffle([0, 1, 2], random);
    // 커플 줄: 커플 + 솔로 0~2명 · 솔로 줄: 1~2명. 뒤로 갈수록 두 명이 자주 나와 빈 줄이 줄어든다
    const solos = random() < 0.25 + 0.6 * t ? 2 : kind === 'couple' ? Math.floor(random() * 2) : 1;
    const items = kind === 'couple' ? [{ kind, lane: lanes[0] }] : [];
    const free = kind === 'couple' ? lanes.slice(1) : lanes;
    free.slice(0, solos).forEach((lane) => items.push({ kind: 'solo', lane }));
    const row = { at, fall: FIRST_FALL + (LAST_FALL - FIRST_FALL) * t, items };
    at += FIRST_GAP + (LAST_GAP - FIRST_GAP) * t;
    return row;
  });
}

export function spawnRow(row, rowIndex) {
  return row.items.map((item) => ({
    id: `${rowIndex}-${item.lane}`,
    ...item,
    y: START_Y,
    speed: (RUNNER_Y - START_Y) / row.fall,
    hitFor: null, // 부딪힌 뒤 지난 시간(초). null = 아직
  }));
}

export function stepItem(item, dt) {
  return item.hitFor === null ? { ...item, y: item.y + item.speed * dt } : { ...item, hitFor: item.hitFor + dt };
}

export const touches = (item, lane) =>
  item.hitFor === null && item.lane === lane && item.y >= HIT_TOP && item.y <= HIT_BOTTOM;

// 부딪힌 물체는 캐릭터 바로 앞에 멈춰 효과를 보여 준다.
export const hitItem = (item) => ({ ...item, y: HIT_TOP, hitFor: 0 });

export const isGone = (item) => item.y > GONE_Y || (item.hitFor !== null && item.hitFor >= HIT_SECONDS);

export const moveLane = (lane, by) => Math.max(0, Math.min(LANES - 1, lane + by));

export const finalScore = (couples, solos) => Math.max(0, couples * COUPLE_POINTS - solos * SOLO_PENALTY);
