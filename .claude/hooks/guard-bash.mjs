#!/usr/bin/env node
// PreToolUse(Bash): 여러 명이 같이 쓰는 main 을 망가뜨리는 명령을 막는다.
// 막으면 exit 2 + stderr → Claude 가 이유를 보고 다른 길을 찾는다.
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
const command = input.tool_input?.command ?? '';

const RULES = [
  [/--no-verify\b/, 'pre-push·pre-commit 훅을 건너뛰지 않는다. verify 실패는 고친 뒤 push 한다'],
  [/\bgit\s+push\b[^|;&]*\s(--force\b|-f\b|--force-with-lease\b)/, '강제 push 금지. 남의 커밋이 사라진다. 되돌릴 땐 git revert'],
  [/\bgit\s+push\b[^|;&]*\s\+\S/, '강제 push(+refspec) 금지'],
  [/\bgit\s+reset\s+--hard\b/, 'reset --hard 금지. 커밋 안 한 작업이 날아간다. git stash 를 쓴다'],
  [/\bgit\s+clean\s+-\w*f/, 'git clean -f 금지. 추적 안 하는 새 파일(남의 작업 포함)이 지워진다'],
  [/\bgit\s+(checkout|restore)\s+(--\s+)?\.(\s|$)/, '작업 트리 전체 되돌리기 금지. 파일을 하나씩 지정한다'],
  [/\bgit\s+add\s+(-A\b|--all\b|\.(\s|$))/, 'git add -A / git add . 금지. 파일을 이름으로 하나씩 add 한다'],
  [/\bgit\s+add\b[^|;&]*\.env(\s|$)/, '.env 는 커밋하지 않는다'],
  [/\brm\s+-\w*r\w*f?\w*\s+(\/|~|\$HOME|\.)(\s|$)/, '루트·홈·레포 통째 삭제 금지'],
];

for (const [pattern, reason] of RULES) {
  if (pattern.test(command)) {
    console.error(`차단: ${reason}\n명령: ${command}`);
    process.exit(2);
  }
}
