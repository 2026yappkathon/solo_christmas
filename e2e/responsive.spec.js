// 반응형: 폰 폭에서 화면 본문(main)이 가로로 넘치지 않는다. 상단 nav 는 개발용 목록이라 따로 본다.
import { test, expect } from '@playwright/test';

const SCREENS = ['board', 'couple-catch', 'solo-find', 'xmas-word', 'santa-map', 'tree', 'shop', 'trees', 'rankings', 'finale', 'result'];

test('반응형: 모든 화면 본문이 화면 폭 안에 들어온다', async ({ page, request }) => {
  const { playerId } = await (await request.post('/api/players', { data: { nickname: 'e2e폭' } })).json();
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);
  const overflow = [];
  for (const name of SCREENS) {
    await page.goto(`/#/${name}`);
    await page.waitForTimeout(300);
    const { main, view } = await page.evaluate(() => ({ main: document.querySelector('main').scrollWidth, view: window.innerWidth }));
    if (main > view) overflow.push(`${name}: ${main}px > ${view}px`);
  }
  expect(overflow).toEqual([]);
});
