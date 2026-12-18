// 계약 테스트: docs/contract.md 의 응답 모양을 지키는지 본다.
// 새 API 를 만들면 이 파일을 복사해 응답의 필수 필드만 확인한다 (해커톤이라 그 이상은 쓰지 않는다).
import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/index.js';

let server;
let base;

before(async () => {
  const app = await createApp();
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test('GET /api/health 는 ok 와 time 을 준다', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(typeof body.time, 'string');
});

test('없는 API 는 JSON 404', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
  assert.match((await res.json()).error, /없는 API/);
});
