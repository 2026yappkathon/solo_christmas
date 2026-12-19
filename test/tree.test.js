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

import { TREE_NAMES, TREE_NAME_MAX_LENGTH, randomTreeName } from '../client/src/ui/tree-names.js';

test('랜덤 트리 이름은 목록에서 고르고, 지금 이름과 다른 것을 준다', () => {
  assert.ok(TREE_NAMES.includes(randomTreeName('')));
  assert.notEqual(randomTreeName(TREE_NAMES[0], () => 0), TREE_NAMES[0]);
});

test('랜덤 트리 이름은 모두 서버 한도 안이다', () => {
  for (const name of TREE_NAMES) assert.ok([...name].length <= TREE_NAME_MAX_LENGTH, name);
});
