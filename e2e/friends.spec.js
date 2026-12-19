// T48 친구: 닉네임#번호로 추가 → 친구 카드 → 친구 트리. 초대 링크로 들어오면 친구가 되고, 랭킹 "친구"에 둘만 보인다.
import { test, expect } from '@playwright/test';

async function join(request, nickname) {
  return (await request.post('/api/players', { data: { nickname } })).json();
}

// 이 브라우저를 그 참가자로 둔다 — playerId 와 쓰기 토큰(T45).
async function playAs(page, { playerId, token }) {
  await page.addInitScript(([id, t]) => { localStorage.setItem('playerId', id); localStorage.setItem('playerToken', t); }, [playerId, token]);
}

async function score(request, { playerId, token }, gameId, value) {
  await request.post('/api/scores', { headers: { 'X-Player-Token': token }, data: { playerId, gameId, score: value } });
}

test('닉네임#번호로 친구를 추가하면 카드가 보이고 누르면 친구 트리로 간다', async ({ page, request }) => {
  const me = await join(request, 'e2e친구A');
  const friend = await join(request, 'e2e친구B');
  await playAs(page, me);

  await page.goto('/#/me');
  await page.getByRole('link', { name: '친구 · 초대 링크' }).click();
  await page.getByLabel('닉네임#번호로 추가').fill(`e2e친구B#${friend.tag}`);
  await page.getByRole('button', { name: '친구 추가' }).click();

  const card = page.getByLabel('친구 목록').getByRole('link');
  await expect(card).toContainText(`e2e친구B#${friend.tag}`);
  await expect(card).toContainText('e2e친구B의 트리');
  await card.click();
  await expect(page).toHaveURL(new RegExp(`#/trees\\?tree=${friend.playerId}$`));
});

test('초대 링크로 들어오면 친구가 되고, 랭킹 친구 탭에 나와 친구만 보인다', async ({ page, request }) => {
  const inviter = await join(request, 'e2e초대자');
  const guest = await join(request, 'e2e손님');
  await score(request, inviter, 'santa-map', 2);
  await score(request, guest, 'santa-map', 1);
  await playAs(page, guest);

  await page.goto(`/#/board?invite=${inviter.playerId}`);
  await expect(page.getByTestId('invite-status')).toContainText('친구가 됐어요');

  await page.goto('/#/rankings');
  await page.getByRole('tab', { name: '커플 번개 배달지 찾기' }).click();
  await page.getByRole('tab', { name: '친구' }).click();
  const rows = page.getByLabel('순위').locator('tbody tr');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText(`e2e초대자#${inviter.tag}`);
  await expect(page.getByTestId('my-rank')).toContainText('2');
  await expect(page.getByTestId('my-rank')).toContainText(`e2e손님#${guest.tag}`);
});
