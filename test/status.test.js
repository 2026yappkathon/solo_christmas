// 방치 판정은 LLM 이 아니라 이 로직이 한다. 판정이 틀리면 요약 전체가 틀리므로 여기만 검사한다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTasks, findStale, plainSummary } from '../scripts/status.mjs';

const MIN = 60_000;
const now = new Date('2026-12-19T13:00:00').getTime();

const tasks = parseTasks(`
| id | 영역 | 할 일 | 완료 기준 | 담당 | 상태 | 비고 |
|---|---|---|---|---|---|---|
| T1 | 서버 | 목 API | curl | 민석 | 진행 | |
| T2 | 화면 | 매치 화면 | 화면 | 승재 | 진행 | |
| T3 | 화면 | 결과 화면 | 화면 | 지수 | 진행 | |
| T4 | 데이터 | 캐시 | json | | 대기 | |
`);

test('표에서 태스크 줄만 읽는다', () => {
  assert.deepEqual(tasks.map((t) => [t.id, t.owner, t.state]), [
    ['T1', '민석', '진행'], ['T2', '승재', '진행'], ['T3', '지수', '진행'], ['T4', '', '대기'],
  ]);
});

test('진행 중인데 기준 시간 넘게 push 가 없으면 방치, push 기록이 아예 없어도 방치', () => {
  const commits = [
    { author: '민석', time: now - 10 * MIN, subject: 'feat: 목 API' },        // T1 최근 활동
    { author: '다른사람', time: now - 50 * MIN, subject: 'chore: claim T2' }, // T2 마지막 활동 50분 전
  ];
  const stale = findStale(tasks, commits, now, 45);
  assert.deepEqual(stale.map((t) => [t.id, t.idleMin]), [['T2', 50], ['T3', null]]);
});

test('특이사항이 없으면 한 줄', () => {
  const text = plainSummary({
    now: '13:00', minutesToEnd: 240, counts: { 대기: 1, 진행: 1, 막힘: 0, 완료: 2 },
    stale: [], blocked: [], handoffs: [],
  });
  assert.equal(text.split('\n').length, 1);
  assert.match(text, /특이사항 없음/);
});
