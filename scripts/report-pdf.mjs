#!/usr/bin/env node
// report/ai-report.html → report/ai-report.pdf. 제출 조건(1페이지 이내)을 넘으면 실패한다.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const SOURCE = path.resolve('report/ai-report.html');
const OUTPUT = path.resolve('report/ai-report.pdf');
const MAX_PAGES = 1;
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const chrome = CHROME_CANDIDATES.find((p) => existsSync(p));
if (!chrome) throw new Error('Chrome 을 찾지 못했다. CHROME_PATH 로 경로를 준다');

execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${OUTPUT}`,
  `file://${SOURCE}`,
], { stdio: ['ignore', 'ignore', 'pipe'] });

const pages = (readFileSync(OUTPUT, 'latin1').match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
console.log(`${path.relative(process.cwd(), OUTPUT)} — ${pages}쪽`);
if (pages > MAX_PAGES) {
  console.error(`제출 조건은 ${MAX_PAGES}쪽 이내다. 문장을 줄여 다시 만든다.`);
  process.exit(1);
}
