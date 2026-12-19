// 한 판이 끝나면 점수를 올리고 결과를 보여준다. playerId 가 없으면 닉네임 한 줄로 먼저 입장시킨다.
import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone, REJOIN_MESSAGE } from '../../player.js';

const GAME_ID = 'xmas-word';

export default function ScoreResult({ score }) {
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [nickname, setNickname] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const sent = useRef(false); // StrictMode 의 이중 effect 로 같은 판을 두 번 올리지 않게

  useEffect(() => {
    if (!playerId || sent.current) return;
    sent.current = true;
    api('/scores', { method: 'POST', body: { playerId, gameId: GAME_ID, score } }).then(
      (r) => {
        setError(null);
        setResult(r);
      },
      (e) => {
        if (forgetIfPlayerGone(e)) {
          sent.current = false;
          setPlayerId(null);
          setError(REJOIN_MESSAGE);
          return;
        }
        setError(e.message);
      },
    );
  }, [playerId, score]);

  async function join(e) {
    e.preventDefault();
    setError(null);
    try {
      const player = await api('/players', { method: 'POST', body: { nickname: nickname.trim() } });
      localStorage.setItem('playerId', player.playerId);
      setPlayerId(player.playerId);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="xw-result">
      <p>이번 판 점수 <strong>{score}</strong></p>
      {!playerId && (
        <form className="xw-join" onSubmit={join}>
          <span>먼저 입장하세요</span>
          <input value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} placeholder="닉네임" required />
          <button type="submit">입장</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {playerId && !result && !error && <p className="xw-hint">점수 올리는 중…</p>}
      {result && (
        <p>
          최고 {result.best}{result.isNewBest && ' (새 기록)'} · {result.rank}위 · 이 게임 {result.gamePoints}P · 사용 가능 {result.points.available}P / 전체 {result.points.total}P
        </p>
      )}
    </div>
  );
}
