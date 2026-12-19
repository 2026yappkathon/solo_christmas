// T41 도전장 링크 만들기·읽기·판정. 화면은 client/src/ui/Challenge.jsx.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { challengePath, challengeUrl, readChallenge, challengeOutcome } from '../client/src/ui/challenge.js';

const where = { origin: 'https://x.test', pathname: '/' };

test('도전장 링크는 게임 화면 주소에 닉네임과 점수를 붙인다', () => {
  assert.equal(challengePath('solo-find', '루돌프', 82), 'solo-find?vs=%EB%A3%A8%EB%8F%8C%ED%94%84&score=82');
  assert.equal(challengeUrl('santa-map', 'a b', 7, where), 'https://x.test/#/santa-map?vs=a+b&score=7');
});

test('만든 링크를 다시 읽으면 같은 도전장이다 (특수문자 닉네임 포함)', () => {
  const hash = `#/${challengePath('couple-split', '눈&사람=1', 55)}`;
  assert.deepEqual(readChallenge(hash), { nickname: '눈&사람=1', score: 55 });
});

test('닉네임이 없거나 점수가 1~100 정수가 아니면 도전장이 없다', () => {
  for (const hash of ['#/solo-find', '#/solo-find?score=50', '#/solo-find?vs=a&score=0', '#/solo-find?vs=a&score=101', '#/solo-find?vs=a&score=3.5', '#/solo-find?vs=%20&score=9']) {
    assert.equal(readChallenge(hash), null, hash);
  }
});

test('닉네임은 12자에서 자른다', () => {
  assert.equal(readChallenge('#/solo-find?vs=1234567890123456&score=9').nickname, '123456789012');
});

test('판정: 넘으면 won, 같으면 tie, 낮으면 lost, 도전장 없으면 null', () => {
  const c = { nickname: 'a', score: 60 };
  assert.equal(challengeOutcome(c, 61), 'won');
  assert.equal(challengeOutcome(c, 60), 'tie');
  assert.equal(challengeOutcome(c, 0), 'lost');
  assert.equal(challengeOutcome(null, 99), null);
});
