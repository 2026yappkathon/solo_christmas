// 열받는 말: 시작 전에 쓴 말이 커플 머리 위 말풍선으로 나오고, 다음 판에도 남아 있다. 서버로는 보내지 않는다.
import { test, expect } from '@playwright/test';

test('열받는 말: 직접 쓴 말이 커플 말풍선에 나오고 다음에 와도 남아 있다', async ({ page }) => {
  for (const game of ['couple-catch', 'couple-split']) {
    await page.goto(`/#/${game}`);
    await page.getByLabel('오늘 들은 제일 열받는 말은?').fill('또 혼자야?');
    await page.getByRole('button', { name: '시작', exact: true }).click();
    await expect(page.locator('.grudge-bubble').first()).toHaveText('또 혼자야?');
  }
  await page.reload();
  await expect(page.getByLabel('오늘 들은 제일 열받는 말은?')).toHaveValue('또 혼자야?');
});
