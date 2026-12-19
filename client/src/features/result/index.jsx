// 게임 한 판이 끝난 뒤의 결과 화면. submitScore() (client/src/ui/player.js) 가 저장한 응답을 보여준다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { getLastResult, getPlayerId } from '../../ui/player.js';
import '../../ui/ui.css';
import './result.css';
import Name from '../../ui/Name.jsx';

export const meta = { title: '결과', order: 90 };

export default function Result() {
  const [result] = useState(getLastResult);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!result) return;
    Promise.all([api(`/rankings/${result.gameId}?playerId=${getPlayerId()}`), api('/schedule')]).then(
      ([ranking, schedule]) => setData({ ranking, schedule }),
      (e) => setError(e.message),
    );
  }, [result]);

  if (!result) {
    return (
      <section className="stack">
        <p className="muted">아직 끝낸 게임이 없다.</p>
        <a className="btn" href="#/board">
          게임판으로
        </a>
      </section>
    );
  }

  const title = data?.schedule.games.find((g) => g.gameId === result.gameId)?.title ?? result.gameId;
  const me = data?.ranking.me;

  return (
    <section className="stack">
      <div className="between">
        <h1>{title}</h1>
        {result.isNewBest && <span className="badge">최고 기록</span>}
      </div>

      <div className="card result-score">
        <div className="muted">이번 점수</div>
        <strong>{result.score}</strong>
      </div>

      <div className="result-stats">
        <div className="card">
          <div className="muted">내 최고</div>
          <strong>{result.best}</strong>
        </div>
        <div className="card">
          <div className="muted">순위</div>
          <strong>{result.rank}위</strong>
        </div>
        <div className="card">
          <div className="muted">포인트</div>
          <strong>{result.gamePoints}</strong>
        </div>
      </div>
      <p className="muted">지금 쓸 수 있는 포인트 {result.points.available}</p>

      {error && <p className="error">{error}</p>}
      {data && (
        <ol className="card ranking">
          {data.ranking.top.map((row) => (
            <li key={row.rank} className="between" aria-current={me?.rank === row.rank}>
              <span>
                {row.rank}. <Name nickname={row.nickname} tag={row.tag} />
              </span>
              <span>{row.best}</span>
            </li>
          ))}
          {me && me.rank > data.ranking.top.length && (
            <li className="between" aria-current="true">
              <span>
                {me.rank}. <Name nickname={me.nickname} tag={me.tag} />
              </span>
              <span>{me.best}</span>
            </li>
          )}
        </ol>
      )}

      <a className="btn" href={`#/${result.gameId}`}>
        한 판 더
      </a>
      <a className="btn btn-ghost" href="#/board">
        게임판으로
      </a>
    </section>
  );
}
