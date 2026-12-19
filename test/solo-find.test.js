// G3 솔로 찾기의 판정·장면 데이터·점수 규칙. 화면 코드는 client/src/features/solo-find/index.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  hitTarget, distance, toNormalized, gameStatus, elapsedSeconds, scoreFor, pickScene, pickHintTarget,
  TARGET_COUNT, MAX_SCORE, MIN_WIN_SCORE, HINT_PENALTY_SECONDS,
} from '../client/src/features/solo-find/game.js';
import { SCENES } from '../client/src/features/solo-find/scenes.js';

const ASSET_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'];
const hasImage = (scene) => ASSET_EXTENSIONS.some((ext) => existsSync(new URL(`../client/src/assets/${scene.image}.${ext}`, import.meta.url)));
const SQUARE = 1;
const TALL = 3 / 4;

test('판정: 원 안은 그 정답, 밖은 null, 경계(거리 = r)는 정답', () => {
  const targets = [{ x: 0.2, y: 0.2, r: 0.05 }, { x: 0.7, y: 0.6, r: 0.05 }];
  assert.equal(hitTarget(targets, { x: 0.2, y: 0.2 }, SQUARE), 0);
  assert.equal(hitTarget(targets, { x: 0.72, y: 0.61 }, SQUARE), 1);
  assert.equal(hitTarget(targets, { x: 0.25, y: 0.2 }, SQUARE), 0);
  assert.equal(hitTarget(targets, { x: 0.2501, y: 0.2 }, SQUARE), null);
  assert.equal(hitTarget(targets, { x: 0.5, y: 0.5 }, SQUARE), null);
});

test('판정: 세로로 긴 그림은 y 차이를 너비 단위로 바꿔 잰다', () => {
  const targets = [{ x: 0.5, y: 0.5, r: 0.05 }];
  // aspect 3/4 에서 y 0.0375 = 너비 0.05. 경계는 정답, 조금 더 가면 오답.
  assert.equal(hitTarget(targets, { x: 0.5, y: 0.5375 }, TALL), 0);
  assert.equal(hitTarget(targets, { x: 0.5, y: 0.539 }, TALL), null);
  // 같은 y 차이라도 정사각형이면 원 안.
  assert.equal(hitTarget(targets, { x: 0.5, y: 0.545 }, SQUARE), 0);
});

test('화면 좌표를 장면 상자 기준 0~1 로 바꾸고 밖은 자른다', () => {
  const rect = { left: 100, top: 50, width: 400, height: 200 };
  assert.deepEqual(toNormalized(300, 150, rect), { x: 0.5, y: 0.5 });
  assert.deepEqual(toNormalized(100, 50, rect), { x: 0, y: 0 });
  assert.deepEqual(toNormalized(0, 999, rect), { x: 0, y: 1 });
});

test('장면은 3개 이상이고 id 가 겹치지 않는다', () => {
  assert.ok(SCENES.length >= 3);
  assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
});

test('모든 장면: 정답 5명, 좌표·반지름이 0~1 안, 판정 원이 그림 밖으로 나가지 않는다', () => {
  for (const scene of SCENES) {
    assert.ok(scene.aspect > 0, scene.id);
    assert.equal(scene.targets.length, TARGET_COUNT, scene.id);
    for (const t of [...scene.targets, ...scene.decoys]) {
      assert.ok(t.x >= 0 && t.x <= 1 && t.y >= 0 && t.y <= 1, `${scene.id} ${t.x},${t.y}`);
    }
    for (const t of scene.targets) {
      assert.ok(t.r > 0 && t.r < 0.5, `${scene.id} r ${t.r}`);
      assert.ok(t.x - t.r >= 0 && t.x + t.r <= 1, `${scene.id} x ${t.x}`);
      const rY = t.r * scene.aspect; // 반지름을 높이 비율로
      assert.ok(t.y - rY >= 0 && t.y + rY <= 1, `${scene.id} y ${t.y}`);
    }
  }
});

// 커플 자리표시(decoys)는 그림 파일이 없을 때만 그려지므로 그 장면만 본다.
test('모든 장면: 정답끼리 판정 원이 겹치지 않고, 그림 없는 장면의 커플 자리표시는 정답 원 밖에 있다', () => {
  for (const scene of SCENES) {
    const { targets, decoys, aspect } = scene;
    for (let i = 0; i < targets.length; i += 1) {
      for (let j = i + 1; j < targets.length; j += 1) {
        assert.ok(distance(targets[i], targets[j], aspect) > targets[i].r + targets[j].r, `${scene.id}: ${i} ↔ ${j}`);
      }
    }
    if (hasImage(scene)) continue;
    for (const d of decoys) {
      assert.equal(hitTarget(targets, d, aspect), null, `${scene.id}: 커플 ${d.x},${d.y} 이 정답 원 안`);
    }
    assert.ok(decoys.length >= 20, `${scene.id}: 커플이 너무 적다`);
  }
});

