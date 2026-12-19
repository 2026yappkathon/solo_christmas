// G2 커플템 부수기의 규칙. 화면 코드는 client/src/features/couple-slice/index.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COUPLE_ITEMS,
  GAME_SECONDS,
  PENALTY_COUNT,
  PENALTY_ITEMS,
  SPAWN_TIMES,
  TOTAL_ITEMS,
  buildDeck,
  finalScore,
  isGone,
  isHit,
  spawnItem,
  stepItem,
} from '../client/src/features/couple-slice/game.js';

const anyKind = { penalty: false, ...COUPLE_ITEMS[0] };

test('점수는 자른 수 − 감점이고 0 아래로 내려가지 않는다', () => {
  assert.equal(finalScore(12, 3), 9);
  assert.equal(finalScore(1, 4), 0);
});

test('던진 물체는 무대 안까지 올라왔다가 아래로 떨어져 사라진다', () => {
  let item = spawnItem(1, anyKind);
  let top = item.y;
  let steps = 0;
  while (!isGone(item)) {
    item = stepItem(item, 0.016);
    top = Math.min(top, item.y);
    steps += 1;
    assert.ok(steps < 1000, '사라지지 않는다');
  }
  assert.ok(top > 0 && top < 0.6, `꼭대기 ${top}`);
});

test('가까이 지나가면 잘리고, 이미 잘린 것은 다시 잘리지 않는다', () => {
  const item = { ...spawnItem(1, anyKind), x: 0.5, y: 0.5 };
  const near = { x: 0.52, y: 0.51 };
  const far = { x: 0.9, y: 0.5 };
  assert.equal(isHit(item, near, near), true);
  assert.equal(isHit(item, far, far), false);
  assert.equal(isHit({ ...item, slicedFor: 0 }, near, near), false);
});

test('빠르게 그어 물체를 건너뛴 선분도 자른 것으로 본다', () => {
  const item = { ...spawnItem(1, anyKind), x: 0.5, y: 0.5 };
  assert.equal(isHit(item, { x: 0.1, y: 0.5 }, { x: 0.9, y: 0.5 }), true);
  assert.equal(isHit(item, { x: 0.1, y: 0.1 }, { x: 0.9, y: 0.1 }), false);
});

test('한 번 그은 선분에 걸친 물체는 커플템이든 감점 물체든 모두 잘린다', () => {
  const left = { ...spawnItem(1, anyKind), x: 0.3, y: 0.5 };
  const right = { ...spawnItem(2, anyKind), x: 0.7, y: 0.5 };
  const above = { ...spawnItem(3, anyKind), x: 0.5, y: 0.2 };
  const from = { x: 0.1, y: 0.5 };
  const to = { x: 0.9, y: 0.5 };
  assert.deepEqual([left, right, above].map((item) => isHit(item, from, to)), [true, true, false]);
});

const count = (list, test) => list.filter(test).length;

test('한 판에 준비되는 물체는 매번 120개 — 커플템 100개, 감점 20개', () => {
  for (let game = 0; game < 200; game++) {
    const deck = buildDeck();
    assert.equal(deck.length, TOTAL_ITEMS);
    assert.equal(count(deck, (kind) => kind.penalty), PENALTY_COUNT);
    assert.equal(count(deck, (kind) => !kind.penalty), 100);
    assert.equal(PENALTY_COUNT, 20);
    for (const kind of deck) {
      const names = (kind.penalty ? PENALTY_ITEMS : COUPLE_ITEMS).map((k) => k.name);
      assert.ok(names.includes(kind.name), `${kind.name} 이 ${kind.penalty ? '감점' : '커플템'} 목록에 없다`);
    }
  }
});

test('순서는 묶음 없이 완전히 무작위다 — 감점이 맨 앞에도, 연달아서도 나온다', () => {
  let firstIsPenalty = 0;
  let hasPenaltyPair = 0;
  for (let game = 0; game < 300; game++) {
    const deck = buildDeck();
    if (deck[0].penalty) firstIsPenalty += 1;
    if (deck.some((kind, i) => i > 0 && kind.penalty && deck[i - 1].penalty)) hasPenaltyPair += 1;
  }
  // 맨 앞이 감점일 확률은 20/120 = 17%, 감점이 한 번이라도 연달아 나올 확률은 99% 이상.
  assert.ok(firstIsPenalty > 20 && firstIsPenalty < 85, `맨 앞 감점 ${firstIsPenalty}/300`);
  assert.ok(hasPenaltyPair > 240, `연달아 감점 ${hasPenaltyPair}/300`);
});

test('물체는 뒤로 갈수록 빨리 나오고, 끝나기 직전까지 나온다', () => {
  assert.equal(SPAWN_TIMES.length, TOTAL_ITEMS);
  assert.equal(SPAWN_TIMES[0], 0);
  const gaps = SPAWN_TIMES.slice(1).map((time, i) => time - SPAWN_TIMES[i]);
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] < gaps[i - 1], `${i}번째 간격이 줄지 않는다`);
  const last = SPAWN_TIMES.at(-1);
  assert.ok(last < GAME_SECONDS && last > GAME_SECONDS - 0.7, `마지막 물체 ${last.toFixed(2)}초`);
});
