// 게임 다음 흐름: 상점에서 사기 → 트리에 달기·옮기기·떼기 → 새로고침해도 남는다 → 완성 화면에 칭호와 기록증.
import { test, expect } from '@playwright/test';

// playerId → 쓰기 토큰 (T45)
const tokens = new Map();

async function playerWithPoints(request, nickname) {
  const join = await request.post('/api/players', { data: { nickname } });
  const { playerId, token } = await join.json();
  tokens.set(playerId, token);
  const score = await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId: 'couple-split', score: 6 } });
  expect(score.ok()).toBeTruthy();
  return playerId;
}

const treeChanged = (page, method) =>
  page.waitForResponse((r) => r.url().includes('/ornaments') && r.request().method() === method);

test('상점 → 트리 달기·떼기 → 새로고침해도 남는다 → 완성 화면 기록증', async ({ page, request }) => {
  const playerId = await playerWithPoints(request, 'e2e트리');
  await page.addInitScript(([id, t]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('playerToken', t);
  }, [playerId, tokens.get(playerId)]);

  await page.goto('/#/shop');
  const available = page.getByTestId('available');
  const before = Number(await available.textContent());
  await page.getByRole('button', { name: '오너먼트 사기' }).click();
  await page.getByRole('button', { name: '오너먼트 사기' }).click();
  await expect(available).toHaveText(String(before - 40));
  await expect(page.getByText('보관함 2')).toBeVisible();

  await page.getByRole('tab', { name: '꾸미기' }).click(); // 상점·꾸미기는 트리 화면 안 전환
  await page.getByRole('button', { name: '오너먼트 ×2' }).click();
  const tree = page.getByLabel('내 트리');
  let placed = treeChanged(page, 'POST');
  await tree.click({ position: { x: 150, y: 250 } });
  expect((await placed).status()).toBe(200);
  placed = treeChanged(page, 'POST');
  await tree.click({ position: { x: 100, y: 300 } });
  expect((await placed).status()).toBe(200);
  await expect(page.getByText('단 장식 2개')).toBeVisible();

  // 끌어서 옮기기 (T16): 놓은 자리가 서버에 남는다
  const first = page.getByTestId('ornament').first();
  const box = await first.boundingBox();
  const moved = treeChanged(page, 'PATCH');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 30, { steps: 5 });
  await page.mouse.up();
  expect((await moved).status()).toBe(200);
  const afterMove = await (await request.get(`/api/tree/${playerId}`)).json();
  expect(afterMove.ornaments[0].x).not.toBe(0.5);

  // 누르면 골라지고, 떼기 버튼으로 뗀다
  await first.click();
  const removed = treeChanged(page, 'DELETE');
  await page.getByRole('button', { name: '떼기' }).click();
  expect((await removed).status()).toBe(200);
  await expect(page.getByText('단 장식 1개')).toBeVisible();
  await expect(page.getByRole('button', { name: '오너먼트 ×1' })).toBeVisible();
  await expect(available).toHaveText(String(before - 40));

  await page.reload();
  await expect(page.getByText('단 장식 1개')).toBeVisible();

  await page.getByRole('link', { name: '다 꾸몄어요' }).click();
  await page.getByRole('button', { name: '건너뛰기' }).click(); // 처음 오면 결산 카드(T37)가 먼저 뜬다
  const certificate = page.getByLabel('기록증');
  await expect(certificate).toBeVisible();
  await expect(certificate.getByText('1개')).toBeVisible();
  await expect(page.getByLabel('받은 칭호').locator('li').first()).toBeVisible();
  // 엔딩 표창장: 등급(금·은·동)이 붙고 본문이 있다. 본문은 Claude 가 없으면 기본 문구.
  const commendation = page.getByTestId('commendation');
  await expect(commendation).toHaveAttribute('data-tier', /^(gold|silver|bronze)$/);
  await expect(commendation.getByTestId('citation')).toContainText('위 요원은');
});
