// 랜딩 그래픽 시안 "솔로 천국 커플 지옥" — DESIGN.md v1.3.8 규칙으로 그린다
//  · 3.1 팔레트 18색만 · 그라데이션·블러·반투명 없음
//  · 6.5 아웃라인: 사물 실루엣 가장 바깥 1도트에 #2D3239 60% 를 덮어 불투명 색으로 합침 (배경·효과 제외)
//  · 6.1 게임 그래픽 도트: 원본 240×200 도트 → 4배(960×800)로 저장, 화면에는 480×400 으로 깔면 1도트 = 2px
//  · 글자: 갈무리11 Bold 만, 12px 배수 크기, 계단 없이 또렷하게(반투명 테두리 픽셀을 잘라 냄)
//  · 5장 말투: 커플 비하·저주 없이 "상황"을 놀린다 (대기 줄·만석·추위)
const P = {
  K: '#181818', W: '#FFFFFF', a: '#C3C8D0', b: '#98A1AE', c: '#738091', d: '#5A6472', e: '#434B56', f: '#2D3239',
  R: '#E13B3F', Y: '#FFD60B', g: '#759A3B', G: '#448108', D: '#185F29', B: '#5F95D2', L: '#B7CFEA',
  T: '#EAC47B', N: '#B17D45', M: '#6B3F36',
};
const W = 240, H = 200, S = 4;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const OUT = rgb(P.f);
const outlined = (ch) => {
  const c = rgb(P[ch]).map((v, k) => Math.round(v * 0.4 + OUT[k] * 0.6));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

class Layer {
  constructor() { this.px = new Array(W * H).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) this.px[y * W + x] = c; }
  clr(x, y) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) this.px[y * W + x] = null; }
  get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? this.px[y * W + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  rrect(x, y, w, h, c, r = 1) {
    this.rect(x, y, w, h, c);
    for (let k = 0; k < r; k++) for (let i = 0; i < r - k; i++) {
      this.clr(x + i, y + k); this.clr(x + w - 1 - i, y + k); this.clr(x + i, y + h - 1 - k); this.clr(x + w - 1 - i, y + h - 1 - k);
    }
  }
  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.set(x, y, c);
  }
  cut(cx, cy, r) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.clr(x, y);
  }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++)
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.set(x, y, c);
  }
  // 꼭대기(cx, y0) → 밑변 y1, 반폭 hw 의 삼각형. cx 는 두 도트 사이 경계
  tri(cx, y0, y1, hw, c) {
    for (let y = y0; y <= y1; y++) { const w = Math.max(1, Math.round((hw * (y - y0 + 1)) / (y1 - y0 + 1))); this.rect(cx - w, y, w * 2, 1, c); }
  }
  art(rows, x0, y0, flip = false) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.' || ch === ' ') return;
      if (!P[ch]) throw new Error(`색 없음: ${ch}`);
      this.set(flip ? x0 + row.length - 1 - x : x0 + x, y0 + y, ch);
    }));
  }
}

class Scene {
  constructor(name, title) { this.name = name; this.title = title; this.px = new Array(W * H).fill(P.K); this.texts = []; }
  // outline = true → 6.5 아웃라인 (사물). false → 배경·효과
  draw(fn, outline = true) {
    const L = new Layer(); fn(L);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = L.get(x, y); if (!ch) continue;
      const edge = outline && (!L.get(x - 1, y) || !L.get(x + 1, y) || !L.get(x, y - 1) || !L.get(x, y + 1));
      this.px[y * W + x] = edge ? outlined(ch) : P[ch];
    }
    return this;
  }
  // x, y 는 도트 좌표(4배 하면 저장 px). size 는 저장 px (화면에서는 절반)
  text(str, x, y, size, color, align = 'center') { this.texts.push({ str, x: x * S, y: y * S, size, color, align }); return this; }
}

// ───────── 배경 ─────────
function stars(L, r, x0, y0, w, h, n) {
  for (let i = 0; i < n; i++) {
    const x = x0 + Math.floor(r() * w), y = y0 + Math.floor(r() * h), k = r();
    L.set(x, y, k < 0.5 ? 'b' : k < 0.8 ? 'a' : 'Y');
  }
}
function twinkle(L, x, y, c = 'Y') { L.set(x, y, c); L.set(x - 1, y, c); L.set(x + 1, y, c); L.set(x, y - 1, c); L.set(x, y + 1, c); }
function snowfall(L, r, x0, y0, w, h, n) {
  for (let i = 0; i < n; i++) {
    const x = x0 + Math.floor(r() * w), y = y0 + Math.floor(r() * h);
    if (r() < 0.25) L.rect(x, y, 2, 2, 'W'); else L.set(x, y, r() < 0.6 ? 'W' : 'a');
  }
}
function snowGround(L, x0, w, base, amp = 2, ph = 0) {
  for (let x = x0; x < x0 + w; x++) {
    const top = Math.round(base - amp * Math.sin((x + ph) / 9) - (amp * 0.7) * Math.sin((x + ph) / 4.3 + 1));
    L.rect(x, top, 1, H - top, 'W');
    L.set(x, top + 3, (x % 7 === 0) ? 'a' : 'W');
  }
}

