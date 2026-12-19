// 시군구 경계 TopoJSON → SVG path. React 없이 도는 순수 함수라 node --test 로도 검사한다.
// 울릉군(독도 포함)은 본토에서 멀어 같이 맞추면 본토가 절반 크기로 줄어든다. 그래서 오른쪽 아래 상자 안에 옮겨 그린다.
// 섬이 몇 px 밖에 안 돼 누르기 어려우므로 화면은 상자 전체를 울릉군 누름 영역으로 쓴다 (inset.code).
// 거리 계산은 옮긴 그림이 아니라 실제 경계(feature)로 하므로 위치를 옮겨도 km 는 그대로다.
import { feature } from 'topojson-client';
import { geoCentroid, geoMercator, geoPath } from 'd3-geo';
import { PROVINCE_ORDER, PROVINCE_SHORT, haversineKm, provinceCode, regionLabel } from './game.js';

export const OBJECT_NAME = 'skorea_municipalities_2018_geo';
const ULLEUNG_CODE = '37430';
// 옹진군은 서해 섬들이라 인천을 지도 왼쪽 끝까지 늘리고 본토를 작게 만든다. 문제에서도 지도에서도 뺀다.
export const EXCLUDED_CODES = new Set(['23320']);
// 도트 한 칸(viewBox 단위). 경계 지도를 이 격자로 바꿔 그린다 — 칸 가운데가 들어 있는 시군구가 그 칸의 주인.
export const CELL = 1;
const MAP_WIDTH = 400;
// 지도 높이를 이만큼으로 묶는다 — 폰에서 지도 전체가 한 화면에 더 많이 들어오게 (옹진군을 빼면 본토가 커져 세로로 길어진다).
const MAP_HEIGHT = 534;
const MAP_PADDING = 8;
const INSET_WIDTH = 96;
const INSET_HEIGHT = 48;
// 소수 첫째 자리까지만 — 8배 확대해도 어긋나 보이지 않고, path 글자 수는 절반 아래로 준다.
const PATH_DIGITS = 1;

export function buildMap(topo) {
  const object = topo.objects[OBJECT_NAME];
  const features = feature(topo, object).features.filter((f) => !EXCLUDED_CODES.has(f.properties.code));
  const mainland = { type: 'FeatureCollection', features: features.filter((f) => f.properties.code !== ULLEUNG_CODE) };

  const projection = geoMercator().fitExtent([[MAP_PADDING, MAP_PADDING], [MAP_WIDTH - MAP_PADDING, MAP_HEIGHT - MAP_PADDING]], mainland);
  const [tx, ty] = projection.translate();
  const path = geoPath(projection).digits(PATH_DIGITS);
  const height = MAP_HEIGHT;

  const inset = { code: ULLEUNG_CODE, x: MAP_WIDTH - MAP_PADDING - INSET_WIDTH, y: height - MAP_PADDING - INSET_HEIGHT, width: INSET_WIDTH, height: INSET_HEIGHT };
  const ulleung = features.find((f) => f.properties.code === ULLEUNG_CODE);
  const [[x0, y0], [x1, y1]] = path.bounds(ulleung);
  const dx = inset.x + (INSET_WIDTH - (x1 - x0)) / 2 - x0;
  const dy = inset.y + (INSET_HEIGHT - (y1 - y0)) / 2 - y0;
  const insetProjection = geoMercator().scale(projection.scale()).translate([tx + dx, ty + dy]);
  const insetPath = geoPath(insetProjection).digits(PATH_DIGITS);

  const shapes = features.map((f) => {
    const isInset = f.properties.code === ULLEUNG_CODE;
    return { rings: projectRings(f.geometry, isInset ? insetProjection : projection), centroid: (isInset ? insetPath : path).centroid(f) };
  });
  const grid = rasterize(shapes, MAP_WIDTH, height);
  const boxes = cellBoxes(grid, features.length);
  const regions = features.map((f, i) => ({
    code: f.properties.code,
    label: regionLabel(f.properties),
    feature: f,
    d: cellsPath(grid, i, boxes[i]),
    outline: edgesPath(grid, (a, b) => (a === i) !== (b === i), boxes[i]),
  }));
  const provinceOf = regions.map((r) => provinceCode(r.code));
  const districtBorders = edgesPath(grid, (a, b) => a >= 0 && b >= 0 && a !== b);
  const provinceBorders = edgesPath(grid, (a, b) => a >= 0 && b >= 0 && provinceOf[a] !== provinceOf[b]);

  // 시도 바로 가기(T43)가 확대할 범위. 울릉군은 상자로 옮겨 그렸으므로 경북 범위에서 뺀다.
  const provinces = PROVINCE_ORDER.map((code) => ({
    code,
    name: PROVINCE_SHORT[code],
    bounds: path.bounds({ type: 'FeatureCollection', features: mainland.features.filter((f) => provinceCode(f.properties.code) === code) }),
  }));

  return { width: MAP_WIDTH, height, regions, districtBorders, provinceBorders, inset, provinces };
}

// GeoJSON 다각형 → 화면 좌표 고리들. 구멍도 그냥 고리로 두고 짝홀 규칙으로 안팎을 가린다.
function projectRings(geometry, projection) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  return polygons.flat().map((ring) => ring.map((point) => projection(point)));
}

