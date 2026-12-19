// 핵심 흐름: 입장 → 게임 한 판 → 점수 저장 → 칭호. 디자인이 바뀌어도 깨지지 않게 글자·역할 위주로 찾는다.
import { test, expect } from '@playwright/test';

async function join(request, nickname) {
  const res = await request.post('/api/players', { data: { nickname } });
  expect(res.ok()).toBeTruthy();
  return (await res.json()).playerId;
}

async function enterAs(page, playerId) {
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);
}

const scoreSaved = (page, gameId) =>
  page.waitForResponse((r) => r.url().endsWith('/api/scores') && r.request().postDataJSON()?.gameId === gameId);

test('서버가 뜨고 게임 5개가 열려 있다', async ({ request }) => {
  expect((await request.get('/api/health')).ok()).toBeTruthy();
  const schedule = await (await request.get('/api/schedule')).json();
  expect(schedule.games).toHaveLength(5);
});

test('단어 맞추기: 6번 다 틀리고 결과 보기를 누르면 0점이 저장되고 결과 화면으로 간다', async ({ page, request }) => {
  await enterAs(page, await join(request, 'e2e단어'));
  await page.goto('/#/xmas-word');
  const hint = await page.getByText(/자모 \d+칸/).textContent();
  const cells = Number(hint.match(/자모 (\d+)칸/)[1]);
  const firstKey = page.locator('.xw-key:not(.xw-wide)').first();

  for (let row = 0; row < 6; row += 1) {
    for (let i = 0; i < cells; i += 1) await firstKey.click();
    await page.getByRole('button', { name: '입력' }).click();
  }

  const saved = scoreSaved(page, 'xmas-word');
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON().score).toBe(0);
  await expect(page).toHaveURL(/#\/result$/);
});

test('산타 배달지: 끝까지 고르면 점수가 저장되고 칭호가 나온다', async ({ page, request }) => {
  const playerId = await join(request, 'e2e산타');
  await enterAs(page, playerId);
  await page.goto('/#/santa-map');

  const regions = page.locator('svg[aria-label="대한민국 시·도 지도"] g:has(circle)');
  const showResult = page.getByRole('button', { name: '결과 보기' });
  for (let i = 0; i < 10; i += 1) {
    if (await showResult.isVisible()) break;
    await regions.nth(i).click();
  }
  const saved = scoreSaved(page, 'santa-map');
  await showResult.click();
  const res = await saved;
  expect(res.status()).toBe(200);
  await expect(page).toHaveURL(/#\/result$/);

  const awards = await (await request.get(`/api/awards/${playerId}`)).json();
  expect(awards.titles.length).toBeGreaterThan(0);
  expect(awards.record.plays).toBe(1);
});
