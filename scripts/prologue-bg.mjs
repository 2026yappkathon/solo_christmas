// 솔로냥 이야기(프롤로그) 배경 — 눈밭 위 왼쪽 트리(잘림) · 오른쪽 집(잘림) + 집 뒤로 살짝 보이는 트리.
// 가운데는 비워 솔로냥 뒤로 검은 밤하늘이 보이게 한다. 하늘은 투명(화면이 반짝이는 별을 뒤에 깐다).
// DESIGN.md: 3.1 팔레트만 · 6.5 아웃라인(사물 바깥 1도트에 #2D3239 60%) · 원본 192×170 도트를 4배(768×680)로 저장.
// 실행: node scripts/prologue-bg.mjs → client/src/assets/prologue/bg.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const P = {
  K: '181818', W: 'FFFFFF', a: 'C3C8D0', b: '98A1AE', c: '738091', d: '5A6472', e: '434B56', f: '2D3239',
  R: 'E13B3F', Y: 'FFD60B', g: '759A3B', G: '448108', D: '185F29', B: '5F95D2', L: 'B7CFEA',
  T: 'EAC47B', N: 'B17D45', M: '6B3F36',
};
const W = 192, H = 170, S = 4;
export const GROUND = 146; // 눈밭 윗선(도트). 화면이 솔로냥 발을 여기에 맞춘다
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
const OUT = rgb(P.f);

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

class Layer {
  constructor() { this.px = new Array(W * H).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) this.px[y * W + x] = c; }
  // 그림 밖(잘린 쪽)도 그린 것으로 쳐서, 화면 끝에 아웃라인이 생기지 않게 한다
  filled(x, y) { return x < 0 || x >= W || y >= H ? this.inside(x, y) : y >= 0 && this.px[y * W + x] !== null; }
  inside(x, y) { return this.px[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))] !== null; }
  get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? this.px[y * W + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  // 꼭대기(cx, y0) → 밑변 y1, 반폭 hw 의 삼각형
  tri(cx, y0, y1, hw, c) {
    for (let y = y0; y <= y1; y++) { const w = Math.max(1, Math.round((hw * (y - y0 + 1)) / (y1 - y0 + 1))); this.rect(cx - w, y, w * 2, 1, c); }
  }
}

const canvas = new Array(W * H).fill(null); // 팔레트 글자 또는 { out: 글자 }
function draw(fn, outline = true) {
  const L = new Layer(); fn(L);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = L.get(x, y); if (!ch) continue;
    const edge = outline && (!L.filled(x - 1, y) || !L.filled(x + 1, y) || !L.filled(x, y - 1) || !L.filled(x, y + 1));
    canvas[y * W + x] = edge ? { out: ch } : ch;
  }
}

// ───────── 사물 ─────────
// 세 층 전나무. wf = 폭 비율, body = 잎 색, lights = 장식 전구
function tree(L, r, cx, yb, h, { wf = 0.3, body = 'G', lights = true } = {}) {
  const trunk = Math.max(3, Math.round(h * 0.08));
  L.rect(cx - 2, yb - trunk, 5, trunk, 'M');
  const top = yb - h + 3, leaf = h - trunk - 3, tiers = 3;
  for (let t = 0; t < tiers; t++) {
    const y0 = Math.round(top + (t * leaf) / tiers * 0.72);
    const y1 = Math.round(top + ((t + 1) * leaf) / tiers) - 1;
    const hw = Math.round((h * wf * (t + 1)) / tiers) + 2;
    L.tri(cx, y0, y1, hw, body);
    // 층 끝에 쌓인 눈
    for (let i = -hw; i < hw; i++) if (r() < 0.55 && L.get(cx + i, y1) === body) L.set(cx + i, y1, 'W');
    L.rect(cx - hw + 1, y1 - 1, Math.round(hw * 0.5), 1, 'W');
  }
  if (lights) {
    for (let i = 0; i < h * 0.7; i++) {
      const x = cx - Math.round(h * wf) + Math.floor(r() * h * wf * 2), y = top + 5 + Math.floor(r() * (leaf - 6));
      if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => L.get(x + dx, y + dy) === body)) L.set(x, y, ['R', 'Y', 'W', 'Y'][i % 4]);
    }
  }
  return top;
}
function treeStar(L, cx, y) { L.rect(cx - 1, y - 2, 2, 7, 'Y'); L.rect(cx - 4, y + 1, 8, 1, 'Y'); L.rect(cx - 2, y, 4, 3, 'Y'); }

