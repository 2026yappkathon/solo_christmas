// 시군구 경계 TopoJSON 을 단순하게 만든다 (G5 산타 배달지 찾기 지도가 자글자글하지 않게). 한 번만 돌리는 스크립트다.
//   node scripts/simplify-map.mjs <원본.topo.json> <결과.topo.json> [허용오차km] [섬최소면적km2]
// 원본: https://raw.githubusercontent.com/southkorea/southkorea-maps/master/kostat/2018/json/skorea-municipalities-2018-topo-simple.json
//
// TopoJSON 은 이웃한 두 지역이 경계선(arc)을 같이 쓴다. 그래서 지역(면)이 아니라 arc 하나씩 Douglas-Peucker 로 줄이면
// 양쪽이 똑같이 줄어 경계가 벌어지지 않는다. arc 양 끝점(세 지역 이상이 만나는 점)은 항상 남긴다.
// 작은 섬 조각은 버린다. 단 이웃과 경계를 같이 쓰는 조각은 버리면 구멍이 나므로 남기고,
// 지역마다 가장 큰 조각은 항상 남긴다 (250개 모두 누를 수 있게).
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const OBJECT_NAME = 'skorea_municipalities_2018_geo';
// 1280px 화면 지도(약 540px 폭)와 390px 폰 화면을 찍어 보고 정했다 — 시군구 모양은 알아보고 해안선은 매끈하게.
const DEFAULT_TOLERANCE_KM = 0.7;
const DEFAULT_MIN_ISLAND_KM2 = 30;
const KM_PER_DEGREE_LAT = 110.57;
const KM_PER_DEGREE_LNG_AT_EQUATOR = 111.32;
const KEPT_PROPERTIES = ['name', 'code'];

function samePoint(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}

function distanceToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// lo~hi 사이에서 선분 lo–hi 와 가장 먼 점을 찾아, tolerance 보다 멀면 남기고 양쪽으로 다시 나눈다.
// force 이면 첫 단계에서는 거리와 상관없이 가장 먼 점 하나를 남긴다 (고리 모양 arc 가 선분으로 납작해지지 않게).
function markKept(points, lo, hi, keep, tolerance, force) {
  const stack = [[lo, hi, force]];
  while (stack.length > 0) {
    const [start, end, mustKeep] = stack.pop();
    let farthest = -1;
    let farthestDistance = -1;
    for (let i = start + 1; i < end; i += 1) {
      const d = distanceToSegment(points[i], points[start], points[end]);
      if (d > farthestDistance) {
        farthest = i;
        farthestDistance = d;
      }
    }
    if (farthest < 0 || (!mustKeep && farthestDistance <= tolerance)) continue;
    keep[farthest] = 1;
    stack.push([start, farthest, false], [farthest, end, false]);
  }
}

// Douglas-Peucker. points = [[x, y], …]. 양 끝점은 항상 남긴다.
// 시작과 끝이 같은 고리 모양(섬 하나를 혼자 감싸는 arc)은 시작점에서 가장 먼 점으로 둘로 나눠 각각 줄이고,
// 두 반쪽에서 한 점씩은 꼭 남겨 아무리 작은 섬도 사각형(점 5개)으로는 남긴다.
export function simplifyLine(points, tolerance) {
  const n = points.length;
  if (n <= 2) return points;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  if (samePoint(points[0], points[n - 1])) {
    let far = 0;
    let farDistance = -1;
    for (let i = 1; i < n - 1; i += 1) {
      const d = Math.hypot(points[i][0] - points[0][0], points[i][1] - points[0][1]);
      if (d > farDistance) {
        far = i;
        farDistance = d;
      }
    }
    keep[far] = 1;
    markKept(points, 0, far, keep, tolerance, true);
    markKept(points, far, n - 1, keep, tolerance, true);
  } else {
    markKept(points, 0, n - 1, keep, tolerance, false);
  }
  return points.filter((_, i) => keep[i]);
}

function ringArea(points) {
  let sum = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    sum += (points[j][0] + points[i][0]) * (points[j][1] - points[i][1]);
  }
  return Math.abs(sum) / 2;
}

const arcIndex = (i) => (i < 0 ? ~i : i);

