// 핵심 흐름: 입장 → 게임 한 판 → 점수 저장 → 칭호. 디자인이 바뀌어도 깨지지 않게 글자·역할 위주로 찾는다.
import { test, expect } from '@playwright/test';

// playerId → 쓰기 토큰 (T45). 입장 때 받아 두었다가 화면에 넣는다.
const tokens = new Map();

async function join(request, nickname) {
  const res = await request.post('/api/players', { data: { nickname } });
  expect(res.ok()).toBeTruthy();
  const { playerId, token } = await res.json();
  tokens.set(playerId, token);
  return playerId;
}

async function enterAs(page, playerId) {
  await page.addInitScript(([id, token]) => {
    localStorage.setItem('playerId', id);
    localStorage.setItem('playerToken', token);
  }, [playerId, tokens.get(playerId)]);
}

const scoreSaved = (page, gameId) =>
  page.waitForResponse((r) => r.url().endsWith('/api/scores') && r.request().postDataJSON()?.gameId === gameId);

test('서버가 뜨고 게임 5개가 열려 있다', async ({ request }) => {
  expect((await request.get('/api/health')).ok()).toBeTruthy();
  const schedule = await (await request.get('/api/schedule')).json();
  expect(schedule.games).toHaveLength(5);
});

test('커플 갈라놓기: 한 판이 끝나면 점수가 먼저 보이고 결과 보기를 누르면 저장된다', async ({ page, request }) => {
  test.setTimeout(90_000); // 한 판 35초
  await enterAs(page, await join(request, 'e2e갈라'));
  await page.goto('/#/couple-split');
  await page.getByRole('button', { name: '시작', exact: true }).click();
  await page.getByRole('button', { name: '왼쪽 줄' }).click();
  await expect(page.getByText(/^\d+점$/)).toBeVisible({ timeout: 60_000 });
  const score = Number((await page.getByText(/^\d+점$/).textContent()).replace('점', ''));
  const saved = scoreSaved(page, 'couple-split');
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON().score).toBe(score);
  await expect(page).toHaveURL(/#\/result$/);
});

// 지역 가운데를 누르므로 모양이 둥글고 큰 곳만 고른다 (섬·오목한 곳은 가운데가 남의 땅일 수 있다).
// 시도 횟수가 무제한이라 끝까지 누를 수 없다. 몇 곳 누른 뒤 포기한다. 정답과 같은 곳은 빼고 누른다.
const SANTA_PICKS = ['강원도 홍천군', '경상북도 안동시', '전라북도 남원시', '충청남도 공주시'];
const SANTA_TRIES = 3;

