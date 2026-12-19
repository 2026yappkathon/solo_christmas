#!/usr/bin/env node
// 정시 진행 요약. 방치 판정은 git 기록으로 계산하고(LLM 은 판정하지 않는다), LLM 은 그 사실로 문장만 쓴다.
//
//   npm run status            한 번 출력 (사실 기반 요약)
//   npm run status -- --llm   claude -p 로 요약 문장 생성
//   npm run status -- --post  STATUS_WEBHOOK_URL(Slack·Discord) 이 있으면 웹훅, 없으면 STATUS_ISSUE 이슈에 댓글
//   npm run status:loop       HACKATHON_START~END 사이 STATUS_EVERY_MIN 마다 --llm --post 반복, 정각엔 --deploy 로 Render 배포
//
// 활동 기준은 origin/main 에 push 된 커밋이다. push 안 한 작업은 안 보인다 — "30분 안에 push" 규칙과 짝이다.
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const TASKS_FILE = 'docs/tasks.md';
const HANDOFF_FILE = 'docs/handoff.md';
const MINUTE_MS = 60_000;

const config = {
  start: process.env.HACKATHON_START ?? '10:00',
  end: process.env.HACKATHON_END ?? '17:00',
  everyMin: Number(process.env.STATUS_EVERY_MIN ?? 30),
  staleMin: Number(process.env.STALE_MIN ?? 45),
  webhook: process.env.STATUS_WEBHOOK_URL ?? '',
  issue: process.env.STATUS_ISSUE ?? '',
  deployHook: process.env.RENDER_DEPLOY_HOOK ?? '',
  llmModel: process.env.STATUS_LLM_MODEL ?? 'haiku',
};

// ---------- 순수 함수 (test/status.test.js 가 검사) ----------

export function parseTasks(markdown) {
  return markdown
    .split('\n')
    .filter((line) => /^\|\s*T\d+\s*\|/.test(line))
    .map((line) => {
      const [id, area, title, done, owner, state, note] = line.split('|').slice(1, -1).map((c) => c.trim());
      return { id, area, title, done, owner, state, note };
    });
}

// commits: [{ author, time(ms), subject }]
export function lastActivity(task, commits) {
  const idPattern = new RegExp(`\\b${task.id}\\b`);
  const times = commits
    .filter((c) => idPattern.test(c.subject) || (task.owner && c.author === task.owner))
    .map((c) => c.time);
  return times.length ? Math.max(...times) : null;
}

export function findStale(tasks, commits, now, staleMin) {
  return tasks
    .filter((t) => t.state === '진행')
    .map((t) => ({ ...t, last: lastActivity(t, commits) }))
    .map((t) => ({ ...t, idleMin: t.last === null ? null : Math.floor((now - t.last) / MINUTE_MS) }))
    .filter((t) => t.idleMin === null || t.idleMin >= staleMin);
}

export function minutesUntil(hhmm, now) {
  const [h, m] = hhmm.split(':').map(Number);
  const target = new Date(now);
  target.setHours(h, m, 0, 0);
  return Math.round((target - now) / MINUTE_MS);
}

// ---------- 사실 수집 ----------

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function mainRef() {
  try {
    git('fetch', '-q', 'origin', 'main');
    return 'origin/main';
  } catch (err) {
    console.error(`[status] origin fetch 실패, 로컬 HEAD 기준으로 본다: ${err.message.split('\n')[0]}`);
    return 'HEAD';
  }
}

function readCommits(ref) {
  const out = git('log', ref, '--since=12 hours ago', '--format=%an%x1f%ct%x1f%s');
  if (!out) return [];
  return out.split('\n').map((line) => {
    const [author, ct, subject] = line.split('\x1f');
    return { author, time: Number(ct) * 1000, subject };
  });
}

function readAtRef(ref, file) {
  try {
    return git('show', `${ref}:${file}`);
  } catch {
    return existsSync(file) ? readFileSync(file, 'utf8') : '';
  }
}

function recentHandoffs(markdown, now, withinMin) {
  return markdown
    .split(/^## /m)
    .slice(1)
    .filter((block) => {
      const m = block.match(/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2})/);
      return m && now - new Date(m[1].replace(' ', 'T')) <= withinMin * MINUTE_MS;
    })
    .map((block) => block.split('\n')[0].trim());
}

export function collectFacts(now = new Date()) {
  const ref = mainRef();
  const commits = readCommits(ref);
  const tasks = parseTasks(readAtRef(ref, TASKS_FILE));
  const windowStart = now - config.everyMin * MINUTE_MS;

  const commitsByAuthor = {};
  for (const c of commits.filter((c) => c.time >= windowStart)) {
    commitsByAuthor[c.author] = (commitsByAuthor[c.author] ?? 0) + 1;
  }

  const count = (state) => tasks.filter((t) => t.state === state).length;
  return {
    now: now.toTimeString().slice(0, 5),
    minutesToEnd: minutesUntil(config.end, now),
    windowMin: config.everyMin,
    staleMin: config.staleMin,
    counts: { 대기: count('대기'), 진행: count('진행'), 막힘: count('막힘'), 완료: count('완료') },
    commitsByAuthor,
    stale: findStale(tasks, commits, now, config.staleMin).map(({ id, title, owner, idleMin }) => ({ id, title, owner, idleMin })),
    blocked: tasks.filter((t) => t.state === '막힘').map(({ id, title, owner, note }) => ({ id, title, owner, note })),
    handoffs: recentHandoffs(readAtRef(ref, HANDOFF_FILE), now, config.everyMin),
  };
}

