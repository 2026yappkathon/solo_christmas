// T41 도전장: 링크로 들어오면 게임 위에 목표 점수, 끝나면 넘었는지 알려 주고, 내 점수로 새 도전장을 보낸다.
import { test, expect } from '@playwright/test';

async function enterAs(page, request, nickname) {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname } })).json();
  await page.addInitScript(([id, name, t]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('nickname', name);
    localStorage.setItem('playerToken', t); // 쓰기 토큰 (T45)
    // 공유 시트 대신 보낸 내용을 받아 둔다.
    navigator.share = async (data) => { window.__shared = data; };
  }, [playerId, nickname, token]);
}

const challengeHash = (gameId, nickname, score) =>
  `/#/${gameId}?${new URLSearchParams({ vs: nickname, score: String(score) })}`;

test('도전장: 산타 배달지를 한 번에 맞히면 도전 성공, 내 점수로 도전장을 보내면 받은 쪽에 목표가 뜬다', async ({ page, request }) => {
  await enterAs(page, request, 'e2e도전');
  await page.goto(challengeHash('santa-map', '루돌프', 1));
  await expect(page.getByText('루돌프 님의 도전장')).toBeVisible();
  await page.getByRole('button', { name: '시작', exact: true }).click(); // 시작 전 화면 (a197c97)

  const answer = await page.locator('.sm-question').getAttribute('data-answer');
  // 정답은 무작위라 섬·오목한 지역이면 가운데를 눌러도 남의 땅이 잡힌다. 그 지역 path 에 click 을 직접 보낸다.
  await page.locator(`svg[aria-label="대한민국 시군구 지도"] path[aria-label="${answer}"]`).first().dispatchEvent('click');
  await expect(page.getByText(/도전 성공\. 루돌프 님보다 \d+점 높아요\./)).toBeVisible();

  await page.getByRole('button', { name: '도전장 보내기' }).click();
  const shared = await page.evaluate(() => window.__shared);
  expect(shared.url).toMatch(/#\/santa-map\?vs=.+&score=\d+$/);
  const myScore = Number(new URL(shared.url.replace('#/', '')).searchParams.get('score'));
  expect(myScore).toBeGreaterThan(1);

  // 받은 사람은 새 탭에서 링크를 연다.
  const friend = await page.context().newPage();
  await friend.goto(`/${new URL(shared.url).hash}`);
  await expect(friend.getByText('e2e도전 님의 도전장')).toBeVisible();
  await expect(friend.getByText(`${myScore}점`, { exact: true })).toBeVisible();
});

test('도전장: 포기하면 모자란 점수를 알려 주고 0점은 도전장을 보내지 않는다', async ({ page, request }) => {
  await enterAs(page, request, 'e2e도전2');
  await page.goto(challengeHash('santa-map', '눈사람', 100));
  await page.getByRole('button', { name: '시작', exact: true }).click(); // 시작 전 화면 (a197c97)
  await page.getByRole('button', { name: '포기하기' }).click();
  await expect(page.getByText('눈사람 님까지 100점 모자라요.')).toBeVisible();
  await expect(page.getByRole('button', { name: '도전장 보내기' })).toHaveCount(0);

  // 결과 화면: 데모 참가자가 위에 있으니 한 칸 위까지 몇 점인지 보인다.
  await page.getByRole('button', { name: '결과 보기' }).click();
  await expect(page.getByTestId('result-next')).toHaveText(/^\d+점 더 받으면 .+ 님을 넘어 \d+위예요\.$/);
});
