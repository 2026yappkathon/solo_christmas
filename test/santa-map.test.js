// G5 산타 배달지 찾기의 점수·거리·색 규칙과 시군구 지도 데이터. 화면 코드는 client/src/features/santa-map/index.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MAX_ATTEMPTS,
  PROVINCE_NAMES,
  byDistance,
  distanceColor,
  distanceHue,
  haversineKm,
  provinceCode,
  regionLabel,
  scoreFor,
} from '../client/src/features/santa-map/game.js';
import { OBJECT_NAME, buildMap, distanceKm } from '../client/src/features/santa-map/map-data.js';

const topo = JSON.parse(readFileSync(new URL('../client/src/features/santa-map/municipalities-2018.topo.json', import.meta.url), 'utf8'));
const map = buildMap(topo);
const byLabel = (label) => map.regions.find((r) => r.label === label);

test('시군구 250개, 시·도 코드 17개 모두 이름이 있다', () => {
  const geometries = topo.objects[OBJECT_NAME].geometries;
  assert.equal(geometries.length, 250);
  const codes = new Set(geometries.map((g) => provinceCode(g.properties.code)));
  assert.equal(codes.size, 17);
  for (const code of codes) assert.ok(PROVINCE_NAMES[code], `시·도 이름 없음: ${code}`);
});

test('정답 문구는 시·도 이름으로 시작하고 250개가 모두 다르다', () => {
  assert.equal(map.regions.length, 250);
  for (const region of map.regions) {
    assert.ok(region.label.startsWith(PROVINCE_NAMES[provinceCode(region.code)]), region.label);
    assert.ok(region.d.length > 0, `경계 없음: ${region.label}`);
  }
  assert.equal(new Set(map.regions.map((r) => r.label)).size, 250);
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
  assert.equal(distanceHue(0), 0);
  assert.equal(distanceHue(10_000), 240);
  assert.ok(distanceHue(50) < distanceHue(200));
  assert.equal(distanceColor(0), 'hsl(0, 80%, 55%)');
});

test('시도 기록은 가까운 순', () => {
  const sorted = byDistance([{ km: 300 }, { km: 12 }, { km: 90 }]);
  assert.deepEqual(sorted.map((g) => g.km), [12, 90, 300]);
});

test('점수 — 1번 10점, 10번 1점, 11~15번도 1점, 못 맞히면 0', () => {
  assert.equal(MAX_ATTEMPTS, 15);
  assert.equal(scoreFor(1, true), 10);
  assert.equal(scoreFor(4, true), 7);
  assert.equal(scoreFor(10, true), 1);
  for (let attempts = 11; attempts <= MAX_ATTEMPTS; attempts += 1) assert.equal(scoreFor(attempts, true), 1);
  assert.equal(scoreFor(MAX_ATTEMPTS, false), 0);
});

test('최고 점수가 계약의 santa-map maxScore 와 같다', () => {
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const row = contract.split('\n').find((line) => line.includes('`santa-map`'));
  const maxScore = Number(row.split('|')[3].trim().split(' ')[0]);
  assert.equal(scoreFor(1, true), maxScore);
});
