// G4 커플 갈라놓기 규칙 (순수 함수). 화면은 index.jsx.
// 한 판에 커플은 늘 50쌍, 한 쌍에 2점 → 다 갈라놓으면 100점 = docs/contract.md couple-split maxScore.
export const LANES = 3;
export const GAME_SECONDS = 35;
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

// 속도: 솔로와 안 부딪히고 버틴 시간만큼 빨라지고, 부딪히면 처음 속도로 돌아간다. 단위는 1초에 무대 높이의 몇 배.
const ROW_GAP = 0.38; // 줄 사이 거리 (무대 높이 = 1)
const FIRST_SPEED = 0.55;
const LAST_SPEED = 1.15;
const SPEED_UP_SECONDS = 25; // 처음 속도에서 최고 속도까지 걸리는 시간
export const SPEED_LEVELS = 5;

const ramp = (cleanFor) => Math.min(1, cleanFor / SPEED_UP_SECONDS);
export const speedAt = (cleanFor) => FIRST_SPEED + (LAST_SPEED - FIRST_SPEED) * ramp(cleanFor);
// 화면에 보여 줄 속도 단계 1~5
export const speedLevel = (cleanFor) => Math.min(SPEED_LEVELS, 1 + Math.floor(ramp(cleanFor) * SPEED_LEVELS));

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
  return kinds.map((kind, i) => {
    const t = i / (kinds.length - 1);
    const lanes = shuffle([0, 1, 2], random);
    // 커플 줄: 커플 + 솔로 0~2명 · 솔로 줄: 1~2명. 뒤로 갈수록 두 명이 자주 나와 빈 줄이 줄어든다
    const solos = random() < 0.25 + 0.6 * t ? 2 : kind === 'couple' ? Math.floor(random() * 2) : 1;
    const items = kind === 'couple' ? [{ kind, lane: lanes[0] }] : [];
    const free = kind === 'couple' ? lanes.slice(1) : lanes;
    free.slice(0, solos).forEach((lane) => items.push({ kind: 'solo', lane }));
    return { at: i * ROW_GAP, items }; // at = 이만큼 달렸을 때 나온다
  });
}

export function spawnRow(row, rowIndex) {
  return row.items.map((item) => ({
    id: `${rowIndex}-${item.lane}`,
    ...item,
    y: START_Y,
    hitFor: null, // 부딪힌 뒤 지난 시간(초). null = 아직
  }));
}

// moved = 이번 프레임에 달린 거리. 모두 같은 속도로 내려와 줄 간격이 유지된다.
export function stepItem(item, dt, moved) {
  return item.hitFor === null ? { ...item, y: item.y + moved } : { ...item, hitFor: item.hitFor + dt };
}

export const touches = (item, lane) =>
  item.hitFor === null && item.lane === lane && item.y >= HIT_TOP && item.y <= HIT_BOTTOM;

// 부딪힌 물체는 캐릭터 바로 앞에 멈춰 효과를 보여 준다.
export const hitItem = (item) => ({ ...item, y: HIT_TOP, hitFor: 0 });

export const isGone = (item) => item.y > GONE_Y || (item.hitFor !== null && item.hitFor >= HIT_SECONDS);

export const moveLane = (lane, by) => Math.max(0, Math.min(LANES - 1, lane + by));

export const finalScore = (couples, solos) => Math.max(0, couples * COUPLE_POINTS - solos * SOLO_PENALTY);
