// 솔로냥 — 솔로 천국의 문지기 고양이. 프롤로그·게임판·완성 화면에서 이야기를 끌고 간다.
// DESIGN.md 5.4: 이모지 금지라 팔레트 색으로 도트를 직접 찍는다. 테두리(o)는 코드가 바깥 한 칸에 자동으로 두른다.
import './solo-cat.css';

// 한 글자 = 한 도트. '.' 빈칸, k 몸, R 모자, W 모자 털, E 눈 자리, M 입 자리 (표정이 덮어쓴다).
const BASE = [
  '...........RRR......',
  '.........RRRRRR.....',
  '........RRRRRRRR....',
  '...kk..RRRRRRRRRR...',
  '...kkkWWWWWWWWWWRR..',
  '...kkkWWWWWWWWWW.RR.',
  '...kkkkkkkkkkkkk..WW',
  '...kkkkkkkkkkkkk..WW',
  '...kkkkkkkkkkkkk....',
  '...kkEEkkkkkkEEk....',
  '...kkEEkkkkkkEEk....',
  '.k.kkkkkkMkkkkkk....',
  'kk.kkkkkkkkkkkkk....',
  'kk.kkkkkkkkkkkkk....',
  'kkkkkkkkkkkkkkkk....',
  '.kkkkkkkkkkkkkkk....',
  '...kkk.kkkkk.kkk....',
  '...kkk.kkkkk.kkk....',
];

// 표정마다 눈·입 자리에 찍을 도트 [x, y, 색].
const MOODS = {
  normal: [[5, 9, 'Y'], [6, 9, 'Y'], [5, 10, 'Y'], [6, 10, 'Y'], [13, 9, 'Y'], [14, 9, 'Y'], [13, 10, 'Y'], [14, 10, 'Y']],
  smug: [[5, 10, 'Y'], [6, 10, 'Y'], [13, 10, 'Y'], [14, 10, 'Y'], [10, 12, 'p']],
  happy: [[5, 9, 'Y'], [4, 10, 'Y'], [6, 10, 'Y'], [14, 9, 'Y'], [13, 10, 'Y'], [15, 10, 'Y'], [9, 11, 'R'], [9, 12, 'R']],
};

const COLORS = {
  k: 'var(--px-gray-900)',
  R: 'var(--px-red-500)',
  W: 'var(--px-white-100)',
  Y: 'var(--px-yellow-400)',
  p: 'var(--px-gray-600)',
  o: 'var(--px-gray-600)',
};

function draw(mood) {
  const grid = BASE.map((row) => [...row.replace(/[EM]/g, 'k')]);
  for (const [x, y, c] of MOODS[mood] ?? MOODS.normal) grid[y][x] = c;
  // 바깥 테두리: 한 칸 여백을 두고, 그림과 맞닿은 빈칸을 o 로 칠한다.
  const w = grid[0].length + 2;
  const h = grid.length + 2;
  const at = (x, y) => (y >= 1 && y <= grid.length && x >= 1 && x <= grid[0].length ? grid[y - 1][x - 1] : '.');
  const cells = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let c = at(x, y);
      if (c === '.' && [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].some((n) => n !== '.' && n !== 'o')) c = 'o';
      if (c !== '.') cells.push({ x, y, c });
    }
  }
  return { w, h, cells };
}

export default function SoloCat({ mood = 'normal', size = 4, bob = true }) {
  const { w, h, cells } = draw(mood);
  return (
    <svg
      className={`solo-cat${bob ? ' solo-cat--bob' : ''}`}
      role="img"
      aria-label="솔로냥"
      width={w * size}
      height={h * size}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
    >
      {cells.map(({ x, y, c }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />
      ))}
    </svg>
  );
}