// ───────── 사람 ─────────
// 작은 사람 10×16 (발 = y+15)
function person(L, x, y, o = {}) {
  const h = o.hair || 'M', s = 'T', t = o.top || 'R', p = o.pants || 'e';
  L.rrect(x + 1, y, 8, 4, h, 1);
  L.rect(x + 1, y + 2, 8, 5, s);
  L.rect(x + 1, y + 2, 8, 1, h);
  L.set(x + 1, y + 3, h); L.set(x + 8, y + 3, h);
  if (o.long) { L.rect(x, y + 2, 1, 6, h); L.rect(x + 9, y + 2, 1, 6, h); L.set(x + 1, y + 4, h); L.set(x + 8, y + 4, h); }
  L.clr(x + 1, y + 6); L.clr(x + 8, y + 6);
  if (o.long) { L.set(x + 1, y + 6, h); L.set(x + 8, y + 6, h); }
  if (o.face === 'happy') { L.set(x + 3, y + 4, 'K'); L.set(x + 6, y + 4, 'K'); L.set(x + 4, y + 5, 'M'); L.set(x + 5, y + 5, 'M'); }
  else if (o.face === 'cold') { L.rect(x + 3, y + 4, 1, 1, 'K'); L.rect(x + 6, y + 4, 1, 1, 'K'); L.rect(x + 4, y + 6, 2, 1, 'M'); L.set(x + 3, y + 5, 'R'); L.set(x + 6, y + 5, 'R'); }
  else { L.set(x + 3, y + 4, 'K'); L.set(x + 6, y + 4, 'K'); L.rect(x + 4, y + 5, 2, 1, 'M'); }
  if (o.cap) { L.rect(x + 2, y - 1, 6, 1, 'W'); L.rect(x + 1, y, 8, 1, 'W'); }
  L.rect(x + 1, y + 7, 8, 5, t);
  if (o.scarf) L.rect(x + 1, y + 7, 8, 1, o.scarf);
  L.rect(x, y + 8, 1, 3, t); L.rect(x + 9, y + 8, 1, 3, t);
  L.set(x, y + 11, s); L.set(x + 9, y + 11, s);
  L.rect(x + 2, y + 12, 2, 3, p); L.rect(x + 6, y + 12, 2, 3, p);
  L.rect(x + 2, y + 15, 2, 1, 'M'); L.rect(x + 6, y + 15, 2, 1, 'M');
}
// 큰 사람 18×26 (발 = y+25)
function bigPerson(L, x, y, o = {}) {
  const h = o.hair || 'M', s = 'T', t = o.top || 'G', p = o.pants || 'e';
  L.rrect(x + 2, y, 14, 7, h, 2);
  L.rect(x + 2, y + 3, 14, 9, s);
  L.rect(x + 2, y + 3, 14, 2, h);
  L.rect(x + 2, y + 5, 1, 4, h); L.rect(x + 15, y + 5, 1, 4, h);
  L.set(x + 3, y + 5, h); L.set(x + 14, y + 5, h);
  L.clr(x + 2, y + 11); L.clr(x + 15, y + 11);
  if (o.face === 'happy') {
    [[5, 8], [6, 7], [7, 8], [10, 8], [11, 7], [12, 8]].forEach(([i, j]) => L.set(x + i, y + j, 'K'));
    L.rect(x + 8, y + 10, 2, 1, 'M'); L.set(x + 7, y + 9, 'M'); L.set(x + 10, y + 9, 'M');
  } else {
    L.rect(x + 5, y + 7, 2, 2, 'K'); L.rect(x + 11, y + 7, 2, 2, 'K');
    L.rect(x + 8, y + 10, 2, 1, 'M');
  }
  L.rect(x + 3, y + 9, 2, 1, 'R'); L.rect(x + 13, y + 9, 2, 1, 'R');
  L.rrect(x + 3, y + 12, 12, 9, t, 1);
  if (o.scarf) L.rect(x + 4, y + 12, 10, 2, o.scarf);
  L.rect(x + 1, y + 13, 2, 6, t); L.rect(x + 15, y + 13, 2, 6, t);
  L.rect(x + 1, y + 19, 2, 2, s); L.rect(x + 15, y + 19, 2, 2, s);
  L.rect(x + 5, y + 21, 3, 4, p); L.rect(x + 10, y + 21, 3, 4, p);
  L.rect(x + 4, y + 25, 4, 1, 'M'); L.rect(x + 10, y + 25, 4, 1, 'M');
}
const COUPLES = [
  [{ hair: 'M', top: 'R', scarf: 'W' }, { hair: 'N', top: 'B', long: true, scarf: 'Y' }],
  [{ hair: 'K', top: 'g', scarf: 'R' }, { hair: 'M', top: 'W', long: true, scarf: 'R' }],
  [{ hair: 'N', top: 'Y', scarf: 'D' }, { hair: 'K', top: 'R', long: true, scarf: 'W' }],
  [{ hair: 'M', top: 'B', scarf: 'Y' }, { hair: 'N', top: 'G', long: true, scarf: 'W' }],
];
function couple(L, x, y, k, o = {}) {
  const [a, b] = COUPLES[k % COUPLES.length];
  person(L, x, y, { ...a, ...o }); person(L, x + 10, y, { ...b, ...o });
}
const HEART = ['.RR.RR.', 'RRRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'];
function shiver(L, x, y) { L.rect(x, y, 2, 1, 'L'); L.rect(x + 1, y + 2, 2, 1, 'L'); L.rect(x, y + 4, 2, 1, 'L'); }

