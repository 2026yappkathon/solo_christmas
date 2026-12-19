// T17 꾸미기 개편: 상점에서 나무·꼭대기를 사고, 꾸미기에서 골라 끼우면 완성·구경 화면에도 그대로 보인다.
import { test, expect } from '@playwright/test';

test('나무와 꼭대기를 사서 끼우면 새로고침·완성 화면에도 남는다', async ({ page, request }) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e꾸미기' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 100 } });
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);

  await page.goto('/#/shop');
  await page.getByRole('button', { name: '눈 덮인 전나무 사기' }).click();
  await page.getByRole('button', { name: '리본 사기' }).click();
  await expect(page.getByLabel('꼭대기 상품').getByText('가지고 있음')).toBeVisible();

  await page.getByRole('tab', { name: '꾸미기' }).click(); // 상점·꾸미기는 트리 화면 안 전환
  await expect(page.getByTestId('topper')).toHaveCount(0);
  await page.getByRole('group', { name: '나무' }).getByRole('button', { name: '눈 덮인 전나무' }).click();
  await page.getByRole('group', { name: '꼭대기' }).getByRole('button', { name: '리본' }).click();
  await expect(page.getByTestId('topper')).toBeVisible();
  await expect(page.getByRole('group', { name: '나무' }).getByRole('button', { name: '눈 덮인 전나무' })).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(page.getByTestId('topper')).toBeVisible();

  await page.getByRole('group', { name: '꼭대기' }).getByRole('button', { name: '비우기' }).click();
  await expect(page.getByTestId('topper')).toHaveCount(0);
  await page.getByRole('group', { name: '꼭대기' }).getByRole('button', { name: '리본' }).click();

  await page.getByRole('link', { name: '다 꾸몄어요' }).click();
  await page.getByRole('button', { name: '건너뛰기' }).click(); // 처음 오면 결산 카드(T37)가 먼저 뜬다
  await expect(page.getByLabel('기록증').getByTestId('topper')).toBeVisible();

  const tree = await (await request.get(`/api/tree/${playerId}`)).json();
  expect(tree.slots).toEqual({ tree: 'snowy', topper: 'bow', base: null });
});
