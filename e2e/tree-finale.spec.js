// 게임 다음 흐름: 포인트로 장식 달기 → 새로고침해도 남는다 → 완성 화면에 칭호와 기록증.
import { test, expect } from '@playwright/test';

async function playerWithPoints(request, nickname) {
  const join = await request.post('/api/players', { data: { nickname } });
  const { playerId } = await join.json();
  const score = await request.post('/api/scores', { data: { playerId, gameId: 'xmas-word', score: 6 } });
  expect(score.ok()).toBeTruthy();
  return playerId;
}

test('트리: 장식을 달면 포인트가 줄고 새로고침해도 남는다, 완성 화면에 기록증이 나온다', async ({ page, request }) => {
  const playerId = await playerWithPoints(request, 'e2e트리');
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);
  await page.goto('/#/tree');

  const available = page.getByTestId('available');
  const before = Number(await available.textContent());
  expect(before).toBeGreaterThanOrEqual(20);

  await page.getByRole('button', { name: /오너먼트 20/ }).click();
  const placed = page.waitForResponse((r) => r.url().endsWith('/ornaments') && r.request().method() === 'POST');
  await page.getByLabel('내 트리').click({ position: { x: 150, y: 250 } });
  expect((await placed).status()).toBe(200);
  await expect(available).toHaveText(String(before - 20));

  await page.reload();
  await expect(page.getByText('단 장식 1개')).toBeVisible();

  await page.getByRole('link', { name: /완성/ }).last().click();
  const certificate = page.getByLabel('기록증');
  await expect(certificate).toBeVisible();
  await expect(certificate.getByText('1개')).toBeVisible();
  await expect(page.getByLabel('받은 칭호').locator('li').first()).toBeVisible();
});
