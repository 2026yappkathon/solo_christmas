// T31 공유: 폰은 공유 시트(여기선 가짜로 바꿔 끼워 받은 값을 본다), PC 는 클립보드 복사.
// 공유 링크로 들어오면 그 트리가 트리 구경 맨 위에 보인다.
import { test, expect } from '@playwright/test';

async function playerWithTree(request, nickname) {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname } })).json();
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 6 } });
  await request.post(`/api/tree/${playerId}/ornaments`, { headers: { 'X-Player-Token': token }, data: { itemId: 'ball', x: 0.5, y: 0.5 } });
  return playerId;
}

test('공유 시트가 있으면 트리 링크와 PNG 그림을 함께 보낸다, 링크로 오면 그 트리가 맨 위', async ({ page, request }) => {
  const playerId = await playerWithTree(request, 'e2e공유');
  await page.addInitScript((id) => {
    localStorage.setItem('playerId', id);
    navigator.canShare = () => true;
    navigator.share = async (d) => {
      window.__shared = { text: d.text, url: d.url, files: (d.files ?? []).map((f) => ({ name: f.name, type: f.type, size: f.size })) };
    };
  }, playerId);

  await page.goto('/#/tree');
  await page.getByRole('button', { name: '내 트리 자랑하기' }).click();
  await expect(page.getByRole('status')).toHaveText('공유했어요.');
  const shared = await page.evaluate(() => window.__shared);
  expect(shared.url).toContain(`#/trees?tree=${playerId}`);
  expect(shared.text).toContain('e2e공유의 트리');
  expect(shared.files).toHaveLength(1);
  expect(shared.files[0].type).toBe('image/png');
  expect(shared.files[0].size).toBeGreaterThan(1000);

  await page.goto(`/#/trees?tree=${playerId}`);
  await page.reload();
  const first = page.getByRole('list').locator('li').first();
  await expect(first).toHaveAttribute('aria-current', 'true');
  await expect(first).toHaveAttribute('aria-label', 'e2e공유의 트리');

  await page.goto('/#/rankings');
  await page.getByRole('tab', { name: /커플 갈라놓기/ }).click();
  await page.getByRole('button', { name: '내 순위 공유하기' }).click();
  expect((await page.evaluate(() => window.__shared)).text).toMatch(/\d+위, \d+점/);
});

test('공유 시트가 없으면(PC) 글과 링크를 클립보드에 복사한다', async ({ page, request, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const playerId = await playerWithTree(request, 'e2e복사');
  await page.addInitScript((id) => {
    localStorage.setItem('playerId', id);
    Object.defineProperty(navigator, 'share', { value: undefined });
  }, playerId);

  await page.goto('/#/tree');
  await page.getByRole('button', { name: '내 트리 자랑하기' }).click();
  await expect(page.getByRole('status')).toContainText('링크를 복사했어요');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(`#/trees?tree=${playerId}`);
});

test('게임 결과 화면에서 점수와 순위를 공유한다', async ({ page, request }) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e결과' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  const saved = await (await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 6 } })).json();
  await page.addInitScript(([id, result]) => {
    localStorage.setItem('playerId', id);
    sessionStorage.setItem('lastResult', JSON.stringify({ gameId: 'couple-split', score: 6, ...result }));
    navigator.share = async (d) => { window.__shared = { text: d.text, url: d.url }; };
  }, [playerId, saved]);

  await page.goto('/#/result');
  await page.getByRole('button', { name: '결과 공유하기' }).click();
  const shared = await page.evaluate(() => window.__shared);
  expect(shared.text).toMatch(/6점, \d+위예요/);
  expect(shared.url).toContain('#/couple-split');
});
