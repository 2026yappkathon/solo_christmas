// 하단 탭: 4칸(게임판·트리·구경·랭킹)으로 오가고, 게임 화면에서는 게임판 탭이 켜져 있다.
import { test, expect } from '@playwright/test';

test('하단 탭: 탭을 누르면 그 화면으로 가고, 게임·결과 화면은 게임판 탭에 속한다', async ({ page }) => {
  await page.goto('/#/board');
  const tabs = page.getByRole('navigation', { name: '화면 이동' });
  await expect(tabs.getByRole('link')).toHaveText([/게임판/, /트리/, /구경/, /랭킹/]);

  await tabs.getByRole('link', { name: /랭킹/ }).click();
  await expect(page).toHaveURL(/#\/rankings$/);
  await expect(tabs.getByRole('link', { name: /랭킹/ })).toHaveAttribute('aria-current', 'page');

  await page.goto('/#/xmas-word');
  await expect(tabs.getByRole('link', { name: /게임판/ })).toHaveAttribute('aria-current', 'page');
});
