// 입장 흐름 통일: 닉네임은 게임판의 첫 입장 화면에서만 받는다. 다른 화면은 입장 화면으로 보내고, 입장하면 돌아온다.
import { test, expect } from '@playwright/test';

async function passSoloCheck(page) {
  await page.getByRole('checkbox', { name: '저는 커플이 아닙니다' }).click();
  for (let i = 0; i < 3; i++) {
    await page.locator('.check-tile').first().click();
    await page.getByRole('button', { name: '확인' }).click();
  }
}

test('입장 안 하고 트리 화면 → 입장 화면 → 입장하면 트리로 돌아온다', async ({ page }) => {
  await page.goto('/#/tree');
  await expect(page.getByPlaceholder('닉네임')).toHaveCount(0); // 그 자리에서 닉네임을 받지 않는다
  await page.getByRole('button', { name: '입장하러 가기' }).click();
  await expect(page).toHaveURL(/#\/board\?next=tree$/);

  await passSoloCheck(page);
  await page.getByLabel('닉네임').fill('e2e돌아오기');
  await page.getByRole('button', { name: '입장하기' }).click();

  await expect(page).toHaveURL(/#\/tree$/);
  await expect(page.getByTestId('tree-name')).toHaveText('e2e돌아오기의 트리');
});

test('next 값이 화면 이름 모양이 아니면 무시하고 게임판에 남는다', async ({ page }) => {
  await page.goto('/#/board?next=https://example.com');
  await passSoloCheck(page);
  await page.getByLabel('닉네임').fill('e2e남기');
  await page.getByRole('button', { name: '입장하기' }).click();
  await expect(page.getByRole('heading', { name: '커플 지옥행 미션 5개' })).toBeVisible();
  await expect(page).toHaveURL(/#\/board\?next=/);
});
