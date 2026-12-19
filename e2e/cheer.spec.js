// 판 끝 연출과 다음 할 일 (T38): 점수가 있으면 축하, 0점이면 위로 · 게임판 진행 막대 · 상점은 장식부터.
import { test, expect } from '@playwright/test';

async function finishGame(page, request, nickname, score) {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  const result = await (await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score } })).json();
  await page.addInitScript(([id, last]) => {
    localStorage.setItem('playerId', id);
    sessionStorage.setItem('lastResult', JSON.stringify(last));
  }, [playerId, { gameId: 'couple-split', score, ...result }]);
  return result;
}

test('점수가 있으면 축하 연출과 포인트가 끝까지 올라간다', async ({ page, request }) => {
  const result = await finishGame(page, request, 'e2e축하', 5);
  await page.goto('/#/result');
  await expect(page.getByTestId('result-cheer')).toHaveText('최고 기록 경신!');
  await expect(page.getByTestId('result-headline')).toHaveText('커플 5쌍 지옥행 확정'); // T53
  await expect(page.getByTestId('result-operation')).toContainText(/작전 기여 \d+\.\d% · (다음 단계 '.+'까지 커플 [\d,]+쌍|크리스마스 탈환 완료)/);
  await expect(page.getByTestId('celebration')).toHaveAttribute('data-mood', 'cheer');
  await expect(page.getByTestId('result-points')).toHaveText(String(result.gamePoints));
  await expect(page.getByRole('link', { name: '작전 마치고 표창장 받기' })).toBeVisible();
});

test('0점이면 위로하고 최고 기록 배지를 붙이지 않는다', async ({ page, request }) => {
  await finishGame(page, request, 'e2e위로', 0);
  await page.goto('/#/result');
  await expect(page.getByTestId('result-cheer')).toHaveText('괜찮아요, 솔로의 밤은 길어요.');
  await expect(page.getByTestId('result-headline')).toHaveText('이번 판은 커플이 무사히 빠져나갔어요');
  await expect(page.getByTestId('result-operation')).toHaveCount(0);
  await expect(page.getByTestId('celebration')).toHaveAttribute('data-mood', 'console');
  await expect(page.getByText('최고 기록', { exact: true })).toHaveCount(0);
});

test('게임판 진행 막대는 한 판 수와 표창장 안내를 보여 준다', async ({ page, request }) => {
  await finishGame(page, request, 'e2e진행', 3);
  await page.goto('/#/board');
  const progress = page.getByTestId('board-progress');
  await expect(progress).toContainText('1/5판');
  await expect(progress).toContainText('표창장을 받을 수 있다냥');
  await expect(page.getByRole('link', { name: '작전 마치고 표창장 받기' })).toBeVisible();
  await expect(progress.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1');

  await page.goto('/#/shop');
  await expect(page.getByTestId('shop-hint')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('장식');
});
