// T54 단계 돌파 연출: 주소에 breakthrough=1 을 붙이면 연출이 한 번 뜨고, 닫기·아무 데나 누르기로 닫힌다.
import { test, expect } from '@playwright/test';

test('단계 돌파: 시험 주소로 연출이 뜨고 닫기 버튼으로 닫힌다', async ({ page }) => {
  await page.goto('/#/board?breakthrough=1');
  const overlay = page.getByTestId('breakthrough');
  await expect(overlay).toBeVisible();
  await expect(overlay.getByRole('heading')).toHaveText(/단계 돌파!|크리스마스 탈환 완료!/);
  await expect(overlay).toContainText('솔로 요원 모두가 커플');
  await expect(overlay).toContainText('지옥으로 보냈다냥');
  await overlay.getByRole('button', { name: '닫기' }).click();
  await expect(overlay).toBeHidden();
});

test('단계 돌파: 아무 데나 누르면 닫히고, 같은 화면에서 다시 뜨지 않는다', async ({ page }) => {
  await page.goto('/#/board?breakthrough=1');
  const overlay = page.getByTestId('breakthrough');
  await expect(overlay).toBeVisible();
  await page.mouse.click(10, 10);
  await expect(overlay).toBeHidden();
  await page.evaluate(() => { window.location.hash = '#/rankings?breakthrough=1'; });
  await page.waitForTimeout(500);
  await expect(overlay).toBeHidden();
});

test('단계 돌파: 시험 주소가 없으면 첫 화면에서 뜨지 않는다', async ({ page }) => {
  const loaded = page.waitForResponse((res) => res.url().endsWith('/api/operation'));
  await page.goto('/#/board');
  await loaded;
  await page.waitForTimeout(500);
  await expect(page.getByTestId('breakthrough')).toHaveCount(0);
});
