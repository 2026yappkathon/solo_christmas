// 트리 구경: 남의 트리에 좋아요 → 수가 오르고, 다시 누르면 취소. 데모 트리가 미리 있다.
import { test, expect } from '@playwright/test';

test('트리 구경: 좋아요를 누르면 오르고 다시 누르면 내려간다', async ({ page, request }) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e구경' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);
  await page.goto('/#/trees');

  const like = page.getByLabel('루돌프의 트리').getByRole('button');
  const before = Number((await like.textContent()).replace(/\D/g, ''));
  await like.click();
  await expect(like).toHaveText(`좋아요 ${before + 1}`);
  await expect(like).toHaveAttribute('aria-pressed', 'true');
  await like.click();
  await expect(like).toHaveText(`좋아요 ${before}`);
  await expect(like).toHaveAttribute('aria-pressed', 'false');
});