export function simplifyTopology(topo, { toleranceKm = DEFAULT_TOLERANCE_KM, minIslandKm2 = DEFAULT_MIN_ISLAND_KM2 } = {}) {
  const { scale, translate } = topo.transform;
  const midLat = (topo.bbox[1] + topo.bbox[3]) / 2;
  const kmPerLng = KM_PER_DEGREE_LNG_AT_EQUATOR * Math.cos((midLat * Math.PI) / 180);

  // 양자화된 정수 좌표(누적)와 같은 점의 km 좌표. 결과에는 남긴 점의 원래 정수 좌표를 그대로 쓴다.
  const absolute = topo.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => [(x += dx), (y += dy)]);
  });
  const km = absolute.map((arc) => arc.map(([x, y]) => [(x * scale[0] + translate[0]) * kmPerLng, (y * scale[1] + translate[1]) * KM_PER_DEGREE_LAT]));

  const ringPoints = (ring) =>
    ring.flatMap((i, n) => {
      const pts = i < 0 ? [...km[~i]].reverse() : km[i];
      return n === 0 ? pts : pts.slice(1);
    });

  const geometries = topo.objects[OBJECT_NAME].geometries;
  const arcUses = new Map();
  for (const g of geometries) for (const polygon of g.arcs) for (const ring of polygon) for (const i of ring) arcUses.set(arcIndex(i), (arcUses.get(arcIndex(i)) ?? 0) + 1);

  let droppedPieces = 0;
  const kept = geometries.map((g) => {
    const areas = g.arcs.map((polygon) => ringArea(ringPoints(polygon[0])));
    const largest = areas.indexOf(Math.max(...areas));
    const polygons = g.arcs.filter((polygon, n) => {
      if (n === largest || areas[n] >= minIslandKm2) return true;
      const alone = polygon.every((ring) => ring.every((i) => arcUses.get(arcIndex(i)) === 1));
      if (alone) droppedPieces += 1;
      return !alone;
    });
    const properties = Object.fromEntries(KEPT_PROPERTIES.map((key) => [key, g.properties[key]]));
    return { type: g.type, arcs: polygons, properties };
  });

  // 남은 조각이 쓰는 arc 만 새 번호로 모은다.
  const renumber = new Map();
  const arcs = [];
  const remap = (i) => {
    const old = arcIndex(i);
    if (!renumber.has(old)) {
      renumber.set(old, arcs.length);
      const simplified = simplifyLine(km[old].map((p, n) => [...p, n]), toleranceKm);
      let px = 0;
      let py = 0;
      arcs.push(
        simplified.map(([, , n]) => {
          const [x, y] = absolute[old][n];
          const delta = [x - px, y - py];
          px = x;
          py = y;
          return delta;
        }),
      );
    }
    const next = renumber.get(old);
    return i < 0 ? ~next : next;
  };
  for (const g of kept) g.arcs = g.arcs.map((polygon) => polygon.map((ring) => ring.map(remap)));

  const result = { type: 'Topology', bbox: topo.bbox, transform: topo.transform, objects: { [OBJECT_NAME]: { type: 'GeometryCollection', geometries: kept } }, arcs };
  return { topo: result, droppedPieces };
}

function main([input, output, toleranceKm, minIslandKm2]) {
  if (!input || !output) throw new Error('사용법: node scripts/simplify-map.mjs <원본.topo.json> <결과.topo.json> [허용오차km] [섬최소면적km2]');
  const source = readFileSync(input, 'utf8');
  const options = {
    toleranceKm: toleranceKm === undefined ? DEFAULT_TOLERANCE_KM : Number(toleranceKm),
    minIslandKm2: minIslandKm2 === undefined ? DEFAULT_MIN_ISLAND_KM2 : Number(minIslandKm2),
  };
  const { topo, droppedPieces } = simplifyTopology(JSON.parse(source), options);
  const text = JSON.stringify(topo);
  writeFileSync(output, text);
  const points = topo.arcs.reduce((sum, arc) => sum + arc.length, 0);
  console.log(`허용오차 ${options.toleranceKm}km · 섬 ${options.minIslandKm2}km² 미만 ${droppedPieces}조각 버림 · 점 ${points}개 · ${(Buffer.byteLength(source) / 1024).toFixed(0)}KB → ${(Buffer.byteLength(text) / 1024).toFixed(0)}KB`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
