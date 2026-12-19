// G4 커플 갈라놓기 — 만점이 계약과 어긋나거나 피할 수 없는 줄이 나오면 안 되므로 줄 만들기·충돌·점수를 검사한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  COUPLE_ROWS, GAME_SECONDS, LANES, MAX_SCORE, HIT_SECONDS,
  buildRows, finalScore, hitItem, speedAt, speedLevel, isGone, moveLane, spawnRow, stepItem, touches,
} from '../client/src/features/couple-split/game.js';

test('커플 갈라놓기 — 커플은 늘 50쌍, 한 줄에 한 쌍 이하, 솔로를 피할 라인이 늘 있다', () => {
  for (let n = 0; n < 200; n += 1) {
    const rows = buildRows();
    assert.equal(rows.flatMap((r) => r.items).filter((i) => i.kind === 'couple').length, COUPLE_ROWS);
    for (const row of rows) {
      assert.ok(row.items.length >= 1);
      assert.equal(new Set(row.items.map((i) => i.lane)).size, row.items.length);
      assert.ok(row.items.filter((i) => i.kind === 'couple').length <= 1);
      assert.ok(row.items.filter((i) => i.kind === 'solo').length < LANES);
    }
  }
});

test('커플 갈라놓기 — 커플만 따라가면 끝나기 전에 솔로를 안 치고 만점이 나온다', () => {
  for (let n = 0; n < 50; n += 1) {
    const rows = buildRows();
    let items = [], spawned = 0, ran = 0, couples = 0, solos = 0, lane = 1;
    const dt = 1 / 60;
    for (let t = 0; t < GAME_SECONDS; t += dt) {
      const moved = speedAt(t) * dt;
      ran += moved;
      while (spawned < rows.length && ran >= rows[spawned].at) { items.push(...spawnRow(rows[spawned], spawned)); spawned += 1; }
      items = items.map((i) => stepItem(i, dt, moved)).filter((i) => !isGone(i));
      // 가장 앞 줄(아직 안 지나간 줄)을 보고 커플 라인, 없으면 빈 라인으로 간다
      const ahead = items.filter((i) => i.hitFor === null && i.y < 0.88).sort((a, b) => b.y - a.y);
      if (ahead[0]) {
        const row = ahead.filter((i) => i.id.split('-')[0] === ahead[0].id.split('-')[0]);
        const couple = row.find((i) => i.kind === 'couple');
        const rowDone = items.some((i) => i.hitFor !== null && i.kind === 'couple' && i.id.split('-')[0] === ahead[0].id.split('-')[0]);
        if (couple) lane = couple.lane;
        else if (!rowDone) lane = [0, 1, 2].find((l) => !row.some((i) => i.lane === l));
      }
      items = items.map((i) => {
        if (!touches(i, lane)) return i;
        if (i.kind === 'couple') couples += 1; else solos += 1;
        return hitItem(i);
      });
    }
    assert.equal(solos, 0);
    assert.equal(finalScore(couples, solos), MAX_SCORE);
  }
});

test('커플 갈라놓기 — 한 번 부딪힌 것은 다시 세지 않고 잠시 뒤 사라진다', () => {
  const [item] = spawnRow({ items: [{ kind: 'solo', lane: 2 }] }, 0);
  const near = { ...item, y: 0.8 };
  assert.equal(touches(near, 2), true);
  assert.equal(touches(near, 1), false);
  const hit = hitItem(near);
  assert.equal(touches(hit, 2), false);
  assert.equal(isGone(stepItem(hit, HIT_SECONDS, 0)), true);
});

test('커플 갈라놓기 — 안 부딪히고 버틸수록 빨라지고 최고 속도에서 멈춘다', () => {
  assert.ok(speedAt(10) > speedAt(0));
  assert.ok(speedAt(20) > speedAt(10));
  assert.equal(speedAt(25), speedAt(100));
  assert.equal(speedLevel(0), 1);
  assert.equal(speedLevel(100), 5);
});

test('커플 갈라놓기 — 점수는 0점 밑으로 안 내려가고 라인은 밖으로 안 나간다', () => {
  assert.equal(finalScore(1, 5), 0);
  assert.equal(finalScore(10, 2), 14);
  assert.equal(moveLane(0, -1), 0);
  assert.equal(moveLane(2, 1), 2);
});

test('커플 갈라놓기 — 만점이 계약 게임 표·Catalog.kt 의 maxScore 와 같다', () => {
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const catalog = readFileSync(new URL('../server/src/main/kotlin/app/features/game/Catalog.kt', import.meta.url), 'utf8');
  assert.equal(Number(contract.match(/\| `couple-split` \| [^|]+\| (\d+)/)[1]), MAX_SCORE);
  assert.equal(Number(catalog.match(/GameInfo\("couple-split", "[^"]+", (\d+)/)[1]), MAX_SCORE);
});
