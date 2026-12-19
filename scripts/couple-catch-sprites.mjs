// 실행: node scripts/couple-catch-sprites.mjs  → client/src/assets/couple-catch/ 에 PNG 를 다시 만든다
// 커플 잡기 도트 에셋 생성기 — DESIGN.md v1.0 규칙
//  · 3.1 팔레트 18색만 · 1도트 = 1px 원본 (화면에서 2배)
//  · 6.5 아웃라인: 실루엣 가장 바깥 1도트에 #2D3239 를 60% 덮어 불투명 픽셀로 합침 (배경 제외)
//  · 13.4 파일 이름 snake_case
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const OUT = process.argv[2] ?? fileURLToPath(new URL('../client/src/assets/couple-catch/', import.meta.url));
mkdirSync(OUT, { recursive: true });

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
  ring(cx, cy, r0, r1, c, keep = () => true) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const d = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2;
      if (d <= r1 * r1 && d > r0 * r0 && keep(x, y)) this.set(x, y, c);
    }
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let dy = 0; dy < t; dy++) for (let dx = 0; dx < t; dx++) this.set(x + dx, y + dy, c);
    }
  }
  art(x0, y0, rows) { rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== '.' && this.set(x0 + x, y0 + y, ch))); }
}

function outline(g) {
  const edge = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (!g.get(x, y)) continue;
    if (!g.get(x - 1, y) || !g.get(x + 1, y) || !g.get(x, y - 1) || !g.get(x, y + 1)) edge.push([x, y]);
  }
  return edge;
}

function png(g, file, { outlined = true, scale = 1 } = {}) {
  const edge = new Set(outlined ? outline(g).map(([x, y]) => `${x},${y}`) : []);
  const o = rgb(P.f);
  const W = g.w * scale, H = g.h * scale;
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let Y = 0; Y < H; Y++) {
    raw[Y * (W * 4 + 1)] = 0;
    for (let X = 0; X < W; X++) {
      const x = Math.floor(X / scale), y = Math.floor(Y / scale);
      const ch = g.get(x, y);
      const i = Y * (W * 4 + 1) + 1 + X * 4;
      if (!ch) { raw.writeUInt32BE(0, i); continue; }
      let [r, gg, b] = rgb(P[ch]);
      if (edge.has(`${x},${y}`)) [r, gg, b] = [r, gg, b].map((v, k) => Math.round(v * 0.4 + o[k] * 0.6));
      raw[i] = r; raw[i + 1] = gg; raw[i + 2] = b; raw[i + 3] = 255;
    }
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
  writeFileSync(`${OUT}/${file}`, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]));
}

// ── 커플 (잡는 대상) ── 40×32. 남녀가 큰 하트를 같이 안고 있다. scream 이면 절규하는 표정 (_hit)
function drawCouple(scream) {
  const g = new Grid(40, 32);
  // 몸: 남자 초록 스웨터, 여자 흰 스웨터 (하트 빨강이 묻히지 않게)
  g.rect(3, 19, 18, 31, 'G');
  g.rect(21, 19, 36, 31, 'W');
  g.rect(33, 20, 36, 31, 'a');                      // 여자 스웨터 음영
  // 여자 긴 머리 (얼굴 뒤로 어깨까지)
  g.rect(20, 4, 37, 24, 'M');
  // 얼굴
  g.disc(11, 11, 7.5, 'T');
  g.disc(28.5, 11.5, 7.5, 'T');
  // 남자 머리: 위로 덮고 앞머리 옆으로
  g.art(3, 1, [
    '...MMMMMMMMM...',
    '.MMMMMMMMMMMMM.',
    'MMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMM',
    'MM.....MMMMMMMM',
    'M.........MMMM.',
  ]);
  // 여자 앞머리 + 귀걸이
  g.art(21, 2, [
    '..MMMMMMMMMMMM..',
    '.MMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMM',
    'MMMMMMM...MMMMMM',
    'MMM..........MMM',
  ]);
  g.set(36, 15, 'R');
  if (!scream) {
    // 웃는 눈·볼·입
    for (const [x, y] of [[8, 10], [13, 10], [25, 11], [31, 11]]) { g.rect(x, y, x, y + 1, 'K'); }
    for (const [x, y] of [[6, 13], [15, 13], [23, 14], [33, 14]]) g.set(x, y, 'R');
    g.art(9, 14, ['M...M', '.MMM.']);
    g.art(26, 15, ['M...M', '.MMM.']);
  } else {
    // 절규: 눈 동그랗게, 입 크게 벌리고, 두 손으로 볼을 감싼다, 식은땀
    for (const [x, y] of [[8, 9], [13, 9], [25, 10], [31, 10]]) { g.rect(x - 1, y, x, y + 1, 'W'); g.set(x, y + 1, 'K'); }
    g.art(9, 12, ['.KKK.', 'KKKKK', 'KKRKK', 'KKRKK', '.KKK.']);
    g.art(26, 13, ['.KKK.', 'KKKKK', 'KKRKK', 'KKRKK', '.KKK.']);
    for (const [x, y] of [[6, 7], [12, 7], [23, 8], [30, 8]]) g.rect(x, y, x + 2, y, 'M'); // 놀라 치켜뜬 눈썹
    g.art(1, 4, ['L', 'L', 'LL']);                       // 식은땀
    g.art(38, 5, ['L', 'L', 'LL']);
  }
  // 둘이 같이 안은 큰 하트 + 하트를 잡은 손
  for (let y = 0; y < 32; y++) for (let x = 0; x < 40; x++) {
    const nx = (x + 0.5 - 20) / 6.5, ny = -(y + 0.5 - 25.5) / 6.5;
    if ((nx * nx + ny * ny - 1) ** 3 - nx * nx * ny ** 3 <= 0) g.set(x, y, 'R');
  }
  g.art(15, 22, ['WW', 'W.']);
  g.rect(11, 25, 13, 27, 'T'); g.rect(27, 25, 29, 27, 'T');
  return g;
}
png(drawCouple(false), 'couple.png');
png(drawCouple(true), 'couple_hit.png');

