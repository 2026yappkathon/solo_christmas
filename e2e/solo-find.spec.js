// G3 솔로 찾기: 배경을 잘못 누르면 기회가 줄고, 혼자인 사람 5명을 다 찾고 "결과 보기"를 누르면 점수가 저장된다.
import { test, expect } from '@playwright/test';

async function enterGame(page, request, nickname) {
  const join = await request.post('/api/players', { data: { nickname } });
  expect(join.ok()).toBeTruthy();
  const { playerId } = await join.json();
  await page.addInitScript(([id, name]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('nickname', name);
  }, [playerId, nickname]);
  await page.goto('/#/solo-find');
}

test('솔로 찾기: 배경을 누르면 기회가 3 → 2 로 준다', async ({ page, request }) => {
  await enterGame(page, request, 'e2e솔로오답');
  const lives = page.getByTestId('lives');
  await expect(lives).toHaveAttribute('aria-label', '남은 기회 3');

  // 왼쪽 위 하늘·벽 자리는 모든 장면에서 사람이 없다 (scenes.js 의 사람은 y 0.4 아래).
  await page.getByTestId('scene').click({ position: { x: 8, y: 8 } });
  await expect(lives).toHaveAttribute('aria-label', '남은 기회 2');
  await expect(page.getByTestId('found-count')).toContainText('0/5');
});

test('솔로 찾기: 5명을 다 찾고 결과 보기를 누르면 점수가 저장되고 결과 화면으로 간다', async ({ page, request }) => {
  await enterGame(page, request, 'e2e솔로');
  const solos = page.getByRole('button', { name: '혼자인 사람' });
  await expect(solos).toHaveCount(5);
  for (let i = 0; i < 5; i += 1) await solos.nth(i).click();
  await expect(page.getByTestId('found-count')).toContainText('5/5');

  const saved = page.waitForResponse((r) => r.url().endsWith('/api/scores') && r.request().postDataJSON()?.gameId === 'solo-find');
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  const score = res.request().postDataJSON().score;
  expect(score).toBeGreaterThanOrEqual(1);
  expect(score).toBeLessThanOrEqual(60);

  await expect(page).toHaveURL(/#\/result$/);
});
