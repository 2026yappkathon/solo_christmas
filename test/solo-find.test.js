// G3 솔로 찾기의 배치·점수 규칙. 화면 코드는 client/src/features/solo-find/index.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  layoutScene, overlaps, scoreFor, createRng,
  SOLO_COUNT, COUPLE_COUNT, SCENE_WIDTH, SCENE_HEIGHT, ITEM_SIZE, MAX_SCORE, GAME_SECONDS,
} from '../client/src/features/solo-find/game.js';

const SEEDS = [0, 1, 42, 123456789, 2 ** 32 - 1];

test('혼자인 사람 5명과 커플 수십 명이 나온다', () => {
  for (const seed of SEEDS) {
    const people = layoutScene(seed);
    assert.equal(people.filter((p) => p.kind === 'solo').length, SOLO_COUNT);
    assert.equal(people.filter((p) => p.kind === 'couple').length, COUPLE_COUNT);
    assert.ok(COUPLE_COUNT >= 20);
  }
});

test('아무도 겹치지 않고 장면 안에 있다', () => {
  for (let seed = 0; seed < 200; seed += 1) {
    const people = layoutScene(seed);
    for (const p of people) {
      assert.ok(p.x - ITEM_SIZE / 2 >= 0 && p.x + ITEM_SIZE / 2 <= SCENE_WIDTH, `seed ${seed} x ${p.x}`);
      assert.ok(p.y - ITEM_SIZE / 2 >= 0 && p.y + ITEM_SIZE / 2 <= SCENE_HEIGHT, `seed ${seed} y ${p.y}`);
    }
    for (let i = 0; i < people.length; i += 1) {
      for (let j = i + 1; j < people.length; j += 1) {
        assert.ok(!overlaps(people[i], people[j]), `seed ${seed}: ${i} ↔ ${j}`);
      }
    }
  }
});

test('같은 시드는 같은 판, 다른 시드는 다른 판', () => {
  assert.deepEqual(layoutScene(7), layoutScene(7));
  const solos = (seed) => layoutScene(seed).filter((p) => p.kind === 'solo').map((p) => [p.x, p.y]);
  assert.notDeepEqual(solos(7), solos(8));
});

test('난수는 0 이상 1 미만', () => {
  const rng = createRng(99);
  for (let i = 0; i < 1000; i += 1) {
    const v = rng();
    assert.ok(v >= 0 && v < 1);
  }
});

test('점수 = 남은 초, 정수, 0 ~ maxScore 로 자른다', () => {
  assert.equal(scoreFor(GAME_SECONDS), MAX_SCORE);
  assert.equal(scoreFor(37), 37);
  assert.equal(scoreFor(12.9), 12);
  assert.equal(scoreFor(0), 0);
  assert.equal(scoreFor(-3), 0);
  assert.equal(scoreFor(999), MAX_SCORE);
});

test('최고 점수가 계약의 solo-find maxScore 와 같다', () => {
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const row = contract.split('\n').find((line) => line.includes('`solo-find`'));
  const maxScore = Number(row.split('|')[3].trim().split(' ')[0]);
  assert.equal(MAX_SCORE, maxScore);
});
