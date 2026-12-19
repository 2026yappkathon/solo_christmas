// G5 산타 배달지 찾기의 점수·거리·색 규칙과 시군구 지도 데이터. 화면 코드는 client/src/features/santa-map/index.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MAX_SCORE,
  PROVINCE_NAMES,
  byDistance,
  sortGuesses,
  DISTANCE_STEPS,
  distanceColor,
  distanceStep,
  formatElapsed,
  haversineKm,
  provinceCode,
  regionLabel,
  scoreFor,
} from '../client/src/features/santa-map/game.js';
import { OBJECT_NAME, buildMap, distanceKm } from '../client/src/features/santa-map/map-data.js';
import { simplifyLine } from '../scripts/simplify-map.mjs';
import { MAX_COUPLES, MIN_COUPLES, SPOTS, coupleRemark, pickCouples, pickSpot } from '../client/src/features/santa-map/spots.js';

const topo = JSON.parse(readFileSync(new URL('../client/src/features/santa-map/municipalities-2018.simple.topo.json', import.meta.url), 'utf8'));
const map = buildMap(topo);
const byLabel = (label) => map.regions.find((r) => r.label === label);

test('시군구 250개, 시·도 코드 17개 모두 이름이 있다', () => {
  const geometries = topo.objects[OBJECT_NAME].geometries;
  assert.equal(geometries.length, 250);
  const codes = new Set(geometries.map((g) => provinceCode(g.properties.code)));
  assert.equal(codes.size, 17);
  for (const code of codes) assert.ok(PROVINCE_NAMES[code], `시·도 이름 없음: ${code}`);
});

test('정답 문구는 시·도 이름으로 시작하고 249개(옹진군 제외)가 모두 다르다', () => {
  assert.equal(map.regions.length, 249); // 옹진군(23320) 제외
  assert.ok(!map.regions.some((r) => r.code === '23320'));
  for (const region of map.regions) {
    assert.ok(region.label.startsWith(PROVINCE_NAMES[provinceCode(region.code)]), region.label);
    assert.ok(region.d.length > 0, `경계 없음: ${region.label}`);
  }
  assert.equal(new Set(map.regions.map((r) => r.label)).size, 249);
  assert.equal(regionLabel({ code: '31011', name: '수원시장안구' }), '경기도 수원시 장안구');
  assert.equal(regionLabel({ code: '29010', name: '세종시' }), '세종특별자치시');
  assert.ok(byLabel('부산광역시 중구') && byLabel('서울특별시 중구'));
});

test('하버사인 거리 — 같은 곳은 0, 서울 종로구–부산 해운대구는 약 330km', () => {
  const jongno = byLabel('서울특별시 종로구');
  const haeundae = byLabel('부산광역시 해운대구');
  assert.equal(distanceKm(jongno, jongno), 0);
  const km = distanceKm(jongno, haeundae);
  assert.ok(km > 300 && km < 360, `종로–해운대 ${km}`);
  assert.equal(haversineKm({ lat: 37, lng: 127 }, { lat: 37, lng: 127 }), 0);
});

test('가까울수록 빨강, 멀수록 파랑', () => {
  assert.equal(distanceStep(0), 0);
  assert.equal(distanceStep(10_000), DISTANCE_STEPS.length - 1);
  assert.ok(distanceStep(50) < distanceStep(200));
  assert.equal(distanceColor(0), 'var(--px-red-500)');
  assert.equal(distanceColor(10_000), 'var(--px-blue-200)');
  // DESIGN.md 3.1 팔레트 밖의 색은 쓰지 않는다.
  for (const { color } of DISTANCE_STEPS) assert.match(color, /^var\(--px-[a-z]+-\d{3}\)$/);
});

test('시도 기록은 가까운 순', () => {
  const sorted = byDistance([{ km: 300 }, { km: 12 }, { km: 90 }]);
  assert.deepEqual(sorted.map((g) => g.km), [12, 90, 300]);
});

test('시도 기록 정렬 — 최근 순은 마지막 시도가 맨 위, 가까운 순은 거리순', () => {
  const guesses = [{ km: 300 }, { km: 12 }, { km: 90 }];
  assert.deepEqual(sortGuesses(guesses, 'recent').map((g) => g.km), [90, 12, 300]);
  assert.deepEqual(sortGuesses(guesses, 'near').map((g) => g.km), [12, 90, 300]);
  assert.deepEqual(guesses.map((g) => g.km), [300, 12, 90], '원본 순서는 그대로');
});

