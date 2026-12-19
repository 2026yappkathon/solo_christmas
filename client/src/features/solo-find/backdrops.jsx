// 디자이너 그림이 오기 전 장면 배경 자리표시. 단순 도형 SVG 라 색을 직접 쓴다 (그림 파일이 오면 통째로 대체된다).
// 색은 DESIGN.md 3.1 팔레트 HEX 만. 도형 가장자리는 crispEdges 로 계단처럼 그린다.
// 좌표계는 300×400 (장면 aspect 3/4). 사람이 서는 아래쪽은 비워 두고 위쪽에만 배경을 그린다.
const W = 300;
const H = 400;

const STARS = [[24, 18], [70, 40], [118, 14], [186, 30], [232, 12], [276, 44], [150, 52], [40, 66]];
const LIGHT_COLORS = ['#E13B3F', '#FFD60B', '#B7CFEA', '#759A3B'];

function Svg({ children }) {
  return (
    <svg className="sf-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      {children}
    </svg>
  );
}

function Stars() {
  return STARS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#FFFFFF" />);
}

function StringLights({ y, sag }) {
  const bulbs = Array.from({ length: 13 }, (_, i) => {
    const x = (i / 12) * W;
    return { x, y: y + sag * Math.sin((i / 12) * Math.PI) };
  });
  return (
    <>
      <path d={`M0 ${y} Q${W / 2} ${y + sag * 2} ${W} ${y}`} stroke="#181818" strokeWidth="1.5" fill="none" />
      {bulbs.map((b, i) => <circle key={b.x} cx={b.x} cy={b.y + 3} r="3.5" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} />)}
    </>
  );
}

function Building({ x, width, top, color }) {
  const windows = [];
  for (let wy = top + 10; wy < 168; wy += 18) {
    for (let wx = x + 7; wx < x + width - 10; wx += 16) windows.push([wx, wy]);
  }
  return (
    <g>
      <rect x={x} y={top} width={width} height={180 - top} fill={color} />
      {windows.map(([wx, wy], i) => <rect key={`${wx}-${wy}`} x={wx} y={wy} width="8" height="10" fill={i % 3 ? '#FFD60B' : '#2D3239'} />)}
    </g>
  );
}

function Tree({ cx, top, height, width }) {
  const tiers = [0, 1, 2].map((i) => {
    const y = top + height * 0.25 * i;
    const half = (width / 2) * ((i + 1) / 3);
    return `${cx},${y} ${cx - half},${y + height * 0.4} ${cx + half},${y + height * 0.4}`;
  });
  return (
    <g>
      <rect x={cx - width * 0.06} y={top + height * 0.9} width={width * 0.12} height={height * 0.1} fill="#6B3F36" />
      {tiers.map((points) => <polygon key={points} points={points} fill="#448108" />)}
      <circle cx={cx} cy={top - 4} r="6" fill="#FFD60B" />
    </g>
  );
}

function Ornaments({ cx, top, height, width }) {
  const dots = [];
  for (let i = 0; i < 18; i += 1) {
    const t = (i + 0.5) / 18;
    const y = top + height * 0.15 + t * height * 0.7;
    const spread = (width / 2) * (0.2 + t * 0.6);
    dots.push([cx + spread * Math.sin(i * 2.4), y]);
  }
  return dots.map(([x, y], i) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill={LIGHT_COLORS[i % LIGHT_COLORS.length]} />);
}

function StreetArt() {
  return (
    <Svg>
      <rect width={W} height={H} fill="#2D3239" />
      <Stars />
      <circle cx="250" cy="34" r="14" fill="#FFFFFF" />
      <Building x={0} width={64} top={78} color="#434B56" />
      <Building x={64} width={58} top={100} color="#5A6472" />
      <Building x={122} width={70} top={70} color="#434B56" />
      <Building x={192} width={52} top={96} color="#5A6472" />
      <Building x={244} width={56} top={84} color="#434B56" />
      <StringLights y={60} sag={14} />
      <rect y="176" width={W} height={H - 176} fill="#C3C8D0" />
      <rect y="176" width={W} height="8" fill="#98A1AE" />
      {[22, 278].map((x) => (
        <g key={x}>
          <rect x={x - 2} y="118" width="4" height="62" fill="#181818" />
          <circle cx={x} cy="116" r="7" fill="#FFD60B" />
        </g>
      ))}
    </Svg>
  );
}

function PlazaArt() {
  return (
    <Svg>
      <rect width={W} height={H} fill="#2D3239" />
      <Stars />
      <rect x="0" y="110" width="60" height="100" fill="#434B56" />
      <rect x="240" y="96" width="60" height="114" fill="#434B56" />
      <rect y="200" width={W} height={H - 200} fill="#FFFFFF" />
      <ellipse cx="150" cy="208" rx="70" ry="9" fill="#C3C8D0" />
      <Tree cx={150} top={30} height={170} width={170} />
      <Ornaments cx={150} top={30} height={170} width={170} />
      <StringLights y={24} sag={10} />
    </Svg>
  );
}

function CafeArt() {
  const tiles = [];
  for (let ty = 164; ty < H; ty += 24) {
    for (let tx = 0; tx < W; tx += 24) {
      if (((tx + ty) / 24) % 2 === 0) tiles.push([tx, ty]);
    }
  }
  return (
    <Svg>
      <rect width={W} height={H} fill="#6B3F36" />
      {[30, 170].map((x) => (
        <g key={x}>
          <rect x={x} y="18" width="100" height="78" fill="#2D3239" stroke="#181818" strokeWidth="5" />
          {[[18, 20], [52, 44], [80, 26], [34, 60], [70, 66]].map(([dx, dy]) => <circle key={`${dx}-${dy}`} cx={x + dx} cy={18 + dy} r="2" fill="#FFFFFF" />)}
        </g>
      ))}
      <StringLights y={12} sag={6} />
      <rect y="108" width={W} height="56" fill="#2D3239" />
      <rect x="30" y="92" width="34" height="22" fill="#C3C8D0" />
      <rect x="236" y="96" width="26" height="18" fill="#EAC47B" />
      <rect y="164" width={W} height={H - 164} fill="#C3C8D0" />
      {tiles.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="24" height="24" fill="#FFFFFF" />)}
      <ellipse cx="150" cy="276" rx="42" ry="24" fill="#B17D45" />
      <Tree cx={150} top={250} height={34} width={40} />
    </Svg>
  );
}

const ART = { street: StreetArt, plaza: PlazaArt, cafe: CafeArt };

export default function Backdrop({ id }) {
  const Art = ART[id];
  return Art ? <Art /> : null;
}