// ───────── 사물 ─────────
const CAT = [
  'bb...bb......',
  'bbb.bbb......',
  'bbbbbbb......',
  'bbKbKbb....bb',
  'bbbTbbb....bb',
  'bbbbbbbbbb.bb',
  'bbbbbbbbbbbbb',
  'bbaaabbbbbbb.',
  'bbaaabbbbbbb.',
  'bb.bb..bb.bb.',
];
const PAD = [
  '.aaaaaaaaaaaa.',
  'aaaaaaaaaaaaaa',
  'aaKaaaaaaaaRaa',
  'aKKKaaeeaaRaBa',
  'aaKaaaaaaaaBaa',
  'aaaaaaaaaaaaaa',
  '.aaa......aaa.',
];
const WING = [
  '..........WWWW',
  '........WWWWWW',
  '......WWWWWWWW',
  '....WWWWWWWWWW',
  '..WWWWWWWWWWWW',
  '.WWWWaWWWWWWWW',
  'WWWWWWWWaWWWWW',
  'WWWaWWWWWWWWWW',
  '.WWWWWWaWWWWWW',
  '..WWWaWWWWWWW.',
  '....WWWWWWW...',
  '.......WWW....',
];
function cake(L, x, y) { // 16×13, 접시 = y+12
  L.rect(x + 7, y, 2, 2, 'Y');
  L.rect(x + 7, y + 2, 2, 3, 'L');
  L.rect(x + 1, y + 5, 14, 2, 'W');
  L.rect(x + 1, y + 7, 14, 5, 'T');
  L.rect(x + 1, y + 9, 14, 1, 'R');
  [3, 6, 10, 13].forEach((i) => L.set(x + i, y + 7, 'W'));
  L.rect(x + 2, y + 3, 3, 2, 'R'); L.rect(x + 11, y + 3, 3, 2, 'R');
  L.set(x + 3, y + 2, 'g'); L.set(x + 12, y + 2, 'g');
  L.rect(x, y + 12, 16, 1, 'a');
}
function chicken(L, x, y) { // 14×16, 바닥 = y+15
  L.rect(x + 9, y - 1, 2, 2, 'W');
  L.disc(x + 4, y + 4, 3.3, 'N'); L.disc(x + 9, y + 3.5, 3.3, 'N'); L.disc(x + 12, y + 5, 2.6, 'N');
  L.set(x + 3, y + 3, 'T'); L.set(x + 8, y + 2, 'T'); L.set(x + 12, y + 4, 'T');
  for (let j = 0; j < 10; j++) {
    const inset = Math.floor(j / 4);
    for (let i = inset; i < 14 - inset; i++) L.set(x + i, y + 6 + j, Math.floor(i / 2) % 2 ? 'W' : 'R');
  }
  L.rect(x, y + 6, 14, 1, 'W');
}
function ramen(L, x, y) { // 컵라면 10×11
  L.rect(x, y, 10, 2, 'a');
  L.rect(x + 1, y + 2, 8, 9, 'W');
  L.rect(x + 1, y + 5, 8, 3, 'R');
  L.rect(x + 3, y + 6, 4, 1, 'Y');
  L.rect(x + 6, y - 4, 1, 4, 'T');
}
function tree(L, cx, yb, h, r, deco = true) {
  const trunk = Math.max(2, Math.round(h * 0.1));
  L.rect(cx - 2, yb - trunk, 4, trunk, 'M');
  const top = yb - h + 3, body = h - trunk - 3, tiers = 3;
  for (let t = 0; t < tiers; t++) {
    const y0 = Math.round(top + (t * body) / tiers * 0.75);
    const y1 = Math.round(top + ((t + 1) * body) / tiers) - 1;
    const hw = Math.round((h * 0.36 * (t + 1)) / tiers) + 2;
    L.tri(cx, y0, y1, hw, 'G');
    L.rect(cx - Math.round(hw * 0.6), y1, Math.round(hw * 0.6), 1, 'g');
  }
  if (deco) {
    for (let i = 0; i < h * 0.5; i++) {
      const x = cx - h * 0.4 + Math.floor(r() * h * 0.8), y = top + 4 + Math.floor(r() * (body - 4));
      const n = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => L.get(x + dx, y + dy) === 'G');
      if (n) L.set(x, y, ['R', 'Y', 'W', 'R'][i % 4]);
    }
  }
  return top;
}
function treeStar(L, cx, y) { L.rect(cx - 1, y - 1, 2, 4, 'Y'); L.rect(cx - 3, y + 1, 6, 1, 'Y'); L.rect(cx - 2, y, 4, 2, 'Y'); }
function cloud(L, puffs, base) {
  puffs.forEach(([cx, cy, r]) => L.disc(cx, cy, r, 'W'));
  for (let i = 0; i < L.px.length; i++) {
    const y = Math.floor(i / W);
    if (L.px[i] && y > base) L.px[i] = null;
    else if (L.px[i] && y >= base - 1) L.px[i] = 'a';
  }
}
function moon(L, cx, cy, r) { L.disc(cx, cy, r, 'Y'); L.cut(cx + r * 0.55, cy - r * 0.35, r * 0.85); }
function halo(L, cx, y, w) {
  L.rect(cx - w / 2 + 2, y, w - 4, 1, 'Y'); L.rect(cx - w / 2 + 2, y + 3, w - 4, 1, 'Y');
  L.rect(cx - w / 2, y + 1, 2, 2, 'Y'); L.rect(cx + w / 2 - 2, y + 1, 2, 2, 'Y');
  L.set(cx - w / 2 + 1, y, 'Y'); L.set(cx + w / 2 - 2, y, 'Y'); L.set(cx - w / 2 + 1, y + 3, 'Y'); L.set(cx + w / 2 - 2, y + 3, 'Y');
}
// 불꽃 (효과라 아웃라인 없음). yb = 바닥
function flames(L, r, x0, w, yb, h) {
  const hs = [];
  for (let i = 0; i < w; i++) {
    const v = 0.55 + 0.25 * Math.sin(i / 3.1) + 0.2 * Math.sin(i / 1.7 + 2) + (r() - 0.5) * 0.25;
    hs.push(Math.max(2, Math.round(h * v)));
  }
  for (let i = 0; i < w; i++) {
    L.rect(x0 + i, yb - hs[i], 1, hs[i], 'R');
    const inner = Math.round(Math.min(hs[i - 1] ?? hs[i], hs[i], hs[i + 1] ?? hs[i]) * 0.55);
    if (inner > 1) L.rect(x0 + i, yb - inner, 1, inner, 'Y');
    const core = Math.round(inner * 0.35);
    if (core > 1 && i % 5 > 1) L.rect(x0 + i, yb - core, 1, core, 'W');
  }
}
function house(L, x, y, w, h) { // y = 지붕 꼭대기
  const roofH = Math.round(w * 0.42);
  L.rect(x + w - 11, y + 2, 4, roofH, 'e');
  L.rect(x + w - 12, y + 1, 6, 2, 'W');
  for (let j = 0; j < roofH; j++) {
    const half = Math.round(((w / 2) + 2) * (j + 1) / roofH);
    L.rect(Math.round(x + w / 2 - half), y + j, half * 2, 1, j < 3 || j === roofH - 1 ? 'W' : 'R');
  }
  const wy = y + roofH, wh = h - roofH;
  L.rect(x + 2, wy, w - 4, wh, 'N');
  for (let k = 3; k < wh; k += 4) L.rect(x + 2, wy + k, w - 4, 1, 'M');
  L.rect(x + 5, wy + 3, 10, 8, 'Y'); L.rect(x + 9, wy + 3, 2, 8, 'M'); L.rect(x + 5, wy + 6, 10, 1, 'M');
  L.rect(x + w - 13, wy + wh - 11, 7, 11, 'M'); L.set(x + w - 8, wy + wh - 5, 'Y');
}
function building(L, r, x, y, w, h, base = 'd') {
  L.rect(x, y, w, h, base);
  L.rect(x - 1, y, w + 2, 2, 'W');
  for (let j = y + 5; j < y + h - 6; j += 6) for (let i = x + 3; i < x + w - 4; i += 6) {
    const k = r(); L.rect(i, j, 3, 3, k < 0.55 ? 'Y' : k < 0.7 ? 'R' : 'e');
  }
}
function car(L, x, y, c) { // 16×8
  L.rrect(x + 3, y, 9, 4, c, 1); L.rect(x + 5, y + 1, 2, 2, 'L'); L.rect(x + 8, y + 1, 2, 2, 'L');
  L.rrect(x, y + 3, 16, 4, c, 1); L.set(x + 15, y + 4, 'Y'); L.set(x, y + 4, 'R');
  L.rect(x + 2, y + 6, 3, 2, 'f'); L.rect(x + 11, y + 6, 3, 2, 'f');
}
function receipt(L, x, y, w, h) {
  L.rect(x, y, w, h, 'W');
  for (let j = y + 2; j < y + h - 2; j += 2) L.rect(x + 2, j, (j % 4 ? w - 4 : w - 7), 1, 'b');
  for (let i = x; i < x + w; i += 2) L.clr(i, y + h - 1);
}
function bag(L, x, y, c) { // 10×12
  L.rect(x + 3, y, 1, 3, 'M'); L.rect(x + 6, y, 1, 3, 'M'); L.rect(x + 3, y, 4, 1, 'M');
  L.rect(x, y + 3, 10, 9, c); L.rect(x + 3, y + 6, 4, 3, 'W');
}
function hourglass(L, x, y) { // 10×14
  L.rect(x, y, 10, 2, 'N'); L.rect(x, y + 12, 10, 2, 'N');
  for (let j = 0; j < 5; j++) { L.rect(x + 1 + j, y + 2 + j, 8 - j * 2, 1, j < 2 ? 'L' : 'Y'); L.rect(x + 1 + j, y + 11 - j, 8 - j * 2, 1, j < 3 ? 'Y' : 'L'); }
  L.rect(x + 4, y + 7, 2, 1, 'Y');
}
function candyColumn(L, x0, w, y0, y1) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x0 + w; x++) L.set(x, y, Math.floor((x + y) / 3) % 2 ? 'R' : 'W');
}