test('점수 — 1번·0초 100점, 시도 하나에 5점·3초에 1점 감점, 맞히면 최소 10점, 포기 0점', () => {
  assert.equal(scoreFor(1, 0, true), 100);
  assert.equal(scoreFor(1, 2, true), 100);
  assert.equal(scoreFor(4, 0, true), 85);
  assert.equal(scoreFor(1, 30, true), 90);
  assert.equal(scoreFor(3, 45, true), 75);
  assert.equal(scoreFor(30, 0, true), 10);
  assert.equal(scoreFor(1, 600, true), 10);
  assert.equal(scoreFor(1, 0, false), 0);
  assert.equal(scoreFor(12, 300, false), 0);
});

test('경과 시간 표시', () => {
  assert.equal(formatElapsed(0), '0:00');
  assert.equal(formatElapsed(65), '1:05');
  assert.equal(formatElapsed(600), '10:00');
});

test('최고 점수가 계약 표·서버 Catalog 의 santa-map maxScore 와 같다', () => {
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const row = contract.split('\n').find((line) => line.includes('`santa-map`'));
  assert.equal(Number(row.split('|')[3].trim().split(' ')[0]), MAX_SCORE);
  const catalog = readFileSync(new URL('../server/src/main/kotlin/app/features/game/Catalog.kt', import.meta.url), 'utf8');
  assert.match(catalog, new RegExp(`GameInfo\\("santa-map", "[^"]+", ${MAX_SCORE},`));
  assert.equal(scoreFor(1, 0, true), MAX_SCORE);
});

test('경계 단순화(Douglas-Peucker) — 허용오차 안의 점은 지우고 양 끝점과 꺾인 점은 남긴다', () => {
  const line = [[0, 0], [1, 0.1], [2, -0.1], [3, 5], [4, 6], [5, 7], [6, 0]];
  assert.deepEqual(simplifyLine(line, 0.5), [[0, 0], [2, -0.1], [3, 5], [5, 7], [6, 0]]);
  assert.deepEqual(simplifyLine([[0, 0], [1, 0.1], [2, 0]], 0.5), [[0, 0], [2, 0]]);
  // 섬 하나를 혼자 감싸는 고리 모양 arc 는 아무리 작아도 사각형(점 5개)으로 남는다.
  const ring = [[0, 0], [1, 0], [1, 1], [0.5, 1.2], [0, 1], [0, 0]];
  const simplified = simplifyLine(ring, 100);
  assert.equal(simplified.length, 5);
  assert.deepEqual(simplified[0], simplified.at(-1));
});

// T43 시도 바로 가기 · 핀치 확대
import { MAX_ZOOM, fitBounds, pinchView } from '../client/src/features/santa-map/zoom.js';
import { PROVINCE_ORDER, PROVINCE_SHORT } from '../client/src/features/santa-map/game.js';

test('시도 바로 가기 — 17개 시도가 짧은 이름과 지도 안의 범위를 가진다', () => {
  assert.equal(map.provinces.length, 17);
  assert.deepEqual(map.provinces.map((p) => p.code), PROVINCE_ORDER);
  for (const p of map.provinces) {
    assert.ok(PROVINCE_SHORT[p.code], p.code);
    const [[x0, y0], [x1, y1]] = p.bounds;
    assert.ok(x0 >= 0 && y0 >= 0 && x1 <= map.width && y1 <= map.height, `${p.name} 범위가 지도 밖`);
  }
  // 경북 범위에 울릉군(오른쪽 아래 상자로 옮긴 섬)을 넣지 않는다 — 넣으면 경북이 지도 절반을 차지한다.
  const gb = map.provinces.find((p) => p.code === '37');
  assert.ok(gb.bounds[1][1] < map.inset.y, '경북 범위가 아래쪽 울릉 상자까지 내려오면 안 된다');
});

test('fitBounds — 범위 가운데가 화면 가운데에 오고, 작은 시도는 최대 배율에서 멈춘다', () => {
  const { width: w, height: h } = map;
  const gg = map.provinces.find((p) => p.code === '31').bounds;
  const v = fitBounds(gg, w, h);
  assert.ok(v.k > 1 && v.k <= MAX_ZOOM);
  const cx = (gg[0][0] + gg[1][0]) / 2;
  assert.ok(Math.abs(v.x + v.k * cx - w / 2) < 1 || v.x === 0 || v.x === w - v.k * w, '가로 가운데(가장자리면 막힘)');
  const seoul = map.provinces.find((p) => p.code === '11').bounds;
  assert.equal(fitBounds(seoul, w, h).k, MAX_ZOOM);
});

