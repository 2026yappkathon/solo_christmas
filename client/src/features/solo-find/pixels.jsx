// 솔로 찾기의 도트 그림 — 사람(혼자·커플)과 정답 동그라미. 이모지 대신 DESIGN.md 3.1 팔레트로 그린다.
// 그림은 글자 지도(MAP)로 적고, 칸 1개 = 1도트. 사람은 1도트 = 2px 고정(6.1 --dot-art).
// 6.5 아웃라인: 실루엣 가장 바깥 도트 위에 gray-900 60% 를 덮는다.
const OUTLINE = '#2D3239';
const OUTLINE_OPACITY = 0.6;
const ART_DOT_PX = 2;
const SKIN = '#EAC47B';
const HEART = '#E13B3F';

const HAIRS = ['#6B3F36', '#B17D45', '#181818', '#FFD60B', '#C3C8D0'];
const SHIRTS = ['#E13B3F', '#5F95D2', '#759A3B', '#FFD60B', '#FFFFFF', '#448108', '#B7CFEA', '#738091'];
const PANTS = ['#434B56', '#6B3F36', '#5A6472', '#185F29'];
const SHOES = '#181818';

const PERSON = [
  '..hhh..',
  '.hhhhh.',
  '.hfffh.',
  '..fff..',
  '.sssss.',
  'sssssss',
  'fsssssf',
  '.sssss.',
  '.ll.ll.',
  '.ll.ll.',
  '.ll.ll.',
  '.bb.bb.',
];
const HEART_MAP = ['.r.r.', 'rrrrr', '.rrr.', '..r..'];
const PERSON_W = PERSON[0].length;
const PERSON_H = PERSON.length;
const COUPLE_GAP = 0; // 두 사람 팔이 맞닿게 붙인다
const HEART_H = HEART_MAP.length + 1;

// 색 지도(행 배열, 칸 = 색 또는 null) → 채움 rect + 바깥 1도트 아웃라인 rect.
function cellsToRects(grid, keyPrefix) {
  const filled = (x, y) => Boolean(grid[y]?.[x]);
  const fills = [];
  const outline = [];
  grid.forEach((row, y) => row.forEach((color, x) => {
    if (!color) return;
    fills.push(<rect key={`${keyPrefix}${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />);
    const edge = !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
    if (edge) outline.push(`M${x} ${y}h1v1h-1z`);
  }));
  return [
    ...fills,
    outline.length > 0 && <path key={`${keyPrefix}outline`} d={outline.join('')} fill={OUTLINE} fillOpacity={OUTLINE_OPACITY} />,
  ];
}

function paint(map, palette, offsetX = 0, offsetY = 0, grid = []) {
  map.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    const gy = y + offsetY;
    grid[gy] = grid[gy] ?? [];
    grid[gy][x + offsetX] = palette[ch];
  }));
  return grid;
}

const look = (seed) => ({
  h: HAIRS[seed % HAIRS.length],
  f: SKIN,
  s: SHIRTS[(seed * 3 + 1) % SHIRTS.length],
  l: PANTS[(seed * 5 + 2) % PANTS.length],
  b: SHOES,
});

function Sprite({ grid, width, height }) {
  return (
    <svg
      className="sf-sprite"
      viewBox={`0 0 ${width} ${height}`}
      width={width * ART_DOT_PX}
      height={height * ART_DOT_PX}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {cellsToRects(grid, '')}
    </svg>
  );
}

// 혼자인 사람. seed 로 머리·옷 색을 고른다.
export function Solo({ seed }) {
  return <Sprite grid={paint(PERSON, look(seed))} width={PERSON_W} height={PERSON_H} />;
}

// 커플 = 두 사람 + (seed 가 짝수면) 머리 위 하트.
export function Couple({ seed }) {
  const withHeart = seed % 2 === 0;
  const top = withHeart ? HEART_H : 0;
  const width = PERSON_W * 2 + COUPLE_GAP;
  const grid = [];
  paint(PERSON, look(seed), 0, top, grid);
  paint(PERSON, look(seed + 2), PERSON_W + COUPLE_GAP, top, grid);
  if (withHeart) paint(HEART_MAP, { r: HEART }, Math.floor((width - HEART_MAP[0].length) / 2), 0, grid);
  return <Sprite grid={grid} width={width} height={PERSON_H + top} />;
}

// 정답 동그라미. 16×16 도트 원을 계단식으로 그린다(CSS border-radius 대신). dashed 면 칸을 건너뛴다.
const RING_SIZE = 16;
const RING_OUTER = 8;
const RING_INNER = 6.5;
const RING_CELLS = (() => {
  const cells = [];
  const c = RING_SIZE / 2;
  for (let y = 0; y < RING_SIZE; y += 1) {
    for (let x = 0; x < RING_SIZE; x += 1) {
      const d = Math.hypot(x + 0.5 - c, y + 0.5 - c);
      if (d < RING_OUTER && d >= RING_INNER) cells.push({ x, y, angle: Math.atan2(y + 0.5 - c, x + 0.5 - c) });
    }
  }
  return cells;
})();
const DASH_SEGMENTS = 12;

// 방어막 = 원 안쪽을 같은 색으로 옅게 채운다.
const SHIELD_CELLS = (() => {
  const cells = [];
  const c = RING_SIZE / 2;
  for (let y = 0; y < RING_SIZE; y += 1) {
    for (let x = 0; x < RING_SIZE; x += 1) {
      if (Math.hypot(x + 0.5 - c, y + 0.5 - c) < RING_INNER) cells.push({ x, y });
    }
  }
  return cells;
})();
const SHIELD_OPACITY = 0.25;
const cellsPath = (cells) => cells.map(({ x, y }) => `M${x} ${y}h1v1h-1z`).join('');

export function Ring({ dashed = false, shield = false }) {
  const cells = dashed
    ? RING_CELLS.filter(({ angle }) => Math.floor(((angle + Math.PI) / (2 * Math.PI)) * DASH_SEGMENTS) % 2 === 0)
    : RING_CELLS;
  return (
    <svg className="sf-ring-art" viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} shapeRendering="crispEdges" aria-hidden="true">
      {shield && <path d={cellsPath(SHIELD_CELLS)} fill="currentColor" fillOpacity={SHIELD_OPACITY} />}
      <path d={cellsPath(cells)} fill="currentColor" />
    </svg>
  );
}

// 총알 구멍. k = 구멍(black-900), d = 그을린 테(gray-900), c = 금(gray-700). 1도트 = 3px.
const HOLE_DOT_PX = 3;
const HOLE_MAP = [
  '.....c.....',
  '.c...c...c.',
  '..c.ddd.c..',
  '...dkkkd...',
  '..dkkkkkd..',
  'ccdkkkkkdcc',
  '..dkkkkkd..',
  '...dkkkd...',
  '..c.ddd..c.',
  '.c...c....c',
  '.....c.....',
];
const HOLE_PALETTE = { k: '#181818', d: '#2D3239', c: '#5A6472' };
const HOLE_SIZE = HOLE_MAP.length;
const HOLE_GRID = paint(HOLE_MAP, HOLE_PALETTE);

export function BulletHole() {
  return (
    <svg
      className="sf-hole-art"
      viewBox={`0 0 ${HOLE_SIZE} ${HOLE_SIZE}`}
      width={HOLE_SIZE * HOLE_DOT_PX}
      height={HOLE_SIZE * HOLE_DOT_PX}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {HOLE_GRID.map((row, y) => row?.map((color, x) => color && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={color} />))}
    </svg>
  );
}