// ───────── 시안 1: 반반 — 방 안 vs 줄 선 식당 앞 ─────────
function draft1() {
  const s = new Scene('draft-1-split', '반반: 따뜻한 방 vs 만석 식당 앞 대기 줄'), r = rng(11);
  s.draw((L) => { stars(L, r, 0, 0, W, 44, 46); twinkle(L, 20, 10); twinkle(L, 214, 8, 'W'); }, false);
  // 왼쪽: 방
  s.draw((L) => {
    L.rect(0, 44, 116, 108, 'M');
    for (let y = 50; y < 148; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < 116; x += 8) L.set(x, y, 'N');
    L.rect(0, 150, 116, 2, 'T');
    L.rect(0, 152, 116, 48, 'N');
    for (let y = 158; y < 200; y += 6) L.rect(0, y, 116, 1, 'M');
  }, false);
  s.draw((L) => { L.rect(8, 54, 40, 32, 'T'); L.rect(10, 56, 36, 28, 'K'); L.rect(27, 56, 2, 28, 'T'); L.rect(10, 69, 36, 2, 'T'); });
  s.draw((L) => { moon(L, 38, 62, 3.5); snowfall(L, r, 11, 57, 15, 11, 8); snowfall(L, r, 30, 72, 15, 11, 7); snowfall(L, r, 11, 72, 15, 11, 7); }, false);
  let top; s.draw((L) => { top = tree(L, 98, 150, 58, r); });
  s.draw((L) => treeStar(L, 98, top - 3), false);
  s.draw((L) => {
    L.rrect(10, 110, 70, 16, 'G', 2);
    L.rect(6, 124, 78, 18, 'G');
    L.rrect(3, 116, 10, 26, 'G', 2); L.rrect(77, 116, 10, 26, 'G', 2);
    L.rect(13, 126, 64, 1, 'D');
    L.rect(9, 142, 3, 6, 'M'); L.rect(78, 142, 3, 6, 'M');
  });
  s.draw((L) => bigPerson(L, 23, 96, { hair: 'M', top: 'B', face: 'happy' }));
  s.draw((L) => {
    L.rrect(17, 111, 31, 24, 'R', 2);
    for (let y = 114; y < 133; y += 5) for (let x = 20 + ((y - 114) / 5 % 2) * 3; x < 46; x += 6) { L.set(x, y, 'W'); L.set(x - 1, y + 1, 'W'); L.set(x + 1, y + 1, 'W'); L.set(x, y + 2, 'W'); }
  });
  s.draw((L) => L.art(PAD, 25, 114));
  s.draw((L) => L.art(CAT, 56, 115));
  s.draw((L) => { L.rect(12, 166, 74, 4, 'T'); L.rect(16, 170, 3, 14, 'T'); L.rect(79, 170, 3, 14, 'T'); });
  s.draw((L) => cake(L, 18, 153));
  s.draw((L) => chicken(L, 40, 150));
  s.draw((L) => ramen(L, 62, 155));
  // 가운데 지팡이 사탕 줄
  s.draw((L) => candyColumn(L, 116, 8, 0, H), false);
  // 오른쪽: 식당 앞
  s.draw((L) => { snowfall(L, r, 124, 44, 116, 130, 55); }, false);
  s.draw((L) => {
    L.rect(138, 68, 102, 3, 'W'); L.rect(140, 71, 100, 115, 'd');
    L.rect(146, 76, 88, 22, 'Y'); L.rect(148, 78, 84, 18, 'K');
    for (let x = 140; x < 240; x++) { L.rect(x, 101, 1, 8, Math.floor((x - 140) / 4) % 2 ? 'W' : 'R'); if (x % 4 === 3) L.clr(x, 108); }
    L.rect(144, 114, 46, 34, 'N'); L.rect(146, 116, 42, 30, 'Y');
    L.rect(200, 124, 22, 62, 'M'); L.rect(204, 128, 14, 12, 'Y'); L.rect(216, 154, 2, 3, 'Y');
  });
  s.draw((L) => { // 창 안 꽉 찬 손님들
    for (let i = 0; i < 7; i++) { const cx = 150 + i * 6; L.disc(cx, 131 + (i % 2) * 2, 2.6, 'e'); L.rect(cx - 3, 134 + (i % 2) * 2, 6, 12 - (i % 2) * 2, 'e'); }
    L.rect(146, 142, 42, 4, 'N');
  }, false);
  s.draw((L) => snowGround(L, 124, 116, 186, 1.5), false);
  for (let k = 0; k < 3; k++) {
    const x = 126 + k * 24, y = 171;
    s.draw((L) => couple(L, x, y, k, { face: 'cold', cap: true }));
    s.draw((L) => { shiver(L, x - 3, y + 8); shiver(L, x + 21, y + 8); }, false);
  }
  s.draw((L) => L.art(HEART, 132, 160)); s.draw((L) => L.art(HEART, 180, 160));
  s.text('솔로 천국', 58, 8, 72, 'Y');
  s.text('커플 지옥', 182, 8, 72, 'R');
  s.text('예약 마감', 190, 78.5, 48, 'R');
  return s;
}