test('pinchView — 두 손가락 거리가 두 배면 두 배 확대, 손가락 가운데 아래 땅은 그대로', () => {
  const from = { k: 1, x: 0, y: 0 };
  const v = pinchView(from, [[100, 100], [140, 100]], [[80, 100], [160, 100]], 400, 600);
  assert.equal(v.k, 2);
  // 가운데(120,100) 지도 좌표는 확대 뒤에도 같은 화면 위치
  assert.equal(v.x + 2 * 120, 120);
  assert.equal(v.y + 2 * 100, 100);
  // 손가락을 같은 거리로 옮기기만 하면 이동
  const moved = pinchView({ k: 2, x: -100, y: -100 }, [[100, 100], [140, 100]], [[90, 90], [130, 90]], 400, 600);
  assert.deepEqual(moved, { k: 2, x: -110, y: -110 });
});

test('도트 지도 — 모든 시군구가 칸을 하나 이상 갖고, 좌표는 칸 크기 배수, 테두리 path 가 있다', async () => {
  const { CELL } = await import('../client/src/features/santa-map/map-data.js');
  for (const r of map.regions) {
    assert.ok(r.d.startsWith('M'), `${r.label} 칸 없음`);
    assert.ok(r.outline.startsWith('M'), `${r.label} 테두리 없음`);
    for (const n of r.d.match(/-?\d+(\.\d+)?/g)) assert.equal(Math.abs(Number(n) % CELL), 0, `${r.label} ${n}`);
  }
  assert.ok(map.districtBorders.length > map.provinceBorders.length);
});

test('커플 명소 — 모두 지도에 있는 시군구를 가리키고 이름이 겹치지 않는다', () => {
  assert.ok(SPOTS.length >= 30);
  for (const spot of SPOTS) assert.ok(byLabel(spot.region), `${spot.name}: ${spot.region} 이 지도에 없다`);
  assert.equal(new Set(SPOTS.map((spot) => spot.name)).size, SPOTS.length);
});

test('명소를 고르면 그 명소의 시군구가 정답이 된다', () => {
  const first = pickSpot(map.regions, () => 0);
  assert.equal(first.spot, SPOTS[0]);
  assert.equal(first.region.label, SPOTS[0].region);
  const last = pickSpot(map.regions, () => 0.999999);
  assert.equal(last.region.label, SPOTS.at(-1).region);
});

test('흩어진 커플 수는 1~30쌍이고, 수에 따라 한마디가 달라진다', () => {
  assert.equal(new Set([1, 5, 6, 15, 16, 25, 26, 30].map(coupleRemark)).size, 4);
  assert.equal(coupleRemark(5), coupleRemark(1));
  assert.notEqual(coupleRemark(6), coupleRemark(5));
  for (let n = MIN_COUPLES; n <= MAX_COUPLES; n++) assert.ok(coupleRemark(n).length <= 30, `${n}쌍 한마디가 30자를 넘는다`);
  assert.equal(pickCouples(() => 0), MIN_COUPLES);
  assert.equal(pickCouples(() => 0.999999), MAX_COUPLES);
  assert.equal(MIN_COUPLES, 1);
  assert.equal(MAX_COUPLES, 30);
});

test('번개 줄기 — 지도 위쪽 끝에서 시작해 정답 지역 가운데에서 끝나고, 좌우로 번갈아 꺾인다', async () => {
  const { BOLT_SEGMENTS, BOLT_SWAY, boltPoints } = await import('../client/src/features/santa-map/thunder.js');
  const points = boltPoints(100, 210, 0);
  assert.equal(points.length, BOLT_SEGMENTS + 1);
  assert.deepEqual(points[0], [100 + BOLT_SWAY, 0]);
  assert.deepEqual(points.at(-1), [100, 210]);
  assert.deepEqual(points[1], [100 - BOLT_SWAY, 30]);
  for (let i = 1; i < points.length; i++) assert.ok(points[i][1] > points[i - 1][1], '아래로만 내려온다');
});
