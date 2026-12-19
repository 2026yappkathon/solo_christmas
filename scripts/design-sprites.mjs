// 실행: node scripts/design-sprites.mjs [미리보기.png]
// 이모지 자리표시를 대신할 도트 그림 생성기 — DESIGN.md v1.2 규칙 (couple-catch-sprites.mjs 와 같은 방식)
//  · 3.1 팔레트 18색만 · 6.5 아웃라인: 실루엣 가장 바깥 1도트에 #2D3239 를 60% 덮어 불투명 픽셀로 합침
//  · 8.1 아이콘 그리드 16도트 · 6.1 게임 그래픽은 1도트 = 2px · 13.4 snake_case (입장 칸 이름은 코드가 하이픈을 써서 그대로 맞춤)
//  · 화면 코드가 <Asset> 에 is-pixel 을 안 붙이는 곳이 있어, 표시 크기에 맞춰 정수 배로 키워 저장한다 (흐려지지 않게)
//    입장 칸 16도트 × 3 = 48px · 커플템 32도트 × 2 = 64px · 로고 24도트 × 3 = 72px · 포인트 16도트 × 4 = 64px
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ASSETS = fileURLToPath(new URL('../client/src/assets/', import.meta.url));
const PREVIEW = process.argv[2];

const P = {
  K: '181818', W: 'FFFFFF', a: 'C3C8D0', b: '98A1AE', c: '738091', d: '5A6472', e: '434B56', f: '2D3239',
  R: 'E13B3F', Y: 'FFD60B', g: '759A3B', G: '448108', D: '185F29', B: '5F95D2', L: 'B7CFEA',
  T: 'EAC47B', N: 'B17D45', M: '6B3F36',
};
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));

class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.px = Array.from({ length: h }, () => Array(w).fill(null)); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y][x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y][x] : null; }
  rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c); }
  disc(cx, cy, r, c) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.set(x, y, c); }
  ring(cx, cy, r0, r1, c) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const d = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2;
      if (d <= r1 * r1 && d > r0 * r0) this.set(x, y, c);
    }
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let dy = 0; dy < t; dy++) for (let dx = 0; dx < t; dx++) this.set(x + dx, y + dy, c);
    }
  }
  // 아래로 갈수록 넓어지는 삼각형 (꼭대기 cx,y0 → 밑변 y1, 반폭 hw)
  tri(cx, y0, y1, hw, c) { for (let y = y0; y <= y1; y++) { const w = Math.round((hw * (y - y0 + 1)) / (y1 - y0 + 1)); this.rect(Math.round(cx - w), y, Math.round(cx + w - 1), y, c); } }
  heart(cx, cy, r, c) { // cx: 가운데 x(두 원 사이), cy: 원 중심 y, r: 원 반지름
    this.disc(cx - r + 0.5, cy, r, c); this.disc(cx + r - 0.5, cy, r, c);
    for (let y = Math.round(cy); y <= Math.round(cy + 2 * r); y++) { const w = Math.round(2 * r * (1 - (y - cy) / (2 * r))); this.rect(Math.round(cx - w), y, Math.round(cx + w - 1), y, c); }
  }
  // 왼쪽 절반을 오른쪽에 거울처럼 복사한다 (좌우 대칭). 빛(왼쪽 위 하이라이트)은 이 뒤에 따로 찍는다.
  mirror() { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w / 2; x++) this.px[y][this.w - 1 - x] = this.px[y][x]; return this; }
  art(rows, x0 = 0, y0 = 0) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && ch !== ' ') { if (!P[ch]) throw new Error(`색 없음: ${ch}`); this.set(x0 + x, y0 + y, ch); } }));
    return this;
  }
}

function outlineSet(g) {
  const s = new Set();
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (!g.get(x, y)) continue;
    if (!g.get(x - 1, y) || !g.get(x + 1, y) || !g.get(x, y - 1) || !g.get(x, y + 1)) s.add(`${x},${y}`);
  }
  return s;
}

