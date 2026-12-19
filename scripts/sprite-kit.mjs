// 도트 그림 도구 — DESIGN.md 팔레트 18색, 아웃라인 #2D3239 60%. couple-catch-sprites.mjs · couple-split-sprites.mjs 가 쓴다.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const P = {
  K: '181818', W: 'FFFFFF', a: 'C3C8D0', b: '98A1AE', c: '738091', d: '5A6472', e: '434B56', f: '2D3239',
  R: 'E13B3F', Y: 'FFD60B', g: '759A3B', G: '448108', D: '185F29', B: '5F95D2', L: 'B7CFEA',
  T: 'EAC47B', N: 'B17D45', M: '6B3F36',
};
const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));

export class Grid {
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

export function writePng(g, file, { outlined = true, scale = 1 } = {}) {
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
  writeFileSync(file, Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]));
}