test('상태: 다 찾음이 먼저, 그다음 포기, 아니면 계속 (시간·기회 제한 없음)', () => {
  assert.equal(gameStatus({ foundCount: 0, gaveUp: false }), 'playing');
  assert.equal(gameStatus({ foundCount: 4, gaveUp: false }), 'playing');
  assert.equal(gameStatus({ foundCount: 4, gaveUp: true }), 'gaveUp');
  assert.equal(gameStatus({ foundCount: TARGET_COUNT, gaveUp: false }), 'won');
  assert.equal(gameStatus({ foundCount: TARGET_COUNT, gaveUp: true }), 'won');
});

test('걸린 시간: 시작부터 지난 초(내림), 힌트를 쓰면 +10초', () => {
  const start = 1_000_000;
  assert.equal(elapsedSeconds(start, start, false), 0);
  assert.equal(elapsedSeconds(start, start + 42_999, false), 42);
  assert.equal(elapsedSeconds(start, start + 42_999, true), 42 + HINT_PENALTY_SECONDS);
  assert.equal(HINT_PENALTY_SECONDS, 10);
  assert.equal(elapsedSeconds(start, start - 500, false), 0);
});

test('점수: 오답 0·0초면 만점, 오답 1번 −5 · 3초마다 −1', () => {
  assert.equal(scoreFor('won', 0, 0), MAX_SCORE);
  assert.equal(scoreFor('won', 0, 2), 100);
  assert.equal(scoreFor('won', 0, 3), 99);
  assert.equal(scoreFor('won', 1, 0), 95);
  assert.equal(scoreFor('won', 2, 30), 80);
  assert.equal(scoreFor('won', 3, 45), 70);
});

test('점수: 다 찾았으면 아무리 늦거나 많이 틀려도 하한 10점', () => {
  assert.equal(MIN_WIN_SCORE, 10);
  assert.equal(scoreFor('won', 0, 270), 10);
  assert.equal(scoreFor('won', 18, 0), 10);
  assert.equal(scoreFor('won', 30, 600), 10);
});

test('점수: 포기하면 0', () => {
  assert.equal(scoreFor('gaveUp', 0, 0), 0);
  assert.equal(scoreFor('gaveUp', 5, 100), 0);
  assert.equal(scoreFor('playing', 0, 0), 0);
});

test('점수: 힌트는 걸린 시간에 10초를 더해 그만큼 깎인다', () => {
  const start = 0;
  const at = 30_000;
  const without = scoreFor('won', 0, elapsedSeconds(start, at, false));
  const withHint = scoreFor('won', 0, elapsedSeconds(start, at, true));
  assert.equal(without, 90);
  assert.equal(withHint, 87);
});

test('장면 고르기: 범위 안, 바로 전 장면은 피한다', () => {
  for (let k = 0; k < 50; k += 1) {
    const value = k / 50;
    const index = pickScene(3, 1, () => value);
    assert.ok([0, 2].includes(index), `${value} → ${index}`);
  }
  assert.equal(pickScene(1, 0, () => 0.9), 0);
  const first = pickScene(SCENES.length, -1, () => 0.999);
  assert.ok(first >= 0 && first < SCENES.length);
});

test('힌트는 못 찾은 정답만, 다 찾았으면 null', () => {
  const found = new Set([0, 1, 3]);
  for (const value of [0, 0.4, 0.99]) {
    assert.ok([2, 4].includes(pickHintTarget(found, TARGET_COUNT, () => value)));
  }
  assert.equal(pickHintTarget(new Set([0, 1, 2, 3, 4]), TARGET_COUNT), null);
});

test('최고 점수 100 이 계약 표·서버 Catalog 의 solo-find maxScore 와 같다', () => {
  assert.equal(MAX_SCORE, 100);
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const row = contract.split('\n').find((line) => line.includes('`solo-find`'));
  const maxScore = Number(row.split('|')[3].trim().split(' ')[0]);
  assert.equal(MAX_SCORE, maxScore);
  const catalog = readFileSync(new URL('../server/src/main/kotlin/app/features/game/Catalog.kt', import.meta.url), 'utf8');
  const entry = catalog.match(/GameInfo\("solo-find", "[^"]*", (\d+),/);
  assert.ok(entry, 'Catalog.kt 에 solo-find 줄이 없다');
  assert.equal(Number(entry[1]), MAX_SCORE);
});
