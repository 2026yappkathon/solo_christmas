import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toRatio } from '../client/src/ui/tree-ratio.js';

const rect = { left: 100, top: 50, width: 300, height: 400 };

test('클릭 위치를 트리 상자 안 비율로 바꾼다', () => {
  assert.deepEqual(toRatio(250, 250, rect), { x: 0.5, y: 0.5 });
});

test('상자 밖 클릭은 끝에 붙인다', () => {
  assert.deepEqual(toRatio(0, 1000, rect), { x: 0, y: 1 });
});