// ---------- 요약 ----------

export function plainSummary(f) {
  const left = f.minutesToEnd > 0 ? `마감까지 ${Math.floor(f.minutesToEnd / 60)}시간 ${f.minutesToEnd % 60}분` : '마감 지남';
  const head = `[${f.now}] ${left} · 완료 ${f.counts.완료} · 진행 ${f.counts.진행} · 막힘 ${f.counts.막힘} · 대기 ${f.counts.대기}`;
  const lines = [head];
  for (const t of f.stale) {
    lines.push(`⚠️ 방치 ${t.id} ${t.title} (${t.owner || '담당 없음'}) — ${t.idleMin === null ? 'push 기록 없음' : `${t.idleMin}분째 push 없음`}`);
  }
  for (const t of f.blocked) lines.push(`🛑 막힘 ${t.id} ${t.title} (${t.owner || '담당 없음'}) — ${t.note || '이유 없음'}`);
  for (const h of f.handoffs) lines.push(`📝 ${h}`);
  if (lines.length === 1) lines[0] += ' · 특이사항 없음';
  return lines.join('\n');
}

function llmSummary(facts, plain) {
  const prompt = [
    '해커톤 팀 채팅에 올릴 진행 요약을 한국어로 쓴다.',
    '아래 JSON 사실만 쓴다. 없는 사실을 만들지 않는다. 방치·막힘 판정은 JSON 그대로 따른다.',
    '특이사항(stale·blocked·handoffs)이 없으면 첫 줄 한 줄만 쓴다. 있으면 최대 5줄, 사람 이름과 태스크 id 를 넣고 누가 무엇을 확인하면 되는지 적는다.',
    '첫 줄은 이 형식을 그대로 쓴다:',
    plain.split('\n')[0],
    '',
    JSON.stringify(facts, null, 2),
  ].join('\n');

  const result = spawnSync('claude', ['-p', '--model', config.llmModel], { input: prompt, encoding: 'utf8', timeout: 90_000 });
  if (result.status !== 0 || !result.stdout.trim()) {
    const reason = result.error?.message ?? result.stderr?.trim() ?? `exit ${result.status}`;
    console.error(`[status] LLM 요약 실패, 사실 요약으로 보낸다: ${reason}`);
    return `${plain}\n(LLM 요약 실패 — 사실 요약)`;
  }
  return result.stdout.trim();
}

async function post(text) {
  if (config.webhook) return postWebhook(text);
  if (config.issue) return postIssueComment(text);
  throw new Error('.env 에 STATUS_WEBHOOK_URL(Slack·Discord) 이나 STATUS_ISSUE(GitHub 이슈 번호) 중 하나가 있어야 한다');
}

function postIssueComment(text) {
  const result = spawnSync('gh', ['issue', 'comment', config.issue, '--body-file', '-'], { input: text, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`이슈 댓글 실패: ${result.error?.message ?? result.stderr.trim()}`);
}

async function postWebhook(text) {
  // Slack 은 text, Discord 는 content 를 읽는다. 둘 다 넣어 어느 쪽이든 받게 한다.
  const res = await fetch(config.webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, content: text }),
  });
  if (!res.ok) throw new Error(`웹훅 전송 실패 ${res.status}: ${await res.text()}`);
}

// 정각 회차에만 배포한다. 빌드 시간을 아끼고, 배포 주소가 한 시간 단위로만 바뀌게 한다.
async function deployIfOnTheHour(now) {
  if (!config.deployHook || now.getMinutes() >= 5) return null;
  const res = await fetch(config.deployHook, { method: 'POST' });
  if (!res.ok) throw new Error(`배포 훅 실패 ${res.status}: ${await res.text()}`);
  return `🚀 정각 배포 시작 — 5분 뒤 반영`;
}

async function runOnce({ useLlm, doPost, deploy }) {
  const facts = collectFacts();
  const plain = plainSummary(facts);
  const deployed = deploy ? await deployIfOnTheHour(new Date()) : null;
  const summary = useLlm ? llmSummary(facts, plain) : plain;
  const text = deployed ? `${summary}\n${deployed}` : summary;
  console.log(text);
  if (doPost) await post(text);
}

function nextSlot(now) {
  const [sh, sm] = config.start.split(':').map(Number);
  const start = new Date(now);
  start.setHours(sh, sm, 0, 0);
  const elapsed = Math.max(0, Math.ceil((now - start) / (config.everyMin * MINUTE_MS)));
  return new Date(start.getTime() + elapsed * config.everyMin * MINUTE_MS);
}

async function loop(options) {
  const slot = nextSlot(new Date());
  if (minutesUntil(config.end, slot) < 0) {
    console.log(`[status] ${config.end} 지남 — 반복 종료`);
    return;
  }
  console.log(`[status] 다음 요약 ${slot.toTimeString().slice(0, 5)}`);
  setTimeout(async () => {
    try {
      await runOnce(options);
    } catch (err) {
      console.error(`[status] 이번 회차 실패: ${err.message}`);
    }
    setTimeout(() => loop(options), 1000);
  }, Math.max(0, slot - Date.now()));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const options = { useLlm: args.includes('--llm'), doPost: args.includes('--post'), deploy: args.includes('--deploy') };
  if (args.includes('--loop')) await loop(options);
  else await runOnce(options);
}
