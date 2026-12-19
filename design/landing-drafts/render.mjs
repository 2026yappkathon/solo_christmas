// 실행: node design/landing-drafts/render.mjs → 같은 폴더에 draft-*.png 5장
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const font = readFileSync(fileURLToPath(new URL('../../client/public/fonts/Galmuri11-Bold.woff2', import.meta.url))).toString('base64');

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' });
const page = await browser.newPage();
await page.setContent('<!doctype html><html><body></body></html>');
await page.evaluate(async (b64) => {
  const buf = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const f = new FontFace('Galmuri11', buf, { weight: '700' });
  await f.load(); document.fonts.add(f);
}, font);
await page.addScriptTag({ path: `${here}draw.js` });
const out = await page.evaluate(() => window.renderAll());
for (const o of out) {
  writeFileSync(`${here}${o.name}.png`, Buffer.from(o.url.split(',')[1], 'base64'));
  console.log(o.name, '—', o.title);
}
await browser.close();