// 6.5 아웃라인을 합친 최종 색 (null = 투명)
function flat(g, outlined = true) {
  const edge = outlined ? outlineSet(g) : new Set();
  const o = rgb(P.f);
  return (x, y) => {
    const ch = g.get(x, y);
    if (!ch) return null;
    const c = rgb(P[ch]);
    return edge.has(`${x},${y}`) ? c.map((v, k) => Math.round(v * 0.4 + o[k] * 0.6)) : c;
  };
}

function encode(W, H, pixel) {
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
    const i = Y * (W * 4 + 1) + 1 + X * 4, c = pixel(X, Y);
    if (c) { raw[i] = c[0]; raw[i + 1] = c[1]; raw[i + 2] = c[2]; raw[i + 3] = 255; }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const v of buf) c = crcTable[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const made = [];
function save(g, path, scale) {
  const f = flat(g);
  mkdirSync(`${ASSETS}${path.split('/')[0]}`, { recursive: true });
  writeFileSync(`${ASSETS}${path}.png`, encode(g.w * scale, g.h * scale, (X, Y) => f(Math.floor(X / scale), Math.floor(Y / scale))));
  made.push({ path, f, w: g.w, h: g.h, scale });
}
const icon = (rows) => new Grid(16, 16).art(rows);

// ───────────── 입장 체크 1/3 "1인분" (16도트 × 3) ─────────────
const ENTRY = {
  'cup-ramen': icon([
    '................',
    '................',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    '..WWWWWWWWWWWW..',
    '..WWWWWWWWWWWW..',
    '..RRRRRRRRRRRR..',
    '..RWWRRRRRRWWR..',
    '...RRRRRRRRRR...',
    '...WWWWWWWWWW...',
    '...WWWWWWWWWW...',
    '....WWWWWWWW....',
    '....WWWWWWWW....',
    '.....WWWWWW.....',
    '................',
    '................',
  ]),
  'whole-cake': icon([
    '................',
    '....R..RR..R....',
    '....R..RR..R....',
    '....R..RR..R....',
    '..WWWWWWWWWWWW..',
    '.WWRWWWWRWWWWRW.',
    '.WWWWWWWWWWWWWW.',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    '.WWWWWWWWWWWWWW.',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    '................',
    '................',
    '................',
  ]),
  'lunch-box': icon([
    '................',
    '................',
    '................',
    'RRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRR',
    'RRWWWWWWRRGGGGRR',
    'RRWWWWWWRRGGGGRR',
    'RRWWWWWWRRGGGGRR',
    'RRWWWWWWRRRRRRRR',
    'RRWWWWWWRRWWWWRR',
    'RRWWWWWWRRWRRWRR',
    'RRWWWWWWRRWWWWRR',
    'RRRRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRR',
    '................',
    '................',
  ]),
  'rice-ball': icon([
    '................',
    '.......WW.......',
    '......WWWW......',
    '.....WWWWWW.....',
    '.....WWWWWW.....',
    '....WWWWWWWW....',
    '....WWWWWWWW....',
    '...WWWWWWWWWW...',
    '...WWWWWWWWWW...',
    '..WWWWeeeeWWWW..',
    '..WWWeeeeeeWWW..',
    '.WWWWeeeeeeWWWW.',
    '.WWWWeeeeeeWWWW.',
    '.WWWWeeeeeeWWWW.',
    '................',
    '................',
  ]),
  'hot-pot': icon([
    '................',
    '................',
    '................',
    '...aaaaaaaaaa...',
    '..aRRRWRRRRWRRa.',
    '..aRRRRRRWRRRRa.',
    'cccccccccccccccc',
    'cccccccccccccccc',
    '.cccccccccccccc.',
    '.cccccccccccccc.',
    '.cccccccccccccc.',
    '..cccccccccccc..',
    '..cccccccccccc..',
    '................',
    '................',
    '................',
  ]),
  'cupcake': icon([
    '................',
    '.......RR.......',
    '......RRRR......',
    '.....WWRRWW.....',
    '....WWWWWWWW....',
    '...WWWWWWWWWW...',
    '..WWWWWWWWWWWW..',
    '..WWWWWWWWWWWW..',
    '..TTTTTTTTTTTT..',
    '..TTRTTRTTRTTT..',
    '...TTTTTTTTTT...',
    '...TTRTTRTTRT...',
    '....TTTTTTTT....',
    '....TTTTTTTT....',
    '................',
    '................',
  ]),
  'wine': icon([
    '................',
    '.LLLLLL..LLLLLL.',
    '.LLLLLL..LLLLLL.',
    '.RRRRRR..RRRRRR.',
    '.RRRRRR..RRRRRR.',
    '.RRRRRR..RRRRRR.',
    '..RRRR....RRRR..',
    '...LL......LL...',
    '...LL......LL...',
    '...LL......LL...',
    '...LL......LL...',
    '..LLLL....LLLL..',
    '.LLLLLL..LLLLLL.',
    '................',
    '................',
    '................',
  ]),
  'burger': icon([
    '................',
    '................',
    '.....TTTTTT.....',
    '...TTTTTTTTTT...',
    '..TTWTTTTWTTTT..',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    'GGGGGGGGGGGGGGGG',
    '.GGGGGGGGGGGGGG.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    '................',
    '................',
  ]),
};
// pizza: 동그란 한 판 (도형으로)
{
  const g = new Grid(16, 16);
  g.disc(8, 8, 7.5, 'T'); g.disc(8, 8, 6, 'Y');
  for (const [x, y] of [[4, 4], [10, 4], [7, 7], [3, 10], [11, 10], [7, 12]]) g.rect(x, y, x + 1, y + 1, 'R');
  ENTRY.pizza = g;
}

// ───────────── 입장 체크 2/3 "오늘 저녁 내 옆자리" ─────────────
Object.assign(ENTRY, {
  cat: icon([
    '................',
    '..TT........TT..',
    '..TTT......TTT..',
    '..TTTTTTTTTTTT..',
    '.TTTTNTNNTNTTTT.',
    '.TTTTTTTTTTTTTT.',
    '.TTeeTTTTTTeeTT.',
    '.TTeeTTTTTTeeTT.',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTNNTTTTTT.',
    '.TTTTTNTTNTTTTT.',
    '..TTTTTTTTTTTT..',
    '...TTTTTTTTTT...',
    '....TTTTTTTT....',
    '................',
    '................',
  ]),
  lover: icon([
    '.....RR..RR.....',
    '.....RRRRRR.....',
    '......RRRR......',
    '.NNNN..RR..NNNN.',
    'NNNNNN....NNNNNN',
    'NTTTTN....NTTTTN',
    'NTeTeN....NeTeTN',
    'NTTTTN....NTTTTN',
    '.TTTT......TTTT.',
    '..TT........TT..',
    'RRRRRR....GGGGGG',
    'RRRRRRR..GGGGGGG',
    'RRRRRRR..GGGGGGG',
    'RRRRRRR..GGGGGGG',
    '................',
    '................',
  ]),
  tv: icon([
    '....c......c....',
    '.....c....c.....',
    '......c..c......',
    '.......cc.......',
    'cccccccccccccccc',
    'ccBBBBBBBBBBBBcc',
    'ccBLLBBBBBBBBBcc',
    'ccBLBBBBBBBBBBcc',
    'ccBBBBBBBBBBBBcc',
    'ccBBBBBBBBBBBBcc',
    'ccBBBBBBBBBBBBcc',
    'cccccccccccccccc',
    'cccccccccccccccc',
    '..cc........cc..',
    '................',
    '................',
  ]),
  bouquet: icon([
    '................',
    '......YYYY......',
    '..RRR.YYYY.RRR..',
    '.RRRRRYYYYRRRRR.',
    '.RRRRR.YY.RRRRR.',
    '..RRR.GGGG.RRR..',
    '...GGGGGGGGGG...',
    '...LLLLGGLLLL...',
    '...LLLLLLLLLL...',
    '....LLLLLLLL....',
    '....LLLLLLLL....',
    '.....LLLLLL.....',
    '.....LLLLLL.....',
    '......LLLL......',
    '.......LL.......',
    '................',
  ]),
  'game-pad': icon([
    '................',
    '................',
    '................',
    '................',
    '...aaaaaaaaaa...',
    '..aaaaaaaaaaaa..',
    '.aaaaaaaaaaaaaa.',
    '.aaaeaaaaaaRaaa.',
    '.aaeeeaaaaRaRaa.',
    '.aaaeaaaaaaRaaa.',
    '.aaaaaaaaaaaaaa.',
    '.aaaaa....aaaaa.',
    '..aaa......aaa..',
    '................',
    '................',
    '................',
  ]),
  candle: icon([
    '....YY....YY....',
    '...YYYY..YYYY...',
    '...YYYY..YYYY...',
    '....YY....YY....',
    '...WWWW..WWWW...',
    '...WWWW..WWWW...',
    '...WWWW..WWWW...',
    '...WWWW..WWWW...',
    '...WWWW..WWWW...',
    '...WWWW..WWWW...',
    '...WWWW..WWWW...',
    '..TTTTTTTTTTTT..',
    '.TTTTTTTTTTTTTT.',
    '.TTTTTTTTTTTTTT.',
    '................',
    '................',
  ]),
  teddy: icon([
    '................',
    '..NNN......NNN..',
    '..NTNN....NNTN..',
    '..NNNNNNNNNNNN..',
    '...NNNNNNNNNN...',
    '...NNeNNNNeNN...',
    '...NNNNTTNNNN...',
    '...NNNTeeTNNN...',
    '....NNNTTNNN....',
    '...NNNNNNNNNN...',
    '..NNNNTTTTNNNN..',
    '..NNNTTTTTTNNN..',
    '...NNTTTTTTNN...',
    '...NNN....NNN...',
    '...NNN....NNN...',
    '................',
  ]),
  blanket: icon([
    '................',
    '................',
    '...NNNNNNNNNN...',
    '..NNNNNNNNNNNN..',
    '..NNNNBBBBNNNN..',
    '..NNNBBBBBBNNN..',
    'NNNNBBBBBBBBNNNN',
    'NNNTBBBBBBBBTNNN',
    'NNNTBBBBBBBBTNNN',
    'NNNNBBBBBBBBNNNN',
    'NNNNNBBBBBBNNNNN',
    'NNNNNNNNNNNNNNNN',
    '.NN..........NN.',
    '................',
    '................',
    '................',
  ]),
});
// ring: 금반지 + 보석
{
  const g = new Grid(16, 16);
  g.ring(8, 10, 3.2, 6.2, 'Y');
  g.art(['.......LL.......', '......LLLL......', '.....LLLLLL.....', '......LLLL......', '.......LL.......'], 0, 0); g.rect(6, 2, 6, 2, 'W');
  ENTRY.ring = g;
}

// ───────────── 입장 체크 3/3 "크리스마스에 온 연락" ─────────────
Object.assign(ENTRY, {
  delivery: icon([
    '................',
    '................',
    '....TTTTTTTTTT..',
    '...TTTTTTTTTTT..',
    '..TTTTTTTTTTTN..',
    '.TTTTTTTTTTTNN..',
    '.NNNNNNNNNNNNN..',
    '.NNNNTTNNNNNNN..',
    '.NNNNTTNNNNNNN..',
    '.NNNNNNNNWWWNN..',
    '.NNNNNNNNWWWNN..',
    '.NNNNNNNNNNNNN..',
    '.NNNNNNNNNNNN...',
    '................',
    '................',
    '................',
  ]),
  'love-letter': icon([
    '................',
    '................',
    '................',
    'WWWWWWWWWWWWWWWW',
    'WaWWWWWWWWWWWWaW',
    'WWaWWWWWWWWWWaWW',
    'WWWaWWWWWWWWaWWW',
    'WWWWaRRWWRRaWWWW',
    'WWWWRRRRRRRRWWWW',
    'WWWWRRRRRRRRWWWW',
    'WWWWWRRRRRRWWWWW',
    'WWWWWWRRRRWWWWWW',
    'WWWWWWWRRWWWWWWW',
    'WWWWWWWWWWWWWWWW',
    '................',
    '................',
  ]),
  mom: icon([
    '....NNNNNNNN....',
    '...NNNNNNNNNN...',
    '..NNNNNNNNNNNN..',
    '..NNTTTTTTTTNN..',
    '..NTTTTTTTTTTN..',
    '..NTTeTTTTeTTN..',
    '.NNTTTTTTTTTTNN.',
    '.NNTTTRRRRTTTNN.',
    '.NNNTTTTTTTTNNN.',
    '.NNN.TTTTTT.NNN.',
    '...RRRRRRRRRR...',
    '..RRRRRRRRRRRR..',
    '..RRRRRRRRRRRR..',
    '..RRRRRRRRRRRR..',
    '................',
    '................',
  ]),
  ad: icon([
    '................',
    '................',
    '..........aaa...',
    '........aaaaa...',
    '......aaaaaaa...',
    '.RRRaaaaaaaaa...',
    '.RRRaaaaaaaaa...',
    '.RRRaaaaaaaaa...',
    '.RRRaaaaaaaaa...',
    '..c...aaaaaaa...',
    '..cc....aaaaa...',
    '..cc......aaa...',
    '................',
    '................',
    '................',
    '................',
  ]),
  'couple-photo': icon([
    '................',
    '................',
    '....cccc........',
    '.cccccccccccccc.',
    '.cWWccccccccccc.',
    '.ccccccLLLcccc..',
    '.cccccLLLLLccc..',
    '.ccccLLBBBLLccc.',
    '.ccccLLBWBLLccc.',
    '.ccccLLBBBLLccc.',
    '.cccccLLLLLcccc.',
    '.ccccccLLLccccc.',
    '.cccccccccccccc.',
    '................',
    '................',
    '................',
  ]),
  'card-bill': icon([
    '................',
    '................',
    '................',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'LLLLLLLLLLLLLLLL',
    'LLLLLLLLLLLLLLLL',
    'BBBBBBBBBBBBBBBB',
    'BBYYYYBBBBBBBBBB',
    'BBYYYYBBBBBBBBBB',
    'BBBBBBBBBLLLLBBB',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    '................',
    '................',
    '................',
  ]),
  date: icon([
    '................',
    '....c......c....',
    '.RRRcRRRRRRcRRR.',
    '.RRRRRRRRRRRRRR.',
    '.RRRRRRRRRRRRRR.',
    '.WWWWWWWWWWWWWW.',
    '.WWWWRRWWRRWWWW.',
    '.WWWRRRRRRRRWWW.',
    '.WWWRRRRRRRRWWW.',
    '.WWWWRRRRRRWWWW.',
    '.WWWWWRRRRWWWWW.',
    '.WWWWWWRRWWWWWW.',
    '.WWWWWWWWWWWWWW.',
    '.WWWWWWWWWWWWWW.',
    '................',
    '................',
  ]),
  boss: icon([
    '................',
    '................',
    '......cccc......',
    '.....cc..cc.....',
    '.....c....c.....',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNYYNNNNNN.',
    '.MMMMMMYYMMMMMM.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '.NNNNNNNNNNNNNN.',
    '................',
    '................',
  ]),
});
// honey "자기야": 큰 하트 + 작은 하트
{
  const g = new Grid(16, 16);
  g.heart(6, 8, 2.8, 'R'); g.heart(13.5, 2, 1.5, 'R'); g.rect(3, 7, 3, 7, 'W');
  ENTRY.honey = g;
}
// 좌우 대칭이 자연스러운 그림은 왼쪽 절반 기준으로 맞춘다 (도시락 칸·게임기 버튼·택배 상자·확성기·카드·카메라처럼 원래 한쪽으로 치우친 건 제외)
for (const id of ['whole-cake', 'hot-pot', 'cupcake', 'burger', 'bouquet', 'cat', 'teddy', 'candle', 'wine', 'boss', 'cup-ramen', 'rice-ball']) ENTRY[id].mirror();
for (const [id, g] of Object.entries(ENTRY)) save(g, `entry/${id}`, 3);

// ───────────── 공통: 로고 (24도트 × 3) · 포인트 별 (16도트 × 4) ─────────────
{
  const g = new Grid(24, 24);
  g.tri(12, 4, 9, 5, 'G'); g.tri(12, 7, 14, 8, 'G'); g.tri(12, 11, 19, 11, 'G');
  g.rect(10, 20, 13, 22, 'N');
  g.art(['..YY..', '.YYYY.', 'YYYYYY', '.YYYY.', '.Y..Y.'], 9, 0);
  for (const [x, y, c] of [[11, 8, 'R'], [8, 12, 'Y'], [14, 12, 'Y'], [11, 14, 'R'], [5, 17, 'R'], [17, 17, 'R'], [11, 18, 'Y']]) g.rect(x, y, x + 1, y + 1, c);
  save(g, 'common/logo', 3);
}
{
  const g = icon([
    '................',
    '.......YY.......',
    '......YYYY......',
    '......YWYY......',
    '.....YWYYYY.....',
    'YYYYYYYYYYYYYYYY',
    '.YYYYYYYYYYYYYT.',
    '..YYYYYYYYYYYT..',
    '...YYYYYYYYYT...',
    '....YYYYYYYY....',
    '....YYYYYYYT....',
    '...YYYYYYYYTT...',
    '...YYYY..YYYT...',
    '..YYY......YTT..',
    '..YY........YT..',
    '................',
  ]);
  save(g, 'common/point', 4);
}

// ───────────── 커플템 부수기 (32도트 × 2) ─────────────
const big = () => new Grid(32, 32);
{ // item_ring 커플링 두 개가 겹친 모양
  const g = big();
  g.ring(12, 19, 5, 9, 'Y'); g.ring(20, 19, 5, 9, 'a');
  g.rect(17, 11, 20, 12, 'Y'); // 겹친 자리: 앞 반지가 위로
  g.art(['...LLLL...', '..LLWLLL..', '.LLWLLLLL.', 'LLLLLLLLLL', '.LLLLLLLL.', '..LLLLLL..', '...LLLL...', '....LL....'], 7, 2);
  save(g, 'couple-slice/item_ring', 2);
}
{ // item_letter 러브레터
  const g = big();
  g.rect(2, 7, 29, 25, 'W');
  g.line(2, 7, 15, 17, 'a'); g.line(29, 7, 16, 17, 'a');
  g.heart(16, 15, 3, 'R'); g.rect(13, 13, 14, 14, 'W');
  save(g, 'couple-slice/item_letter', 2);
}
{ // item_chocolate 하트 초콜릿 상자 + 리본
  const g = big();
  g.heart(16, 11, 7.5, 'R');
  g.rect(14, 4, 17, 29, 'Y'); g.rect(2, 12, 29, 14, 'Y');
  g.art(['YY....YY', 'YYY..YYY', '.YYYYYY.', 'YYY..YYY', 'YY....YY'], 12, 1);
  g.rect(7, 7, 9, 8, 'W');
  save(g, 'couple-slice/item_chocolate', 2);
}
{ // item_bouquet 꽃다발
  const g = big();
  g.tri(16, 13, 30, 9, 'L'); // 포장지 (위가 넓게 → 뒤집어 그림)
  for (let y = 13; y <= 30; y++) { const w = Math.round(10 - (y - 13) * 0.45); g.rect(16 - w, y, 15 + w, y, 'L'); }
  g.rect(8, 12, 23, 16, 'G');
  for (const [x, y, c] of [[9, 8, 'R'], [16, 5, 'Y'], [23, 8, 'R'], [12, 13, 'Y'], [20, 13, 'Y'], [16, 11, 'R']]) { g.disc(x, y, 3.6, c); g.rect(x - 1, y - 1, x, y, c === 'R' ? 'Y' : 'R'); }
  g.art(['RR..RR', 'RRRRRR', '..RR..', '.R..R.'], 13, 22);
  save(g, 'couple-slice/item_bouquet', 2);
}
{ // item_photo 커플 사진 (폴라로이드)
  const g = big();
  g.rect(3, 2, 28, 30, 'W'); g.rect(6, 5, 25, 23, 'B');
  g.disc(12, 14, 3.5, 'T'); g.rect(8, 9, 15, 11, 'N'); g.rect(9, 18, 15, 23, 'R');
  g.disc(20, 14, 3.5, 'T'); g.rect(16, 9, 24, 11, 'M'); g.rect(17, 18, 23, 23, 'G');
  g.heart(16, 7, 1.6, 'R');
  save(g, 'couple-slice/item_photo', 2);
}
{ // penalty_tree 트리
  const g = big();
  g.tri(16, 5, 12, 6, 'G'); g.tri(16, 9, 19, 10, 'G'); g.tri(16, 15, 26, 13, 'G');
  g.rect(14, 27, 17, 30, 'N');
  g.art(['..YY..', '.YYYY.', 'YYYYYY', '.YYYY.', '.Y..Y.'], 13, 0);
  for (const [x, y, c] of [[15, 10, 'R'], [11, 15, 'Y'], [19, 15, 'Y'], [15, 18, 'R'], [8, 22, 'R'], [22, 22, 'R'], [15, 24, 'Y']]) g.rect(x, y, x + 1, y + 1, c);
  save(g, 'couple-slice/penalty_tree', 2);
}
{ // penalty_santa 산타 얼굴
  const g = big();
  g.tri(14, 3, 11, 9, 'R'); g.disc(25, 7, 2.6, 'W'); g.line(17, 4, 24, 6, 'R', 2);
  g.rect(5, 11, 26, 13, 'W');
  g.rect(8, 14, 23, 20, 'T');
  g.rect(11, 16, 12, 17, 'e'); g.rect(19, 16, 20, 17, 'e'); g.rect(15, 18, 16, 19, 'R');
  for (let y = 20; y <= 29; y++) { const w = Math.round(9 - (y - 20) * 0.7); g.rect(15 - w, y, 16 + w, y, 'W'); }
  g.rect(12, 21, 19, 22, 'a'); g.rect(13, 22, 18, 22, 'W');
  save(g, 'couple-slice/penalty_santa', 2);
}

// 단어 맞추기 결과 그림(선물 상자·눈사람)은 단어 맞추기가 커플 갈라놓기로 바뀌어 뺐다 (쓰는 곳 없음).

// ───────────── 미리보기 시트 (선택) ─────────────
if (PREVIEW) {
  const cell = 104, cols = 8, rows = Math.ceil(made.length / cols);
  const bg = rgb(P.K);
  encodeSheet();
  function encodeSheet() {
    const W = cols * cell, H = rows * cell;
    const pixel = (X, Y) => {
      const i = Math.floor(Y / cell) * cols + Math.floor(X / cell), m = made[i];
      if (!m) return bg;
      const S = m.w * m.scale, off = Math.floor((cell - S) / 2), lx = (X % cell) - off, ly = (Y % cell) - off;
      if (lx < 0 || ly < 0 || lx >= S || ly >= m.h * m.scale) return bg;
      return m.f(Math.floor(lx / m.scale), Math.floor(ly / m.scale)) ?? bg;
    };
    writeFileSync(PREVIEW, encode(W, H, pixel));
  }
  console.log('미리보기:', PREVIEW, made.map((m) => m.path).join(' '));
}
console.log(`그림 ${made.length}개`);

// 좌우 대칭 점검: SYM=1 node scripts/design-sprites.mjs → 그림마다 [실루엣 어긋난 칸, 색 어긋난 칸, 가장 잘 맞는 축]
if (process.env.SYM) {
  for (const m of made) {
    let best = null;
    for (let twice = m.w - 6; twice <= m.w + 4; twice++) { // 축 = twice/2 - 0.5
      let sil = 0, col = 0;
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        const mx = twice - 1 - x, a = m.f(x, y), b = mx >= 0 && mx < m.w ? m.f(mx, y) : null;
        if (!!a !== !!b) sil++; else if (a && String(a) !== String(b)) col++;
      }
      if (!best || sil + col < best.sil + best.col) best = { sil, col, axis: twice / 2 };
    }
    console.log(m.path.padEnd(30), `실루엣 ${best.sil}`.padEnd(10), `색 ${best.col}`.padEnd(8), `축 ${best.axis} (가운데 ${m.w / 2})`);
  }
}
