// 하단 탭: 3칸(게임판·랭킹·내 정보, 트리·구경은 숨김)으로 오가고, 게임 화면에서는 게임판 탭이 켜져 있다.
import { test, expect } from '@playwright/test';

test('하단 탭: 탭을 누르면 그 화면으로 가고, 게임·결과 화면은 게임판 탭에 속한다', async ({ page, request }) => {
  // 입장 전(프롤로그·입국 심사)에는 탭을 숨기므로 입장한 사람으로 연다.
  const { playerId, token } = await (await request.post('/api/players', { data: { nickname: 'e2e탭' } })).json();
  await page.addInitScript(([id, t]) => { localStorage.setItem('playerId', id); localStorage.setItem('playerToken', t); }, [playerId, token]);
  await page.goto('/#/board');
  const tabs = page.getByRole('navigation', { name: '화면 이동' });
  await expect(tabs.getByRole('link')).toHaveText([/게임판/, /랭킹/, /내 정보/]);

  await tabs.getByRole('link', { name: /내 정보/ }).click();
  await expect(page).toHaveURL(/#\/me$/);

  await tabs.getByRole('link', { name: /랭킹/ }).click();
  await expect(page).toHaveURL(/#\/rankings$/);
  await expect(tabs.getByRole('link', { name: /랭킹/ })).toHaveAttribute('aria-current', 'page');

  await page.goto('/#/result');
  await expect(tabs.getByRole('link', { name: /게임판/ })).toHaveAttribute('aria-current', 'page');
});
