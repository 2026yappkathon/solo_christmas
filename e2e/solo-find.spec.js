// G3 솔로 찾기: 배경을 잘못 누르면 오답이 쌓이고, 5명을 다 찾거나 포기한 뒤 "결과 보기"를 누르면 점수가 저장된다.
import { test, expect } from '@playwright/test';

async function enterGame(page, request, nickname) {
  const join = await request.post('/api/players', { data: { nickname } });
  expect(join.ok()).toBeTruthy();
  const { playerId, token } = await join.json();
  await page.addInitScript(([id, name, t]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('nickname', name);
    localStorage.setItem('playerToken', t); // 쓰기 토큰 (T45)
  }, [playerId, nickname, token]);
  await page.goto('/#/solo-find');
  await page.getByRole('button', { name: '시작', exact: true }).click(); // 시작 전 화면 (a197c97)
}

function waitForSavedScore(page) {
  return page.waitForResponse((r) => r.url().endsWith('/api/scores') && r.request().postDataJSON()?.gameId === 'solo-find');
}

test('솔로 찾기: 배경을 누르면 오답이 0 → 1 로 쌓인다', async ({ page, request }) => {
  await enterGame(page, request, 'e2e솔로오답');
  const misses = page.getByTestId('miss-count');
  await expect(misses).toHaveText('오답 0');

  // 왼쪽 위 하늘·벽 자리는 모든 장면에서 사람이 없다 (scenes.js 의 사람은 y 0.4 아래).
  await page.getByTestId('scene').click({ position: { x: 8, y: 8 } });
  await expect(misses).toHaveText('오답 1');
  await expect(page.getByTestId('found-count')).toContainText('0/5');
});

test('솔로 찾기: 5명을 다 찾고 결과 보기를 누르면 점수가 저장되고 결과 화면으로 간다', async ({ page, request }) => {
  await enterGame(page, request, 'e2e솔로');
  const solos = page.getByRole('button', { name: '혼자인 사람' });
  await expect(solos).toHaveCount(5);
  for (let i = 0; i < 5; i += 1) await solos.nth(i).click();
  await expect(page.getByTestId('found-count')).toContainText('5/5');

  const saved = waitForSavedScore(page);
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  const score = res.request().postDataJSON().score;
  expect(score).toBeGreaterThanOrEqual(10);
  expect(score).toBeLessThanOrEqual(100);

  await expect(page).toHaveURL(/#\/result$/);
});

test('솔로 찾기: 포기하면 0점이 저장된다', async ({ page, request }) => {
  await enterGame(page, request, 'e2e솔로포기');
  await page.getByRole('button', { name: '포기하기' }).click();
  await expect(page.getByText(/포기했어요/)).toBeVisible();

  const saved = waitForSavedScore(page);
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON().score).toBe(0);

  await expect(page).toHaveURL(/#\/result$/);
});
