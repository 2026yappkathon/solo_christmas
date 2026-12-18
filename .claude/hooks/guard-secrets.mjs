#!/usr/bin/env node
// PreToolUse(Write|Edit|MultiEdit): API 키가 .env 밖 파일에 써지는 것을 막는다.
// 키는 .env 에만 두고, .env.example 에는 이름만 적는다.
import { readFileSync } from 'node:fs';
import path from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8'));
const tool = input.tool_input ?? {};
const file = tool.file_path ?? '';

if (path.basename(file) === '.env' || /\.env\.local$/.test(file)) process.exit(0);

const text = [tool.content, tool.new_string, ...(tool.edits ?? []).map((e) => e.new_string)]
  .filter(Boolean)
  .join('\n');

const SECRET_PATTERNS = [
  ['Anthropic 키', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI 키', /sk-(proj-)?[A-Za-z0-9]{32,}/],
  ['AWS 액세스 키', /AKIA[0-9A-Z]{16}/],
  ['GitHub 토큰', /gh[pousr]_[A-Za-z0-9]{36,}/],
  ['Google API 키', /AIza[0-9A-Za-z_-]{35}/],
  ['Slack 토큰', /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ['개인 키', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

for (const [label, pattern] of SECRET_PATTERNS) {
  if (pattern.test(text)) {
    console.error(`차단: ${label}로 보이는 값을 ${file} 에 쓰려 했다. 키는 .env 에 두고 process.env 로 읽는다.`);
    process.exit(2);
  }
}
