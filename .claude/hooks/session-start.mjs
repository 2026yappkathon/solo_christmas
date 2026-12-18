#!/usr/bin/env node
// SessionStart: 세션을 열면 지금 레포 상태를 컨텍스트에 넣는다.
// 최신 handoff 블록 · 진행 중 태스크 · 원격과의 차이. 실패해도 세션은 막지 않는다.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const HANDOFF = 'docs/handoff.md';
const TASKS = 'docs/tasks.md';
const lines = [];

function git(...args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (err) {
    return `(git ${args.join(' ')} 실패: ${err.message.split('\n')[0]})`;
  }
}

lines.push(`## 레포 상태 (SessionStart 훅)`);
lines.push(`git: ${git('status', '-sb').split('\n')[0]}`);

if (existsSync(HANDOFF)) {
  const blocks = readFileSync(HANDOFF, 'utf8').split(/^## /m).slice(1);
  const latest = blocks.find((b) => !b.startsWith('YYYY'));
  lines.push(latest ? `\n최신 handoff:\n## ${latest.trim()}` : '\n최신 handoff: 아직 없음');
}

if (existsSync(TASKS)) {
  const active = readFileSync(TASKS, 'utf8')
    .split('\n')
    .filter((l) => /^\|\s*T\d+/.test(l) && /\|\s*(진행|막힘)\s*\|/.test(l));
  lines.push(`\n진행·막힘 태스크 ${active.length}개`);
  lines.push(...active);
}

lines.push('\n작업 전 `git pull --rebase`. 태스크는 `/claim <id>` 로 잡는다.');
console.log(lines.join('\n'));