// ───────── 시안 2: 위는 구름 천국, 아래는 땅속 대기 줄 ─────────
function draft2() {
  const s = new Scene('draft-2-updown', '위아래: 구름 위 솔로 vs 땅속 대기 줄'), r = rng(22);
  s.draw((L) => { stars(L, r, 0, 0, W, 110, 70); twinkle(L, 30, 40); twinkle(L, 206, 46); twinkle(L, 190, 14, 'W'); twinkle(L, 46, 16, 'W'); }, false);
  s.draw((L) => cloud(L, [[30, 90, 10], [50, 84, 14], [76, 88, 12], [100, 80, 16], [128, 82, 15], [156, 86, 13], [182, 84, 14], [208, 90, 11]], 96));
  s.draw((L) => { L.art(WING, 99, 54); L.art(WING, 127, 54, true); });
  s.draw((L) => bigPerson(L, 111, 50, { hair: 'M', top: 'W', face: 'happy', scarf: 'R' }));
  s.draw((L) => halo(L, 120, 44, 16), false);
  s.draw((L) => L.art(PAD, 113, 66));
  s.draw((L) => cake(L, 56, 64)); s.draw((L) => chicken(L, 160, 60)); s.draw((L) => L.art(CAT, 76, 71)); s.draw((L) => ramen(L, 182, 66));
  // 땅 (눈 → 흙)
  s.draw((L) => {
    snowGround(L, 0, W, 106, 1.5, 3);
    L.rect(0, 112, W, 88, 'M');
    for (let i = 0; i < 70; i++) { const x = Math.floor(r() * W), y = 114 + Math.floor(r() * 10); L.rect(x, y, 2, 1, 'N'); }
  }, false);
  // 땅속 동굴
  s.draw((L) => {
    L.rect(6, 124, 228, 70, 'K');
    for (let x = 6; x < 234; x++) { const d = Math.round(2 + 2 * Math.sin(x / 5) + Math.sin(x / 2.3)); L.rect(x, 124, 1, d, 'M'); const e = Math.round(2 + 1.5 * Math.sin(x / 4 + 1)); L.rect(x, 194 - e, 1, e, 'M'); }
    for (let y = 124; y < 194; y++) { const d = Math.round(3 + 2 * Math.sin(y / 4)); L.rect(6, y, d, 1, 'M'); L.rect(234 - d, y, d, 1, 'M'); }
  }, false);
  s.draw((L) => flames(L, r, 10, 220, 194, 12), false);
  // 문 + 줄
  s.draw((L) => { L.rect(196, 148, 30, 34, 'N'); L.rect(199, 151, 24, 31, 'M'); L.rect(196, 140, 30, 9, 'R'); L.set(218, 168, 'Y'); });
  for (let k = 0; k < 4; k++) {
    const x = 18 + k * 44, y = 164;
    s.draw((L) => couple(L, x, y, k, { face: 'cold' }));
    if (k === 1) s.draw((L) => { receipt(L, x + 20, y + 6, 8, 18); });
    if (k === 2) s.draw((L) => { bag(L, x - 6, y + 6, 'G'); });
    if (k === 0) s.draw((L) => { bag(L, x + 20, y + 5, 'R'); });
  }
  s.draw((L) => { L.art(HEART, 24, 154); L.art(HEART, 112, 154); }, true);
  s.text('솔로 천국', 120, 10, 72, 'Y');
  s.text('커플 지옥', 120, 130, 72, 'R');
  s.text('만석', 211, 141, 24, 'W');
  return s;
}

