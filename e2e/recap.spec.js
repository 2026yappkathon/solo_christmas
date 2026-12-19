// T37 결산 카드: 처음 완성 화면에 오면 카드를 넘겨 보고, 마지막 장에서 기록증으로 간다. 한 번 보면 다음엔 바로 증서.
import { test, expect } from '@playwright/test';

test('결산 카드: 게임 수 → 등수 → 포인트 → 칭호 → 마무리 → 기록증, 다시 보기', async ({ page, request }) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e결산' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 6 } });
  await request.post(`/api/tree/${playerId}/ornaments`, { headers: { 'X-Player-Token': token }, data: { itemId: 'ball', x: 0.5, y: 0.5 } });
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);

  await page.goto('/#/finale');
  const recap = page.getByRole('dialog', { name: '오늘의 결산' });
  await expect(recap.getByTestId('recap-games')).toContainText('1개 게임');

  await recap.getByTestId('recap-games').click();
  await expect(recap.getByTestId('recap-rank')).toContainText('위');
  await page.keyboard.press('ArrowRight');
  await expect(recap.getByTestId('recap-points')).toContainText('P');
  await page.keyboard.press('ArrowRight');
  // 키가 없는 e2e 서버라 AI 칭호는 null — 규칙 칭호가 대신 공개된다
  await expect(recap.getByTestId('recap-title').locator('.emblem__name')).not.toBeEmpty();
  await page.keyboard.press('ArrowLeft');
  await expect(recap.getByTestId('recap-points')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await recap.getByRole('button', { name: '기록증 받기' }).click();

  await expect(recap).toHaveCount(0);
  await expect(page.getByLabel('기록증')).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('기록증')).toBeVisible();
  await expect(recap).toHaveCount(0);

  await page.getByRole('button', { name: '결산 다시 보기' }).click();
  await expect(recap).toBeVisible();
  await recap.getByRole('button', { name: '건너뛰기' }).click();
  await expect(page.getByLabel('기록증')).toBeVisible();
});
