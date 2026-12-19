// 위험 스캔 화면 수정: 입장 전 점수 살리기 · 게임판 일시 오류에 계정 안 지움 · 내 정보 나가기 · 디자이너 버튼 숨김.
import { test, expect } from '@playwright/test';

// playerId → 쓰기 토큰 (T45)
const tokens = new Map();

async function join(request, nickname) {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname } })).json();
  tokens.set(playerId, token);
  return playerId;
}

test('입장 전에 끝낸 판: 게임판으로 가서 점수를 알려 주고, 입장하면 그 점수가 기록된다', async ({ page, request }) => {
  await page.goto('/#/xmas-word');
  await page.getByRole('button', { name: '포기하기' }).click();
  await page.getByRole('button', { name: '결과 보기' }).click();
  await expect(page).toHaveURL(/#\/board$/);
  await expect(page.getByTestId('pending-score')).toContainText('0점');

  // 입장(캡차는 다른 e2e 가 본다) — 같은 탭에서 playerId 를 넣고 다시 열면 게임판이 맡겨 둔 점수를 보낸다.
  const playerId = await join(request, 'e2e대기점수');
  await page.evaluate(([id, t]) => { localStorage.setItem('playerId', id); localStorage.setItem('playerToken', t); }, [playerId, tokens.get(playerId)]);
  const saved = page.waitForResponse((r) => r.url().endsWith('/api/scores'));
  await page.reload();
  expect((await saved).request().postDataJSON()).toMatchObject({ playerId, gameId: 'xmas-word', score: 0 });
  await expect(page).toHaveURL(/#\/result$/);
});

test('게임판: 서버가 502 면 입장 정보를 지우지 않고 다시 시도할 수 있다', async ({ page, request }) => {
  const playerId = await join(request, 'e2e다시시도');
  await page.addInitScript(([id, t]) => { localStorage.setItem('playerId', id); localStorage.setItem('playerToken', t); }, [playerId, tokens.get(playerId)]);
  let failOnce = true;
  await page.route(`**/api/players/${playerId}`, (route) => {
    if (failOnce) {
      failOnce = false;
      return route.fulfill({ status: 502, body: '<html>Bad Gateway</html>' });
    }
    return route.continue();
  });

  await page.goto('/#/board');
  await expect(page.getByRole('button', { name: '다시 시도' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('playerId'))).toBe(playerId);
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(page.getByText('e2e다시시도')).toBeVisible();
});

test('내 정보: 이 기기에서 나가기는 한 번 더 묻고, 나가면 이어 하기 화면이 된다', async ({ page, request }) => {
  const playerId = await join(request, 'e2e나가기');
  await page.addInitScript(([id, t]) => { localStorage.setItem('playerId', id); localStorage.setItem('playerToken', t); }, [playerId, tokens.get(playerId)]);
  await page.goto('/#/me');
  await page.getByRole('button', { name: '이 기기에서 나가기' }).click();
  await expect(page.getByRole('group', { name: '이 기기에서 나가기 확인' })).toContainText('비밀번호를 정하지 않아서');
  await page.getByRole('button', { name: '나가기', exact: true }).click();
  await expect(page.getByRole('heading', { name: '다른 기기에서 이어 하기' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('playerId'))).toBeNull();
});

test('솔로 찾기: 좌표 찍기(디자이너용) 버튼은 ?edit 주소에서만 보인다', async ({ page }) => {
  await page.goto('/#/solo-find');
  await expect(page.locator('.sf')).toBeVisible();
  await expect(page.getByRole('button', { name: /좌표 찍기/ })).toHaveCount(0);
  await page.goto('/#/solo-find?edit');
  await page.reload();
  await expect(page.getByRole('button', { name: /좌표 찍기/ })).toBeVisible();
});
