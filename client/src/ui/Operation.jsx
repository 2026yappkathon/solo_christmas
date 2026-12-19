// T51 크리스마스 탈환 작전. 모든 솔로의 한 판 점수 합 = 지옥 보낸 커플 수.
// OperationGauge 는 게임판 위 게이지, OperationEnding 은 완성 화면의 마지막 한 줄.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import './operation.css';

const REFRESH_MS = 15000; // DESIGN.md 9.11: 숫자는 최소 10초 간격으로 갱신

function useOperation() {
  const [op, setOp] = useState(null);
  useEffect(() => {
    let alive = true;
    const load = () => api('/operation').then((data) => alive && setOp(data), (e) => console.warn('작전 현황을 못 불러왔어요', e));
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => { alive = false; clearInterval(timer); };
  }, []);
  return op;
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
