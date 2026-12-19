// G4 단어 맞추기 — 판정이 틀리면 점수가 틀리므로 자모 분리와 워들 판정만 검사한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitJamo, KEY_ROWS } from '../client/src/features/xmas-word/jamo.js';
import { judge, keyStates, scoreFor } from '../client/src/features/xmas-word/judge.js';
import { WORDS } from '../client/src/features/xmas-word/words.js';

const marks = (answer, guess) => judge([...answer], [...guess]).map((m) => m[0]).join('');

test('자모 분리 — 받침 유무', () => {
  assert.deepEqual(splitJamo('산타'), ['ㅅ', 'ㅏ', 'ㄴ', 'ㅌ', 'ㅏ']);
  assert.deepEqual(splitJamo('트리'), ['ㅌ', 'ㅡ', 'ㄹ', 'ㅣ']);
});

test('자모 분리 — 쌍자음·이중모음·겹받침은 기본 자모로 나눈다', () => {
  assert.deepEqual(splitJamo('썰'), ['ㅅ', 'ㅅ', 'ㅓ', 'ㄹ']);
  assert.deepEqual(splitJamo('화'), ['ㅎ', 'ㅗ', 'ㅏ']);
  assert.deepEqual(splitJamo('닭'), ['ㄷ', 'ㅏ', 'ㄹ', 'ㄱ']);
  assert.deepEqual(splitJamo('의'), ['ㅇ', 'ㅡ', 'ㅣ']);
});

test('자모 분리 — 완성형이 아니면 던진다', () => {
  assert.throws(() => splitJamo('ㄱ'));
  assert.throws(() => splitJamo('a'));
});

test('단어 목록 — 30개 이상, 2~3글자, 중복 없음, 모든 자모가 화면 키보드에 있다', () => {
  const keys = new Set(KEY_ROWS.flat());
  assert.ok(WORDS.length >= 30);
  assert.equal(new Set(WORDS).size, WORDS.length);
  for (const word of WORDS) {
    assert.ok(word.length >= 2 && word.length <= 3, word);
    for (const jamo of splitJamo(word)) assert.ok(keys.has(jamo), `${word}: ${jamo}`);
  }
});

test('판정 — 전부 맞음 · 전부 없음 · 위치 틀림', () => {
  assert.equal(marks('abcde', 'abcde'), 'ccccc');
  assert.equal(marks('abcde', 'fghij'), 'aaaaa');
  assert.equal(marks('abcde', 'eabcd'), 'ppppp');
});

test('판정 — 추측에 같은 자모가 더 많으면 정답 개수만큼만 색을 준다', () => {
  // 정답에 a 하나: 맞은 칸이 개수를 먼저 쓰고 나머지 a 는 없음
  assert.equal(marks('abcde', 'aaxxx'), 'caaaa');
  // 정답에 a 하나, 맞은 칸 없음: 앞의 a 하나만 위치 틀림
  assert.equal(marks('xbcda', 'aaxyz'), 'papaa');
});

test('판정 — 정답에 같은 자모가 둘이면 둘까지 표시한다', () => {
  assert.equal(marks('aabcd', 'xyaaz'), 'aappa');
  assert.equal(marks('aabcd', 'axaya'), 'capaa');
});

test('판정 — 실제 단어: 산타 정답의 ㅏ 둘이 이미 맞으면 남는 ㅏ 는 없음', () => {
  assert.deepEqual(judge(splitJamo('산타'), ['ㅏ', 'ㅏ', 'ㅏ', 'ㅌ', 'ㅏ']), ['absent', 'correct', 'absent', 'correct', 'correct']);
});

test('키보드 색 — 자모마다 가장 좋은 판정을 남긴다', () => {
  const states = keyStates([
    { guess: ['a', 'b'], marks: ['present', 'absent'] },
    { guess: ['b', 'a'], marks: ['absent', 'correct'] },
  ]);
  assert.deepEqual(states, { a: 'correct', b: 'absent' });
});

test('점수 — 맞히면 남은 시도 + 1, 못 맞히면 0', () => {
  assert.equal(scoreFor(true, 1), 6);
  assert.equal(scoreFor(true, 6), 1);
  assert.equal(scoreFor(false, 6), 0);
});
