// T51 크리스마스 탈환 작전: 게임판 위 게이지가 서버의 지옥 보낸 커플 수를 보여 주고, 한 판 하면 그만큼 오른다.
import { test, expect } from '@playwright/test';

test('작전 게이지: 게임판에 지옥 보낸 커플 수가 보이고, 한 판 점수만큼 늘어난다', async ({ page, request }) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e작전' } })).json();
  await page.addInitScript(([id, t]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('playerToken', t);
  }, [playerId, token]);

  const before = (await (await request.get('/api/operation')).json()).couples;
  const res = await request.post('/api/scores', {
    data: { playerId, gameId: 'solo-find', score: 37 },
    headers: { 'X-Player-Token': token },
  });
  expect(res.ok()).toBeTruthy();
  const after = (await (await request.get('/api/operation')).json()).couples;
  expect(after).toBeGreaterThanOrEqual(before + 37);

  await page.goto('/#/board');
  const gauge = page.getByTestId('operation');
  await expect(gauge.getByRole('heading', { name: '크리스마스 탈환 작전' })).toBeVisible();
  await expect(gauge).toContainText('쌍');
  await expect(gauge.getByRole('progressbar')).toBeVisible();
});