// 칸마다 주인 시군구 번호(없으면 -1). 칸이 하나도 안 잡히는 아주 작은 곳은 중심 칸을 준다 — 누를 곳이 사라지지 않게.
function rasterize(shapes, width, height) {
  const cols = Math.ceil(width / CELL);
  const rows = Math.ceil(height / CELL);
  const owner = new Int16Array(cols * rows).fill(-1);
  shapes.forEach(({ rings }, i) => {
    const xs = rings.flat().map((p) => p[0]);
    const ys = rings.flat().map((p) => p[1]);
    const c0 = Math.max(0, Math.floor(Math.min(...xs) / CELL));
    const c1 = Math.min(cols - 1, Math.floor(Math.max(...xs) / CELL));
    const r0 = Math.max(0, Math.floor(Math.min(...ys) / CELL));
    const r1 = Math.min(rows - 1, Math.floor(Math.max(...ys) / CELL));
    // 줄마다 칸 가운데 높이에서 경계와 만나는 x 들을 구해, 짝홀로 안쪽 구간의 칸을 채운다(scanline).
    let count = 0;
    for (let r = r0; r <= r1; r++) {
      const y = (r + 0.5) * CELL;
      const xsAtY = [];
      for (const ring of rings) {
        for (let k = 0, j = ring.length - 1; k < ring.length; j = k++) {
          const [xk, yk] = ring[k];
          const [xj, yj] = ring[j];
          if (yk > y !== yj > y) xsAtY.push(((xj - xk) * (y - yk)) / (yj - yk) + xk);
        }
      }
      xsAtY.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xsAtY.length; k += 2) {
        const from = Math.max(c0, Math.ceil(xsAtY[k] / CELL - 0.5));
        const to = Math.min(c1, Math.ceil(xsAtY[k + 1] / CELL - 0.5) - 1);
        for (let c = from; c <= to; c++) {
          if (owner[r * cols + c] === -1) {
            owner[r * cols + c] = i;
            count++;
          }
        }
      }
    }
    if (count === 0) {
      const [cx, cy] = shapes[i].centroid;
      owner[Math.floor(cy / CELL) * cols + Math.floor(cx / CELL)] = i;
    }
  });
  return { cols, rows, owner };
}

// 시군구마다 칸이 있는 줄·칸 범위 { r0, r1, c0, c1 } — 테두리·칸 path 를 만들 때 격자 전체를 매번 훑지 않게.
function cellBoxes({ cols, rows, owner }, count) {
  const boxes = Array.from({ length: count }, () => ({ r0: rows, r1: -1, c0: cols, c1: -1 }));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const box = boxes[owner[r * cols + c]];
      if (!box) continue;
      box.r0 = Math.min(box.r0, r); box.r1 = Math.max(box.r1, r);
      box.c0 = Math.min(box.c0, c); box.c1 = Math.max(box.c1, c);
    }
  }
  return boxes;
}

// 한 시군구의 칸들을 줄마다 이어진 직사각형으로 묶은 path.
function cellsPath({ cols, owner }, index, { r0, r1, c0, c1 }) {
  let d = '';
  for (let r = r0; r <= r1; r++) {
    let start = -1;
    for (let c = c0; c <= c1 + 1; c++) {
      const mine = c <= c1 && owner[r * cols + c] === index;
      if (mine && start < 0) start = c;
      if (!mine && start >= 0) {
        d += `M${start * CELL} ${r * CELL}h${(c - start) * CELL}v${CELL}h${(start - c) * CELL}z`;
        start = -1;
      }
    }
  }
  return d;
}

// 이웃한 두 칸(a, b: 주인 번호, 격자 밖은 -1)이 keep(a, b) 이면 그 사이 변을 긋는다. 한 줄로 이어지는 변은 하나로 합친다.
// box 를 주면 그 범위(경계 한 칸 포함)만 본다.
function edgesPath({ cols, rows, owner }, keep, box = { r0: 0, r1: rows - 1, c0: 0, c1: cols - 1 }) {
  const at = (r, c) => (r < 0 || c < 0 || r >= rows || c >= cols ? -1 : owner[r * cols + c]);
  const { r0, r1, c0, c1 } = box;
  let d = '';
  for (let r = r0; r <= r1 + 1; r++) {
    let start = -1;
    for (let c = c0; c <= c1 + 1; c++) {
      const edge = c <= c1 && keep(at(r - 1, c), at(r, c));
      if (edge && start < 0) start = c;
      if (!edge && start >= 0) {
        d += `M${start * CELL} ${r * CELL}h${(c - start) * CELL}`;
        start = -1;
      }
    }
  }
  for (let c = c0; c <= c1 + 1; c++) {
    let start = -1;
    for (let r = r0; r <= r1 + 1; r++) {
      const edge = r <= r1 && keep(at(r, c - 1), at(r, c));
      if (edge && start < 0) start = r;
      if (!edge && start >= 0) {
        d += `M${c * CELL} ${start * CELL}v${(r - start) * CELL}`;
        start = -1;
      }
    }
  }
  return d;
}

function centerOf(region) {
  const [lng, lat] = geoCentroid(region.feature);
  return { lat, lng };
}

// 두 지역 중심 사이 거리. 누를 때마다 계산한다 (250개라 미리 저장할 만큼 비싸지 않다).
export function distanceKm(a, b) {
  return haversineKm(centerOf(a), centerOf(b));
}