// 오두막. x = 벽 왼쪽, y = 지붕 꼭대기, w = 벽 폭, yb = 바닥
function house(L, x, y, w, yb) {
  const roofH = 28, cx = x + w / 2, over = 4;
  // 굴뚝(오른쪽 지붕) — 지붕보다 먼저 그려 아랫부분이 지붕에 가린다
  L.rect(x + w - 26, y + 4, 6, 16, 'e');
  L.rect(x + w - 27, y + 3, 8, 2, 'W');
  for (let j = 0; j < roofH; j++) {
    const half = Math.round((w / 2 + over) * (j + 1) / roofH);
    L.rect(Math.round(cx - half), y + j, half * 2, 1, j < 3 || j === roofH - 1 ? 'W' : 'R');
  }
  const wy = y + roofH;
  L.rect(x, wy, w, yb - wy, 'N');
  for (let k = 3; k < yb - wy; k += 4) L.rect(x, wy + k, w, 1, 'M');
  // 불 켜진 창 둘 · 가운데 문
  const win = (wx) => { L.rect(wx, wy + 5, 11, 9, 'Y'); L.rect(wx + 5, wy + 5, 1, 9, 'M'); L.rect(wx, wy + 9, 11, 1, 'M'); L.rect(wx - 1, wy + 14, 13, 1, 'W'); };
  win(x + 4);
  win(x + w - 15);
  const dx = Math.round(cx - 5);
  L.rect(dx, yb - 16, 10, 16, 'M'); L.set(dx + 7, yb - 8, 'Y');
  L.rect(dx - 1, yb - 17, 12, 1, 'e');
  // 지붕 아래 꼬마전구
  for (let i = 2; i < w; i += 4) L.set(x + i, wy + 1, ['R', 'Y', 'B', 'Y'][(i / 4) % 4 | 0]);
}

// 눈밭 (배경이라 아웃라인 없음)
function snow(L, r) {
  for (let x = 0; x < W; x++) {
    const top = Math.round(GROUND - 1.6 * Math.sin((x + 3) / 11) - 1 * Math.sin((x + 3) / 4.7 + 1));
    L.rect(x, top, 1, H - top, 'W');
  }
  // 나무·집 밑동에 쌓인 눈 더미
  const mound = (cx, hw, hh) => { for (let i = -hw; i <= hw; i++) { const h = Math.round(hh * Math.cos((i / hw) * Math.PI / 2)); L.rect(cx + i, GROUND - h, 1, h + 2, 'W'); } };
  mound(10, 30, 4); mound(176, 40, 3);
  // 눈 결(밝은 회색 점선)
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * W), y = GROUND + 6 + Math.floor(r() * (H - GROUND - 8));
    L.rect(x, y, 2 + Math.floor(r() * 4), 1, 'a');
  }
}

// ───────── 장면 ─────────
const r = rng(1224);
// 집 뒤로 살짝 보이는 트리 (진초록 · 장식 없음)
draw((L) => tree(L, r, 160, 124, 66, { wf: 0.28, body: 'D', lights: false }));
// 오른쪽 집 — 오른쪽이 화면 밖으로 살짝 잘린다
draw((L) => house(L, 148, 90, 72, GROUND + 2));
// 왼쪽 트리 — 왼쪽이 화면 밖으로 잘린다
let top;
draw((L) => { top = tree(L, r, 10, GROUND + 3, 136, { wf: 0.28 }); });
draw((L) => treeStar(L, 12, top - 4));
draw((L) => snow(L, r), false);

// ───────── PNG ─────────
const raw = Buffer.alloc((W * S * 4 + 1) * H * S);
for (let Y = 0; Y < H * S; Y++) {
  const row = Y * (W * S * 4 + 1);
  raw[row] = 0;
  for (let X = 0; X < W * S; X++) {
    const v = canvas[Math.floor(Y / S) * W + Math.floor(X / S)];
    const i = row + 1 + X * 4;
    if (!v) continue; // 투명
    let c = rgb(P[typeof v === 'string' ? v : v.out]);
    if (typeof v !== 'string') c = c.map((n, k) => Math.round(n * 0.4 + OUT[k] * 0.6));
    raw[i] = c[0]; raw[i + 1] = c[1]; raw[i + 2] = c[2]; raw[i + 3] = 255;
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
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W * S, 0); ihdr.writeUInt32BE(H * S, 4); ihdr[8] = 8; ihdr[9] = 6;
const dir = new URL('../client/src/assets/prologue/', import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL('bg.png', dir), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
]));
console.log(`prologue/bg.png ${W * S}×${H * S} (도트 ${W}×${H}, 눈밭 윗선 y=${GROUND})`);