// ── 산타 (감점) ── cry 면 눈 감고 눈물 줄줄 (_hit)
function drawSanta(cry) {
  const g = new Grid(32, 32);
  g.rect(2, 27, 29, 31, 'R');                     // 옷
  g.art(5, 1, [                                   // 모자
    '...........RRRR....',
    '.........RRRRRRRR..',
    '.......RRRRRRRRRRRW',
    '.....RRRRRRRRR..WWW',
    '....RRRRRRRRRR...W.',
    '...RRRRRRRRRRR.....',
    '..RRRRRRRRRRRRR....',
    '..RRRRRRRRRRRRRR...',
    '..RRRRRRRRRRRRRR...',
  ]);
  g.rect(6, 10, 25, 12, 'W');                     // 털 테
  g.rect(8, 13, 23, 20, 'T');                     // 얼굴
  g.set(10, 18, 'R'); g.set(21, 18, 'R');         // 볼
  g.rect(15, 17, 16, 18, 'N');                    // 코
  g.art(6, 19, [                                  // 수염
    '..WWWWWWWWWWWWWW..',
    'WWWWWWWaaaaWWWWWWW',
    'WWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWW',
    '.WWWWWWWWWWWWWWWW.',
    '.WWWWWWWWWWWWWWWa.',
    '..WWWWWWWWWWWWWa..',
    '...WWWWWWWWWWWa...',
    '....WWWWWWWWWa....',
    '......WWWWWa......',
  ]);
  if (!cry) {
    g.rect(12, 15, 12, 16, 'K'); g.rect(19, 15, 19, 16, 'K'); // 눈
  } else {
    g.art(10, 14, ['K.K', '.K.']); g.art(18, 14, ['K.K', '.K.']); // 슬프게 감은 눈
    for (const x of [11, 19]) { g.rect(x, 16, x + 1, 24, 'B'); g.set(x, 17, 'L'); g.rect(x - 1, 25, x + 2, 26, 'B'); } // 눈물 줄기
  }
  return g;
}
png(drawSanta(false), 'santa.png');
png(drawSanta(true), 'santa_hit.png');

// ── 솔로 친구 (감점) ── 초록 스웨터, 손 흔드는 우리 편. cry 면 울상 (_hit)
function drawSoloFriend(cry) {
  const g = new Grid(32, 32);
  g.rect(9, 19, 24, 31, 'G');                     // 스웨터
  g.rect(9, 23, 24, 24, 'g');                     // 줄무늬
  g.set(12, 23, 'W'); g.set(17, 23, 'W'); g.set(22, 23, 'W'); // 눈꽃 무늬
  g.rect(14, 17, 19, 19, 'T');                    // 목
  g.disc(16.5, 11, 6.5, 'T');                     // 얼굴
  g.art(10, 3, ['..MMMMMMMM...', '.MMMMMMMMMMM.', 'MMMMMMMMMMMMM', 'MMM.......MMM', 'MM.........MM']); // 머리
  g.line(8, 20, 4, 12, 'G', 3);                   // 흔드는 팔
  g.disc(5, 9.5, 2.5, 'T');                       // 손
  if (!cry) {
    g.rect(13, 11, 13, 12, 'K'); g.rect(19, 11, 19, 12, 'K'); // 눈
    g.art(14, 14, ['M...M', '.MMM.']);            // 웃음
  } else {
    g.art(12, 10, ['K.K', '.K.']); g.art(18, 10, ['K.K', '.K.']); // 슬프게 감은 눈
    g.art(14, 15, ['.MMM.', 'M...M']);            // 울상 입
    for (const x of [12, 19]) { g.rect(x, 12, x + 1, 17, 'B'); g.set(x, 13, 'L'); } // 눈물 줄기
    g.rect(11, 18, 11, 19, 'B'); g.rect(21, 18, 21, 19, 'B'); // 떨어지는 눈물
  }
  return g;
}
png(drawSoloFriend(false), 'solo_friend.png');
png(drawSoloFriend(true), 'solo_friend_hit.png');

