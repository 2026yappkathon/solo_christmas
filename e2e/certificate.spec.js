// T34 기록증 공유: 완성 화면에서 공유한 링크를 입장 안 한 사람이 열면 그 기록증이 읽기 전용으로 보이고, 입장으로 갈 수 있다.
import { test, expect } from '@playwright/test';

test('기록증 공유 링크 → 입장 없이 증서 보기 → 나도 하러 가기', async ({ page, request, browser }) => {
  const { playerId, tag, token } = await (await request.post('/api/players', { data: { nickname: 'e2e증서' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 6 } });
  await request.post(`/api/tree/${playerId}/ornaments`, { headers: { 'X-Player-Token': token }, data: { itemId: 'ball', x: 0.5, y: 0.5 } });

  await page.addInitScript((id) => {
    localStorage.setItem('playerId', id);
    navigator.share = async (d) => { window.__shared = { text: d.text, url: d.url }; };
  }, playerId);
  await page.goto('/#/finale');
  await page.getByRole('button', { name: '건너뛰기' }).click(); // 처음 오면 결산 카드(T37)가 먼저 뜬다
  await page.getByRole('button', { name: '기록증 공유하기' }).click();
  await expect(page.getByRole('status')).toHaveText('공유했어요.');
  const { url } = await page.evaluate(() => window.__shared);
  expect(url).toContain(`#/certificate?player=${playerId}`);

  // 처음 오는 사람: 저장된 playerId 가 없는 새 브라우저
  const stranger = await (await browser.newContext()).newPage();
  await stranger.goto(url.slice(url.indexOf('#')));
  const certificate = stranger.getByLabel('기록증');
  await expect(certificate).toBeVisible();
  await expect(certificate).toContainText(`e2e증서#${tag}`);
  await expect(stranger.getByLabel('받은 칭호').locator('li').first()).toBeVisible();
  await expect(stranger.locator('nav').getByRole('link', { name: '기록증' })).toHaveCount(0);

  await stranger.getByRole('link', { name: '나도 하러 가기' }).click();
  await expect(stranger).toHaveURL(/#\/board$/);
});

test('없는 사람의 기록증 링크는 안내와 입장 링크', async ({ page }) => {
  await page.goto('/#/certificate?player=p_00000000');
  await expect(page.getByText('기록증을 찾을 수 없어요')).toBeVisible();
  await expect(page.getByRole('link', { name: '나도 하러 가기' })).toBeVisible();
});
