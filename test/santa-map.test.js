// G5 산타 배달지 찾기의 점수·거리·색 규칙. 화면 코드는 client/src/features/santa-map/index.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haversineKm, distanceHue, distanceColor, scoreFor, MAX_ATTEMPTS } from '../client/src/features/santa-map/game.js';
import { REGIONS } from '../client/src/features/santa-map/regions.js';

const byName = (name) => REGIONS.find((r) => r.name === name);

test('17개 시·도가 이름 중복 없이 있다', () => {
  assert.equal(REGIONS.length, 17);
  assert.equal(new Set(REGIONS.map((r) => r.name)).size, 17);
});

test('하버사인 거리 — 같은 곳은 0, 서울–부산은 약 325km', () => {
  assert.equal(haversineKm(byName('서울'), byName('서울')), 0);
  const km = haversineKm(byName('서울'), byName('부산'));
  assert.ok(km > 310 && km < 340, `서울–부산 ${km}`);
  assert.equal(Math.round(km), Math.round(haversineKm(byName('부산'), byName('서울'))));
});

test('가까울수록 빨강, 멀수록 파랑', () => {
  assert.equal(distanceHue(0), 0);
  assert.equal(distanceHue(10_000), 240);
  assert.ok(distanceHue(50) < distanceHue(200));
  assert.equal(distanceColor(0), 'hsl(0, 80%, 55%)');
});

test('점수 = 맞히면 11 − 시도 수, 10번 안에 못 맞히면 0', () => {
  assert.equal(scoreFor(1, true), 10);
  assert.equal(scoreFor(4, true), 7);
  assert.equal(scoreFor(MAX_ATTEMPTS, true), 1);
  assert.equal(scoreFor(MAX_ATTEMPTS, false), 0);
});

test('최고 점수가 계약의 santa-map maxScore 와 같다', () => {
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const row = contract.split('\n').find((line) => line.includes('`santa-map`'));
  const maxScore = Number(row.split('|')[3].trim().split(' ')[0]);
  assert.equal(scoreFor(1, true), maxScore);
});
