// 솔로 눈사람 마스코트 — 로딩·빈 화면에서 한마디 한다 (듀오링고의 마스코트 자리).
// DESIGN.md 5.4: 이모지 금지라 팔레트 색으로 도트를 직접 찍는다. UI 도트 4px(size=4)가 기본.
import './mascot.css';

// 한 글자 = 한 도트. '.' 은 빈칸.
const PIXELS = [
  '....RRRR.....',
  '...RRRRRR....',
  '..RRRRRRRRW..',
  '.WWWWWWWWW...',
  '..wwwwwwww...',
  '..wkwwwwkw...',
  '..wwwwYYww...',
  '..wwkkkkww...',
  '...wwwwww....',
  '..GGGGGGGGG..',
  '.wwwwwwwGGw..',
  'wwwwwkwwwwww.',
  'wwwwwwwwwwwws',
  'wwwwwkwwwwwws',
  '.wwwwwwwwwws.',
  '..ssssssssss.',
];

const COLORS = {
  R: 'var(--px-red-500)',
  W: 'var(--px-white-100)',
  w: 'var(--px-white-100)',
  s: 'var(--px-gray-200)',
  k: 'var(--px-gray-900)',
  Y: 'var(--px-yellow-400)',
  G: 'var(--px-green-600)',
};

// 상황별 한마디. 화면마다 골라 쓴다.
export const MASCOT_LINES = {
  writingTitle: '오늘 밤 기록을 보고 칭호를 짓고 있어요...',
  loading: '불러오는 중...',
  emptyTree: '트리가 아직 허전해요. 장식 하나면 완성이에요.',
  noGames: '아직 끝낸 게임이 없어요. 한 판 하고 올까요?',
};

const WIDTH = PIXELS[0].length;
const HEIGHT = PIXELS.length;

export default function Mascot({ line, size = 4 }) {
  return (
    <figure className="mascot">
      <svg
        className="mascot__art"
        role="img"
        aria-label="솔로 눈사람"
        width={WIDTH * size}
        height={HEIGHT * size}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        shapeRendering="crispEdges"
      >
        {PIXELS.flatMap((row, y) =>
          [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={COLORS[c]} />)),
        )}
      </svg>
      {line && <figcaption className="mascot__line">{line}</figcaption>}
    </figure>
  );
}