// ───────── 시안 3: 8비트 모드 선택 화면 ─────────
function arch(L, x, y, w, h, frame, inner) {
  L.rect(x, y + w / 2, w, h - w / 2, frame);
  L.disc(x + w / 2, y + w / 2, w / 2, frame);
  L.rect(x + 4, y + w / 2, w - 8, h - w / 2, inner);
  L.disc(x + w / 2, y + w / 2, w / 2 - 4, inner);
}
function draft3() {
  const s = new Scene('draft-3-select', '8비트 모드 선택: 두 개의 문'), r = rng(33);
  s.draw((L) => { stars(L, r, 0, 0, W, 190, 60); }, false);
  // 천국 문
  s.draw((L) => {
    arch(L, 20, 44, 84, 120, 'Y', 'L');
    L.rect(16, 160, 92, 6, 'N');
    for (let k = 0; k < 6; k++) L.rect(42 + k * 3, 152 - k * 8, 40 - k * 6, 8, k % 2 ? 'a' : 'W');
  });
  s.draw((L) => { cloud(L, [[36, 112, 6], [46, 108, 8], [58, 112, 6]], 116); }, true);
  s.draw((L) => { cloud(L, [[78, 86, 5], [88, 82, 7], [98, 86, 5]], 90); }, true);
  s.draw((L) => { twinkle(L, 46, 76, 'Y'); twinkle(L, 74, 64, 'W'); twinkle(L, 88, 108, 'Y'); twinkle(L, 40, 132, 'W'); }, false);
  s.draw((L) => { L.rect(58, 64, 8, 8, 'Y'); L.rect(60, 62, 4, 12, 'Y'); L.rect(56, 66, 12, 4, 'Y'); }, true);
  // 지옥 문
  s.draw((L) => {
    arch(L, 136, 44, 84, 120, 'e', 'K');
    for (let y = 48; y < 164; y += 6) for (let x = 136 + ((y / 6) % 2) * 4; x < 220; x += 8) if (L.get(x, y) === 'e') L.rect(x, y, 6, 1, 'd');
    L.rect(132, 160, 92, 6, 'M');
  });
  s.draw((L) => {
    const tmp = new Layer(); flames(tmp, r, 142, 72, 160, 26);
    for (let i = 0; i < tmp.px.length; i++) if (tmp.px[i]) L.px[i] = tmp.px[i];
  }, false);
  for (let k = 0; k < 2; k++) s.draw((L) => couple(L, 150 + k * 28, 112 - k * 14, k + 1, { face: 'cold' }));
  s.draw((L) => { L.art(HEART, 156, 102); L.art(HEART, 184, 88); });
  s.draw((L) => { L.rect(158, 60, 40, 12, 'R'); }, true);
  // 바닥 + 주인공
  s.draw((L) => { L.rect(0, 190, W, 10, 'W'); L.rect(0, 190, W, 1, 'a'); }, false);
  s.draw((L) => bigPerson(L, 111, 164, { hair: 'N', top: 'G', face: 'happy', scarf: 'Y' }));
  s.draw((L) => { L.rect(26, 174, 2, 8, 'Y'); L.rect(28, 175, 2, 6, 'Y'); L.rect(30, 176, 2, 4, 'Y'); L.rect(32, 177, 2, 2, 'Y'); }, false);
  // HUD
  s.text('SOLO', 6, 4, 48, 'g', 'left'); s.text('01', 38, 4, 48, 'W', 'left');
  s.text('TIME', 164, 4, 48, 'Y', 'left'); s.text('25:00', 196, 4, 48, 'W', 'left');
  s.text('어디로 갈까요?', 120, 22, 48, 'W');
  s.text('FULL', 178, 60.5, 48, 'W');
  s.text('솔로 천국', 64, 172, 48, 'Y');
  s.text('커플 지옥', 178, 172, 48, 'R');
  return s;
}

