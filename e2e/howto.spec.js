// 게임 설명: 처음 들어오면 설명이 먼저 뜨고, 시작하기를 눌러야 게임이 나온다. 오른쪽 위 ? 로 다시 본다.
import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test('게임 설명: 첫 방문에 뜨고, 시작하기 뒤엔 안 뜨고, ? 로 다시 열린다', async ({ page }) => {
  await page.goto('/#/xmas-word');
  const dialog = page.getByRole('dialog', { name: '크리스마스 단어 맞추기 하는 법' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: '입력' })).toHaveCount(0);

  await page.getByRole('button', { name: '시작하기' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: '입력' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: '입력' })).toBeVisible();
  await expect(dialog).toHaveCount(0);

  await page.getByRole('button', { name: '게임 방법' }).click();
  await expect(dialog).toBeVisible();
  await page.getByRole('button', { name: '닫기', exact: true }).click();
  await expect(dialog).toHaveCount(0);
});
