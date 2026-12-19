// 랭킹: 게임을 바꾸면 그 게임 순위가 보이고, 내 줄이 표시된다.
import { test, expect } from '@playwright/test';

test('랭킹: 게임을 바꾸면 순위가 바뀌고 내 줄이 닉네임#번호로 보인다', async ({ page, request }) => {
  const { playerId, tag, token } = await (await request.post('/api/players', { data: { nickname: 'e2e랭킹' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'santa-map', score: 1 } });
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);

  await page.goto('/#/rankings');
  await expect(page.getByLabel('순위').locator('tbody tr').first()).toBeVisible();

  await page.getByRole('tab', { name: '커플 번개 배달지 찾기' }).click();
  await expect(page.getByRole('tab', { name: '커플 번개 배달지 찾기' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByTestId('my-rank')).toContainText(`e2e랭킹#${tag}`);
});
