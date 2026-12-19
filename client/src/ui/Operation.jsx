// T51 크리스마스 탈환 작전. 모든 솔로의 한 판 점수 합 = 지옥 보낸 커플 수.
// OperationGauge 는 게임판 위 게이지, OperationEnding 은 완성 화면의 마지막 한 줄.
// 서버 조회는 모듈 한 곳(store)에서 한 타이머로만 돈다. 화면 몇 개가 동시에 써도 요청은 하나다.
// Breakthrough 가 앱 전체에 한 번 깔려 있어 어느 화면에서든 단계 돌파 연출이 뜬다 (T54).
import { useSyncExternalStore } from 'react';
import { api } from '../api.js';
import './operation.css';

const REFRESH_MS = 15000; // DESIGN.md 9.11: 숫자는 최소 10초 간격으로 갱신

const listeners = new Set();
let snapshot = { op: null, breakthrough: null };
let timer = null;
let lastReached = null; // 이 브라우저에서 직전에 받은 달성 단계 수. 첫 조회는 비교하지 않는다.

const reachedCount = (op) => op.stages.filter((s) => s.reached).length;

function emit(next) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((listener) => listener());
}

// 단계 index(0부터)를 돌파 알림으로 만든다.
function breakthroughOf(op, index) {
  return { step: index + 1, title: op.stages[index].title, last: index === op.stages.length - 1, couples: op.couples };
}

function load() {
  api('/operation').then((op) => {
    const reached = reachedCount(op);
    const next = { op };
    if (lastReached !== null && reached > lastReached) next.breakthrough = breakthroughOf(op, reached - 1);
    lastReached = reached;
    emit(next);
  }, (e) => console.warn('작전 현황을 못 불러왔어요', e));
}

function subscribe(listener) {
  listeners.add(listener);
  if (!timer) {
    load();
    timer = setInterval(load, REFRESH_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const getSnapshot = () => snapshot;

export function useOperationStore() {
  return useSyncExternalStore(subscribe, getSnapshot);
}

function useOperation() {
  return useOperationStore().op;
}

export function dismissBreakthrough() {
  emit({ breakthrough: null });
}

// 발표·시험용: 주소에 breakthrough=1 이 있으면 지금 달성한 가장 높은 단계(없으면 1단계)로 연출을 한 번 띄운다.
export function demoBreakthrough(op) {
  emit({ breakthrough: breakthroughOf(op, Math.max(0, reachedCount(op) - 1)) });
}

const fmt = (n) => n.toLocaleString('ko-KR');

export function OperationGauge() {
  const op = useOperation();
  if (!op) return null;
  const next = op.stages.find((s) => !s.reached);
  const prevGoal = [...op.stages].reverse().find((s) => s.reached)?.goal ?? 0;
  const percent = next ? Math.min(100, Math.floor(((op.couples - prevGoal) / (next.goal - prevGoal)) * 100)) : 100;
  return (
    <section className="operation u-px-box" aria-labelledby="operation-title" data-testid="operation">
      <h2 id="operation-title" className="operation__title">크리스마스 탈환 작전</h2>
      <p>솔로 모두가 지옥으로 보낸 커플 <strong className="operation__count">{fmt(op.couples)}쌍</strong></p>
      <div className="operation__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
        aria-label={next ? `다음 단계 ${next.title}까지 ${percent}%` : '크리스마스 탈환 완료'}>
        <span className="operation__fill" style={{ width: `${percent}%` }} />
      </div>
      <ol className="operation__stages">
        {op.stages.map((s) => (
          <li key={s.goal} className={s.reached ? 'is-done' : undefined}>
            {s.reached ? '완료' : `${fmt(s.goal)}쌍`} · {s.title}
          </li>
        ))}
      </ol>
      <p className="operation__hint">한 판 점수만큼 커플이 지옥으로 가요.</p>
    </section>
  );
}

export function OperationEnding() {
  const op = useOperation();
  if (!op) return null;
  const done = op.stages[op.stages.length - 1].reached;
  return (
    <p className="operation-ending" data-testid="operation-ending">
      오늘 밤 솔로들은 총 <strong>{fmt(op.couples)}커플</strong>을 지옥으로 보내고
      {done ? ' 크리스마스를 탈환했습니다.' : ' 크리스마스 탈환에 나섰습니다.'}
    </p>
  );
}
