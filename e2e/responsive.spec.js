// 반응형: 폰 폭에서 페이지 전체가 가로로 넘치지 않는다. 폰(isMobile)에서는 넘치는 내용이 화면 폭 자체를 늘려 모든 것이 작아지고 바텀시트 버튼이 가려졌다.
import { test, expect } from '@playwright/test';

const SCREENS = ['board', 'couple-catch', 'solo-find', 'couple-split', 'santa-map', 'tree', 'shop', 'trees', 'rankings', 'finale', 'result'];

test('반응형: 모든 화면 본문이 화면 폭 안에 들어온다', async ({ page, request }) => {
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e폭' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);
  const overflow = [];
  for (const name of SCREENS) {
    await page.goto(`/#/${name}`);
    await page.waitForTimeout(300);
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const view = page.viewportSize().width;
    if (pageWidth > view) overflow.push(`${name}: ${pageWidth}px > ${view}px`);
  }
  expect(overflow).toEqual([]);
});
