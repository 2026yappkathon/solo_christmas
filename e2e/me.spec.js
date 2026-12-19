// 내 정보: 비밀번호를 정하고 다른 기기(빈 브라우저)에서 닉네임#번호 + 비밀번호로 이어 한다.
import { test, expect } from '@playwright/test';

test('내 정보: 비밀번호를 정하면 다른 기기에서 닉네임#번호로 이어 한다', async ({ page, browser, request }) => {
  const { playerId, nickname, tag, token } = await (await request.post('/api/players', { data: { nickname: 'e2e이어' } })).json();
  await page.addInitScript((t) => localStorage.setItem('playerToken', t), token); // 쓰기 토큰 (T45)
  await page.addInitScript((id) => localStorage.setItem('playerId', id), playerId);

  await page.goto('/#/me');
  await expect(page.getByTestId('my-name')).toContainText(`${nickname}#${tag}`);
  await page.getByLabel(/이어 하기 비밀번호 정하기/).fill('2412');
  await page.getByRole('button', { name: '비밀번호 저장' }).click();
  await expect(page.getByRole('status')).toHaveText('이어 하기 비밀번호를 정했어요');

  const other = await browser.newContext();
  const phone = await other.newPage();
  await phone.goto('/#/me');
  await phone.getByLabel('닉네임#번호').fill(`${nickname}#${tag}`);
  await phone.getByLabel('이어 하기 비밀번호').fill('0000');
  await phone.getByRole('button', { name: '이어 하기' }).click();
  await expect(phone.locator('.error')).toContainText('맞지 않아요');

  await phone.getByLabel('이어 하기 비밀번호').fill('2412');
  await phone.getByRole('button', { name: '이어 하기' }).click();
  await expect(phone).toHaveURL(/#\/board/);
  expect(await phone.evaluate(() => localStorage.getItem('playerId'))).toBe(playerId);
  await other.close();
});