// ── 굴뚝 (구멍) ── 32×20, 위에 눈이 쌓임. 캐릭터는 뒤에서 올라온다
{
  const g = new Grid(32, 20);
  g.rect(3, 5, 28, 19, 'N');
  for (let y = 5; y <= 19; y++) {
    if ((y - 5) % 4 === 3) g.rect(3, y, 28, y, 'M');
    else for (let x = 3; x <= 28; x++) if ((x + (Math.floor((y - 5) / 4) % 2) * 4) % 8 === 0) g.set(x, y, 'M');
  }
  g.rect(0, 2, 31, 5, 'M');                       // 윗단
  g.rect(1, 3, 30, 4, 'N');
  g.art(0, 0, ['..WWWWW..WWWWWWWW...WWWWWWWW...', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', '.WW.........W..........W.....WW.']);
  png(g, 'hole.png');
}

// ── 타격 효과 (잘 잡음) ── 노란 별 터짐, 굵은 도트
{
  const g = new Grid(16, 16);
  g.art(0, 0, [
    '.......YY.......',
    '.......YY.......',
    '..Y....YY....Y..',
    '...Y...YY...Y...',
    '....Y.YYYY.Y....',
    '.....YYWWYY.....',
    '......YWWY......',
    'YYYYYYWWWWYYYYYY',
    'YYYYYYWWWWYYYYYY',
    '......YWWY......',
    '.....YYWWYY.....',
    '....Y.YYYY.Y....',
    '...Y...YY...Y...',
    '..Y....YY....Y..',
    '.......YY.......',
    '.......YY.......',
  ]);
  png(g, 'hit_effect.png', { outlined: false }); // 효과라 6.5 아웃라인 대상 아님
}

// ── 감점 표시 ── 빨간 X (16×16)
{
  const g = new Grid(16, 16);
  g.line(2, 2, 12, 12, 'R', 2); g.line(12, 2, 2, 12, 'R', 2);
  png(g, 'miss_mark.png', { outlined: false }); // 효과라 아웃라인 대상 아님
}

// ── 망치 ── 32×32 도트 (화면 2배 = 64px). 탭한 자리에 나타나 휘두른다
{
  const g = new Grid(32, 32);
  g.rect(2, 2, 29, 13, 'R');                      // 머리
  g.rect(8, 2, 10, 13, 'Y'); g.rect(21, 2, 23, 13, 'Y'); // 노란 띠
  g.rect(3, 3, 6, 4, 'W');                        // 반짝임
  g.rect(3, 12, 29, 13, 'M');                     // 머리 아래 음영
  g.rect(14, 14, 17, 27, 'N');                    // 자루
  g.rect(17, 14, 17, 27, 'M');
  g.rect(13, 26, 18, 30, 'M');                    // 손잡이
  png(g, 'hammer.png');
}

// ── 배경 ── 220 × 280, 밤하늘 + 별 + 달 + 눈 덮인 마을 (넓은 면이라 아웃라인 없음)
{
  const g = new Grid(220, 280);
  g.rect(0, 0, 219, 279, 'K');
  let s = 7; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(rnd() * 220), y = Math.floor(rnd() * 200);
    const c = rnd() < 0.3 ? 'Y' : rnd() < 0.5 ? 'L' : 'W';
    g.set(x, y, c);
    if (rnd() < 0.15) { g.set(x - 1, y, c); g.set(x + 1, y, c); g.set(x, y - 1, c); g.set(x, y + 1, c); }
  }
  g.disc(176, 34, 13, 'Y'); g.disc(183, 29, 12, 'K');   // 초승달
  // 먼 언덕과 집
  for (let x = 0; x < 220; x++) { const top = 236 + Math.round(5 * Math.sin(x / 17)); g.rect(x, top, x, 279, 'e'); }
  for (const [x, w, h] of [[14, 22, 18], [52, 16, 14], [150, 24, 20], [190, 18, 13]]) {
    const y = 236 - h + 6;
    g.rect(x, y, x + w, 250, 'f');
    for (let i = 0; i <= Math.floor(w / 2) + 1; i++) g.rect(x - 1 + i, y - i, x + w + 1 - i, y - i, 'd'); // 지붕
    g.rect(x + 4, y + 5, x + 6, y + 7, 'Y'); if (w > 18) g.rect(x + w - 7, y + 5, x + w - 5, y + 7, 'Y'); // 창문
  }
  for (let x = 0; x < 220; x++) { const top = 256 + Math.round(4 * Math.sin(x / 11 + 1)); g.rect(x, top, x, 279, 'W'); g.set(x, top + 1, 'a'); }
  png(g, 'bg.png', { outlined: false });
}

console.log('done');
