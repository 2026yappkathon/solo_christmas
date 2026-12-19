// T25 칭호 메달. DESIGN.md 규칙대로 도트 그림(SVG rect, 팔레트 색만, 그라데이션·둥근 모서리 없음)으로 그린다.
// 그림은 코드가 칸(도트)을 계산해 만든다 — 크기마다 따로 그리지 않아도 되고, 그림 파일이 오면 이 파일만 바꾸면 된다.
// size="large" 는 메달에 칭호 이름을 새긴다. shine 은 화면에 하나만 켠다 (반짝임이 여럿이면 눈이 갈 곳이 없다).
import './emblem.css';

// 메달은 그림 에셋이라 8.3 처럼 3.1 팔레트 HEX 를 그대로 쓴다 (tan·brown 은 에셋 전용 색).
const PALETTE = {
  gold: { face: '#FFD60B', light: '#FFFFFF', shade: '#EAC47B', rim: '#B17D45', rimLight: '#EAC47B', deep: '#6B3F36' },
  silver: { face: '#C3C8D0', light: '#FFFFFF', shade: '#98A1AE', rim: '#738091', rimLight: '#C3C8D0', deep: '#434B56' },
};
const RIBBON = '#E13B3F';
const OUTLINE = '#2D3239'; // 6.5 그래픽 아웃라인 — 바깥 1도트 안쪽에 60% 로 덮는다

// size 별 칸 수와 도트 크기. 가운데 글리프는 크기와 상관없이 한 도트 4px(UI 도트).
const SPEC = {
  small: { n: 32, dot: 2, rim: 4, ridges: 16, band: 2 },
  large: { n: 56, dot: 4, rim: 6, ridges: 24, band: 3 },
};

// 7×7 글리프 (# = 칠함)
const GLYPHS = {
  '★': ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  '❄': ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'],
  '✦': ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
};
const SPARKLE = ['..#..', '..#..', '##.##', '..#..', '..#..'];

export function glyphFor(titleId) {
  if (titleId?.startsWith('champion-')) return '★';
  if (titleId === 'survivor') return '❄';
  return '✦';
}

// 칸마다 무슨 색인지 정한다: 리본 두 갈래 → 그 위에 톱니 테두리·안쪽 선·메달 면.
function drawMedal({ n, rim, ridges, band }) {
  const h = Math.round(n * 1.3);
  const grid = Array.from({ length: h }, () => Array(n).fill(null));
  const c = (n - 1) / 2;
  const R = n / 2;

  // 리본: 아래로 갈수록 바깥으로 1도트씩 비켜 가는 띠, 끝은 V 자로 파인다
  const w = Math.round(n * 0.24);
  const y0 = Math.round(n * 0.6);
  const notch = Math.round(w / 2);
  for (let y = y0; y < h; y += 1) {
    const start = n / 2 - w + 1 - Math.floor((y - y0) / 3);
    const t = y - (h - 1 - notch);
    const cut = t > 0 ? (t * (w / 2 - 1)) / notch : -1;
    for (let i = 0; i < w; i += 1) {
      if (Math.abs(i - (w - 1) / 2) < cut) continue;
      const x = start + i;
      if (x >= 0) { grid[y][x] = 'ribbon'; grid[y][n - 1 - x] = 'ribbon'; }
    }
  }

  // 메달: 톱니 테두리(밝은 칸·어두운 칸 번갈아, 밝은 칸은 1도트 들어감) → 진한 안쪽 선 → 면
  const faceR = R - rim - 1;
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      const dx = x - c;
      const dy = y - c;
      const d = Math.hypot(dx, dy);
      const sector = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * ridges) % 2;
      if (d >= R - sector) continue;
      if (d >= R - rim) grid[y][x] = sector ? 'rimLight' : 'rim';
      else if (d >= faceR) grid[y][x] = 'deep';
      else if (d >= faceR - band && dx + dy < -faceR * 0.6) grid[y][x] = 'light'; // 왼쪽 위가 밝다 (8.2 광원)
      else if (d >= faceR - band && dx + dy > faceR * 0.6) grid[y][x] = 'shade';
      else grid[y][x] = 'face';
    }
  }
  return { grid, h, faceR, c };
}

// 같은 색 칸을 줄마다 이어 붙여 path 하나로 만든다
function runsToPath(grid, test) {
  let d = '';
  grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!test(row[x], x, y)) { x += 1; continue; }
      const from = x;
      while (x < row.length && test(row[x], x, y)) x += 1;
      d += `M${from} ${y}h${x - from}v1h${from - x}z`;
    }
  });
  return d;
}

function bitmapPath(rows, ox = 0, oy = 0) {
  let d = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') d += `M${ox + x} ${oy + y}h1v1h-1z`; }));
  return d;
}

const cache = new Map();
function medalArt(size, metal) {
  const key = `${size}-${metal}`;
  if (cache.has(key)) return cache.get(key);
  const spec = SPEC[size];
  const { grid, h, faceR, c } = drawMedal(spec);
  const colors = { ...PALETTE[metal], ribbon: RIBBON };
  const layers = Object.keys(colors).map((k) => [colors[k], runsToPath(grid, (v) => v === k)]);
  // 실루엣 가장 바깥 1도트 (상하좌우 이웃 중 빈 칸이 있는 칸)
  const empty = (x, y) => !grid[y]?.[x];
  const outline = runsToPath(grid, (v, x, y) => v && (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1)));
  // 반짝임: 면 왼쪽 위
  const sx = Math.round(c - faceR * 0.62) - 2;
  const art = { ...spec, h, faceR, c, layers, outline, sparkle: bitmapPath(SPARKLE, sx, sx) };
  cache.set(key, art);
  return art;
}

function Glyph({ glyph, color }) {
  const rows = GLYPHS[glyph] ?? GLYPHS['★'];
  return (
    <svg className="emblem__glyph" viewBox="0 0 7 7" width={28} height={28} shapeRendering="crispEdges" aria-hidden="true">
      <path fill={color} d={bitmapPath(rows)} />
    </svg>
  );
}

export default function Emblem({ name, glyph = '★', metal = 'gold', size = 'small', shine = false }) {
  const art = medalArt(size, metal);
  const { n, h, dot, faceR, c } = art;
  const className = ['emblem', `emblem--${size}`, shine && 'emblem--shine'].filter(Boolean).join(' ');
  const faceBox = Math.floor(faceR * 2) * dot;
  const faceAt = Math.round(c - faceR + 0.5) * dot;
  return (
    <span className={className} style={{ width: n * dot, height: h * dot }} aria-hidden={size === 'large' ? undefined : true}>
      <svg className="emblem__art" viewBox={`0 0 ${n} ${h}`} width={n * dot} height={h * dot} shapeRendering="crispEdges" aria-hidden="true">
        {art.layers.map(([fill, d]) => d && <path key={fill + d.length} fill={fill} d={d} />)}
        <path fill={OUTLINE} fillOpacity="0.6" d={art.outline} />
        {shine && <path className="emblem__sparkle" fill={PALETTE[metal].light} d={art.sparkle} />}
      </svg>
      <span className="emblem__face" style={{ left: faceAt, top: faceAt, width: faceBox, height: faceBox }}>
        <Glyph glyph={glyph} color={PALETTE[metal].deep} />
        {size === 'large' && <span className="emblem__name">{name}</span>}
      </span>
    </span>
  );
}
