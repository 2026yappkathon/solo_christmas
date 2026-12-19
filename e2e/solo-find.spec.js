// G3 솔로 찾기: 혼자인 사람 5명을 다 찾으면 점수가 저장되고 결과 화면으로 간다.
import { test, expect } from '@playwright/test';

test('솔로 찾기: 5명을 다 찾으면 점수가 저장되고 결과 화면으로 간다', async ({ page, request }) => {
  const nickname = 'e2e솔로';
  const join = await request.post('/api/players', { data: { nickname } });
  expect(join.ok()).toBeTruthy();
  const { playerId } = await join.json();
  await page.addInitScript(([id, name]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('nickname', name);
  }, [playerId, nickname]);

  await page.goto('/#/solo-find');
  const solos = page.getByRole('button', { name: '혼자인 사람' });
  await expect(solos).toHaveCount(5);

  const saved = page.waitForResponse((r) => r.url().endsWith('/api/scores') && r.request().postDataJSON()?.gameId === 'solo-find');
  for (let i = 0; i < 5; i += 1) await solos.nth(i).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  const score = res.request().postDataJSON().score;
  expect(score).toBeGreaterThan(0);
  expect(score).toBeLessThanOrEqual(60);

  await expect(page).toHaveURL(/#\/result$/);
});
