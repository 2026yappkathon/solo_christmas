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

test('단어 맞추기: 몇 줄 틀리고 포기한 뒤 결과 보기를 누르면 0점이 저장되고 결과 화면으로 간다', async ({ page, request }) => {
  await enterAs(page, await join(request, 'e2e단어'));
  await page.goto('/#/xmas-word');
  const hint = await page.getByText(/자모 \d+칸/).textContent();
  const cells = Number(hint.match(/자모 (\d+)칸/)[1]);
  const firstKey = page.locator('.xw-key:not(.xw-wide)').first();

  // 횟수 제한이 없으므로 몇 줄 틀린 뒤 스스로 포기한다.
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < cells; i += 1) await firstKey.click();
    await page.getByRole('button', { name: '입력' }).click();
  }
  await expect(page.getByText('시도 3번')).toBeVisible();

  await page.getByRole('button', { name: '포기하기' }).click();
  await expect(page.getByText('0점', { exact: true })).toBeVisible();
  const saved = scoreSaved(page, 'xmas-word');
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON().score).toBe(0);
  await expect(page).toHaveURL(/#\/result$/);
});

// 지역 가운데를 누르므로 모양이 둥글고 큰 곳만 고른다 (섬·오목한 곳은 가운데가 남의 땅일 수 있다). 15곳 = 최대 시도 수.
const SANTA_PICKS = [
  '강원도 홍천군', '강원도 인제군', '경상북도 안동시', '충청북도 충주시', '경기도 양평군',
  '강원도 평창군', '강원도 정선군', '전라북도 남원시', '경상북도 상주시', '경상남도 합천군',
  '경상북도 영천시', '강원도 횡성군', '충청남도 공주시', '경상북도 의성군', '경상북도 봉화군',
];

test('산타 배달지: 끝까지 고르면 점수가 저장되고 칭호가 나온다', async ({ page, request }) => {
  const playerId = await join(request, 'e2e산타');
  await enterAs(page, playerId);
  await page.goto('/#/santa-map');

  const map = page.locator('svg[aria-label="대한민국 시군구 지도"]');
  const showResult = page.getByRole('button', { name: '결과 보기' });
  for (const label of SANTA_PICKS) {
    if (await showResult.isVisible()) break;
    await map.locator(`path[aria-label="${label}"]`).click();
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