test('산타 배달지: 몇 곳 고르다 포기하면 0점이 저장되고 칭호가 나온다', async ({ page, request }) => {
  const playerId = await join(request, 'e2e산타');
  await enterAs(page, playerId);
  await page.goto('/#/santa-map');
  await page.getByRole('button', { name: '시작', exact: true }).click(); // 시작 전 화면 (a197c97)

  const map = page.locator('svg[aria-label="대한민국 시군구 지도"]');
  const answer = await page.locator('.sm-question').getAttribute('data-answer');
  const picks = SANTA_PICKS.filter((label) => label !== answer).slice(0, SANTA_TRIES);
  for (const label of picks) await map.locator(`path[aria-label="${label}"]`).click();
  await expect(page.getByText(`시도 ${SANTA_TRIES}`)).toBeVisible();

  // 시도 기록: 최근 순이면 마지막에 누른 곳이 맨 위
  await page.getByRole('button', { name: '최근 순' }).click();
  await expect(page.locator('.sm-log li .sm-name').first()).toHaveText(picks[picks.length - 1]);
  await page.getByRole('button', { name: '가까운 순' }).click();
  await expect(page.getByRole('button', { name: '가까운 순' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: '포기하기' }).click();
  await expect(page.getByText(`정답은 ${answer}`)).toBeVisible();
  const saved = scoreSaved(page, 'santa-map');
  await page.getByRole('button', { name: '결과 보기' }).click();
  const res = await saved;
  expect(res.status()).toBe(200);
  expect(res.request().postDataJSON().score).toBe(0);
  await expect(page).toHaveURL(/#\/result$/);

  const awards = await (await request.get(`/api/awards/${playerId}`)).json();
  expect(awards.titles.length).toBeGreaterThan(0);
  expect(awards.record.plays).toBe(1);
});

// T43 산타 배달지: 시도 바로 가기 · 손가락은 고르고 "여기로 배달"로 확정
test('산타 배달지: 시도 버튼으로 확대하고, 손가락으로 누르면 고르기만 했다가 확정해야 시도가 는다', async ({ page, request }, info) => {
  const playerId = await join(request, 'e2e산타2');
  await enterAs(page, playerId);
  await page.goto('/#/santa-map');
  await page.getByRole('button', { name: '시작', exact: true }).click(); // 시작 전 화면 (a197c97)
  const map = page.locator('svg[aria-label="대한민국 시군구 지도"]');
  const zoomLayer = map.locator('g').first();
  await expect(zoomLayer).toHaveAttribute('transform', /scale\(1\)/);

  const provinces = page.getByRole('group', { name: '시도로 바로 가기' });
  await provinces.getByRole('button', { name: '강원' }).click();
  await expect(provinces.getByRole('button', { name: '강원' })).toHaveAttribute('aria-pressed', 'true');
  await expect(zoomLayer).not.toHaveAttribute('transform', /scale\(1\)/);
  await provinces.getByRole('button', { name: '전국' }).click();
  await expect(zoomLayer).toHaveAttribute('transform', /scale\(1\)/);

  const answer = await page.locator('.sm-question').getAttribute('data-answer');
  const pick = SANTA_PICKS.find((label) => label !== answer);
  if (info.project.name === 'phone') {
    await map.locator(`path[aria-label="${pick}"]`).tap();
    await expect(page.getByText('시도 0')).toBeVisible();
    await expect(page.locator('.sm-pointed')).toHaveText(pick);
    await page.getByRole('button', { name: '여기로 배달' }).click();
    await expect(page.getByText('시도 1')).toBeVisible();
    await expect(page.getByRole('button', { name: '여기로 배달' })).toHaveCount(0);
  } else {
    // 마우스는 올리면 이름이 보이므로 누르면 바로 시도
    await map.locator(`path[aria-label="${pick}"]`).click();
    await expect(page.getByText('시도 1')).toBeVisible();
  }
});

// 시도 기록은 지도 위에 두고 처음엔 3개만, "모두 보기"로 펼친다 (폰에서 지도가 밀려나지 않게)
test('산타 배달지: 시도 기록은 3개까지만 보이고 모두 보기로 펼치고 접는다', async ({ page, request }) => {
  const playerId = await join(request, 'e2e산타3');
  await enterAs(page, playerId);
  await page.goto('/#/santa-map');
  await page.getByRole('button', { name: '시작', exact: true }).click(); // 시작 전 화면 (a197c97)
  const map = page.locator('svg[aria-label="대한민국 시군구 지도"]');
  const answer = await page.locator('.sm-question').getAttribute('data-answer');
  const picks = [...SANTA_PICKS, '전라남도 순천시'].filter((label) => label !== answer).slice(0, 4);
  for (const label of picks) await map.locator(`path[aria-label="${label}"]`).click();
  await expect(page.getByText('시도 4')).toBeVisible();

  const rows = page.locator('.sm-log li');
  await expect(rows).toHaveCount(3);
  await page.getByRole('button', { name: '전체 4' }).click();
  await expect(rows).toHaveCount(4);
  await page.getByRole('button', { name: '접기' }).click();
  await expect(rows).toHaveCount(3);
});