// ───────── 시안 4: 갈림길 표지판 ─────────
function draft4() {
  const s = new Scene('draft-4-signpost', '갈림길 표지판: 오두막 vs 꽉 막힌 도시'), r = rng(44);
  s.draw((L) => { stars(L, r, 0, 0, W, 120, 55); snowfall(L, r, 0, 0, W, 150, 40); }, false);
  s.draw((L) => moon(L, 26, 22, 10), false);
  // 오른쪽 도시
  s.draw((L) => { building(L, r, 168, 66, 26, 90); building(L, r, 196, 50, 22, 106, 'e'); building(L, r, 220, 78, 22, 78); building(L, r, 150, 90, 18, 66, 'e'); });
  s.draw((L) => { L.rect(198, 34, 18, 12, 'R'); L.rect(206, 46, 2, 4, 'e'); });
  // 왼쪽 오두막
  s.draw((L) => tree(L, 14, 150, 40, r));
  s.draw((L) => house(L, 26, 104, 46, 46));
  s.draw((L) => { L.rect(55, 98, 3, 3, 'b'); L.rect(58, 92, 4, 4, 'a'); L.rect(55, 84, 5, 5, 'a'); }, false);
  // 땅
  s.draw((L) => {
    snowGround(L, 0, W, 152, 2, 5);
    for (let j = 0; j < 48; j++) { const y = 152 + j, t = j / 48; const lx = Math.round(108 - 70 * (1 - t) - 2), rx = Math.round(130 + 70 * (1 - t)); L.rect(lx, y, 6 + Math.round(t * 10), 1, 'a'); L.rect(rx - Math.round(t * 10), y, 6 + Math.round(t * 10), 1, 'a'); }
  }, false);
  // 도시 쪽 꽉 막힌 차
  s.draw((L) => { car(L, 160, 150, 'R'); car(L, 178, 150, 'B'); car(L, 196, 150, 'Y'); car(L, 214, 150, 'R'); car(L, 232, 150, 'g'); });
  s.draw((L) => { L.art(HEART, 182, 141); L.art(HEART, 218, 141); });
  // 표지판
  s.draw((L) => { L.rect(116, 64, 8, 120, 'N'); L.rect(116, 64, 2, 120, 'T'); L.rect(112, 182, 16, 4, 'M'); });
  s.draw((L) => {
    L.rect(54, 74, 66, 22, 'Y');
    for (let j = 0; j < 11; j++) { L.rect(54 - 10 + j, 74 + 10 - j, 10 - j, 1, null); }
    for (let j = 0; j < 22; j++) { const k = Math.abs(j - 10.5) - 0.5; L.rect(44 + Math.round(k), 74 + j, 10 - Math.round(k), 1, 'Y'); }
    L.set(118, 76, 'M'); L.set(118, 93, 'M');
  });
  s.draw((L) => {
    L.rect(120, 104, 66, 22, 'R');
    for (let j = 0; j < 22; j++) { const k = Math.abs(j - 10.5) - 0.5; L.rect(186, 104 + j, 10 - Math.round(k), 1, 'R'); }
    L.set(122, 106, 'M'); L.set(122, 123, 'M');
  });
  s.draw((L) => { L.rect(114, 60, 12, 4, 'W'); L.rect(52, 72, 30, 2, 'W'); L.rect(150, 102, 34, 2, 'W'); });
  // 주인공 (오두막 쪽으로)
  s.draw((L) => bigPerson(L, 76, 158, { hair: 'M', top: 'R', face: 'happy', scarf: 'W' }));
  s.draw((L) => bag(L, 92, 172, 'W'));
  s.draw((L) => { L.rect(64, 180, 6, 1, 'a'); L.rect(60, 184, 6, 1, 'a'); }, false);
  s.text('솔로 천국', 85, 76, 48, 'K');
  s.text('커플 지옥', 155, 106, 48, 'W');
  s.text('만석', 207, 35, 24, 'W');
  return s;
}

