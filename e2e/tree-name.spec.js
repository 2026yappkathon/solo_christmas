// T23 트리 이름: 처음엔 "닉네임의 트리", 🎲 로 이름을 넣고 저장하면 트리 구경·기록증에 그 이름이 보인다.
import { test, expect } from '@playwright/test';

test('트리 이름을 랜덤으로 넣고 고쳐 저장하면 구경·완성 화면에 보이고, 비우면 기본 이름', async ({ page, request }, testInfo) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e이름' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 6 } });
  await request.post(`/api/tree/${playerId}/ornaments`, { headers: { 'X-Player-Token': token }, data: { itemId: 'snow', x: 0.5, y: 0.5 } });
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);

  await page.goto('/#/tree');
  const input = page.getByLabel('트리 이름', { exact: true });
  await expect(input).toHaveValue('e2e이름의 트리');

  await page.getByRole('button', { name: '랜덤 트리 이름' }).click();
  await expect(input).not.toHaveValue('e2e이름의 트리');
  await expect(input).toHaveValue(/트리$/);

  const name = `e2e 반짝 ${testInfo.project.name}`.slice(0, 16);
  await input.fill(name);
  await page.getByRole('button', { name: '트리 이름 저장' }).click();
  await expect(page.getByTestId('tree-name')).toHaveText(name);

  await page.goto('/#/trees');
  await expect(page.getByLabel(name, { exact: true })).toBeVisible();

  await page.goto('/#/finale');
  await page.getByRole('button', { name: '건너뛰기' }).click(); // 처음 오면 결산 카드(T37)가 먼저 뜬다
  await expect(page.getByLabel('기록증').getByTestId('tree-name')).toHaveText(name);

  await page.goto('/#/tree');
  await input.fill('');
  await page.getByRole('button', { name: '트리 이름 저장' }).click();
  await expect(page.getByTestId('tree-name')).toHaveText('e2e이름의 트리');
});
