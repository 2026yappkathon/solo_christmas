// G4 단어 맞추기 — 판정이 틀리면 점수가 틀리므로 자모 분리·워들 판정·점수 산식을 검사한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { splitJamo, KEY_ROWS } from '../client/src/features/xmas-word/jamo.js';
import { MAX_SCORE, judge, keyStates, scoreFor } from '../client/src/features/xmas-word/judge.js';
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

test('점수 — 첫 시도에 0초면 100, 시도 한 번에 8점·3초에 1점 감점', () => {
  assert.equal(scoreFor(true, 1, 0), 100);
  assert.equal(scoreFor(true, 1, 2), 100);
  assert.equal(scoreFor(true, 1, 3), 99);
  assert.equal(scoreFor(true, 2, 0), 92);
  assert.equal(scoreFor(true, 3, 30), 74);
});

test('점수 — 아무리 오래 걸려도 맞히면 10점, 포기하면 0', () => {
  assert.equal(scoreFor(true, 12, 0), 12);
  assert.equal(scoreFor(true, 13, 0), 10);
  assert.equal(scoreFor(true, 1, 600), 10);
  assert.equal(scoreFor(false, 3, 40), 0);
  assert.equal(scoreFor(false, 0, 0), 0);
});

test('점수 — 만점 100 이 계약 게임 표·Catalog.kt 의 maxScore 와 같다', () => {
  const contract = readFileSync(new URL('../docs/contract.md', import.meta.url), 'utf8');
  const catalog = readFileSync(new URL('../server/src/main/kotlin/app/features/game/Catalog.kt', import.meta.url), 'utf8');
  assert.equal(MAX_SCORE, 100);
  assert.equal(Number(contract.match(/\| `xmas-word` \| [^|]+\| (\d+)/)[1]), MAX_SCORE);
  assert.equal(Number(catalog.match(/GameInfo\("xmas-word", "[^"]+", (\d+)/)[1]), MAX_SCORE);
});
