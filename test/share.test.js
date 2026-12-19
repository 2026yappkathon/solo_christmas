import { test } from 'node:test';
import assert from 'node:assert/strict';
import { share, shareUrl } from '../client/src/ui/share.js';

const data = { title: '솔로 크리스마스', text: '내 트리 구경 와 줘', url: 'https://x.test/#/trees?tree=p_1' };

test('공유 시트가 있으면 공유 시트로 보낸다', async () => {
  let sent;
  const nav = { share: async (d) => { sent = d; } };
  assert.equal(await share(data, nav), 'shared');
  assert.deepEqual(sent, data);
});

test('그림 파일을 공유할 수 있으면 파일도 함께 보낸다', async () => {
  let sent;
  const file = { name: 'tree.png' };
  const nav = { canShare: (d) => Boolean(d.files), share: async (d) => { sent = d; } };
  assert.equal(await share({ ...data, file }, nav), 'shared');
  assert.deepEqual(sent.files, [file]);
});

test('파일을 못 보내는 공유 시트면 링크만 보낸다', async () => {
  let sent;
  const nav = { canShare: () => false, share: async (d) => { sent = d; } };
  assert.equal(await share({ ...data, file: { name: 'tree.png' } }, nav), 'shared');
  assert.equal(sent.files, undefined);
});

test('공유 시트가 없으면 글과 링크를 클립보드에 복사한다', async () => {
  let copied;
  const nav = { clipboard: { writeText: async (t) => { copied = t; } } };
  assert.equal(await share(data, nav), 'copied');
  assert.equal(copied, `${data.text}\n${data.url}`);
});

test('사용자가 공유 시트를 닫으면 취소, 다른 오류는 그대로 올린다', async () => {
  const abort = Object.assign(new Error('닫음'), { name: 'AbortError' });
  assert.equal(await share(data, { share: async () => { throw abort; } }), 'cancelled');
  await assert.rejects(share(data, { share: async () => { throw new Error('막힘'); } }), /막힘/);
});

test('공유 주소는 지금 사이트의 해시 화면 주소다', () => {
  assert.equal(shareUrl('trees?tree=p_1', { origin: 'https://x.test', pathname: '/' }), 'https://x.test/#/trees?tree=p_1');
});