// ───────── 시안 5: 타이포 엠블럼 ─────────
function draft5() {
  const s = new Scene('draft-5-emblem', '타이포 엠블럼: 날개 달린 글자 vs 불꽃 글자'), r = rng(55);
  s.draw((L) => { stars(L, r, 0, 0, W, 96, 60); snowfall(L, r, 0, 0, W, 96, 20); twinkle(L, 24, 30); twinkle(L, 214, 22); twinkle(L, 200, 70, 'W'); twinkle(L, 36, 78, 'W'); }, false);
  s.draw((L) => halo(L, 120, 22, 40), false);
  s.draw((L) => { L.art(WING, 50, 40); L.art(WING, 40, 46); L.art(WING, 176, 40, true); L.art(WING, 186, 46, true); });
  s.draw((L) => cake(L, 66, 72)); s.draw((L) => chicken(L, 90, 70)); s.draw((L) => L.art(PAD, 113, 77)); s.draw((L) => L.art(CAT, 134, 75)); s.draw((L) => ramen(L, 156, 74));
  // 가운데 줄
  s.draw((L) => { for (let x = 8; x < 232; x += 8) L.rect(x, 100, 4, 2, 'e'); twinkle(L, 120, 100, 'W'); }, false);
  // 아래
  s.draw((L) => flames(L, r, 0, W, 200, 34), false);
  s.draw((L) => receipt(L, 60, 150, 14, 22));
  s.draw((L) => hourglass(L, 84, 156));
  s.draw((L) => { bag(L, 104, 158, 'G'); bag(L, 112, 160, 'R'); });
  s.draw((L) => { L.rect(132, 152, 30, 18, 'W'); L.rect(134, 154, 26, 14, 'R'); L.rect(144, 170, 2, 6, 'N'); });
  s.draw((L) => { L.rect(168, 158, 14, 16, 'W'); L.rect(168, 158, 14, 4, 'R'); L.rect(171, 164, 8, 1, 'b'); L.rect(171, 167, 8, 1, 'b'); L.rect(171, 170, 5, 1, 'b'); });
  s.text('솔로 천국', 120, 40, 96, 'Y');
  s.text('커플 지옥', 120, 112, 96, 'R');
  s.text('만석', 147, 155.5, 24, 'W');
  return s;
}

// ───────── 렌더 ─────────
function render(scene) {
  const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
  const ctx = cv.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { ctx.fillStyle = scene.px[y * W + x]; ctx.fillRect(x * S, y * S, S, S); }
  const tc = document.createElement('canvas'); tc.width = cv.width; tc.height = cv.height;
  const t = tc.getContext('2d');
  for (const x of scene.texts) {
    t.font = `700 ${x.size}px Galmuri11`; t.fillStyle = P[x.color]; t.textAlign = x.align; t.textBaseline = 'top';
    t.fillText(x.str, x.x, x.y);
  }
  const id = t.getImageData(0, 0, tc.width, tc.height), d = id.data;
  const pal = Object.values(P).map(rgb);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) { d[i + 3] = 0; continue; }
    let best = pal[0], bd = Infinity;
    for (const p of pal) { const dd = (p[0] - d[i]) ** 2 + (p[1] - d[i + 1]) ** 2 + (p[2] - d[i + 2]) ** 2; if (dd < bd) { bd = dd; best = p; } }
    d[i] = best[0]; d[i + 1] = best[1]; d[i + 2] = best[2]; d[i + 3] = 255;
  }
  t.putImageData(id, 0, 0);
  ctx.drawImage(tc, 0, 0);
  return cv.toDataURL('image/png');
}

window.renderAll = () => [draft1(), draft2(), draft3(), draft4(), draft5()].map((s) => ({ name: s.name, title: s.title, url: render(s) }));
