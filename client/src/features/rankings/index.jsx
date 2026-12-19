// T13 랭킹: 게임별 상위 10 + 내 자리. 전체 1등 줄 세우기는 하지 않는다 (docs/spec.md 포인트 절).
// 디자인 전이라 기능만 둔다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { getPlayerId } from '../../ui/player.js';
import Name from '../../ui/Name.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';

export const meta = { title: '랭킹', order: 80 };

export default function Rankings() {
  const [games, setGames] = useState([]);
  const [gameId, setGameId] = useState(null);
  const [ranking, setRanking] = useState(null);
  const [error, setError] = useState(null);
  const playerId = getPlayerId();

  useEffect(() => {
    api('/schedule').then((r) => {
      setGames(r.games);
      setGameId(r.games[0]?.gameId ?? null);
    }, (e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!gameId) return;
    setRanking(null);
    setError(null);
    const query = playerId ? `?playerId=${playerId}` : '';
    api(`/rankings/${gameId}${query}`).then(setRanking, (e) => setError(e.message));
  }, [gameId, playerId]);

  const me = ranking?.me;
  const isMe = (row) => me && row.rank === me.rank && row.nickname === me.nickname;
  const meInTop = ranking?.top.some(isMe);

  return (
    <section>
      <h1>랭킹</h1>
      <div role="tablist" aria-label="게임" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {games.map((g) => (
          <button key={g.gameId} type="button" role="tab" aria-selected={g.gameId === gameId} onClick={() => setGameId(g.gameId)}
            style={g.gameId === gameId ? { outline: '2px solid var(--accent)' } : undefined}>
            {g.title}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {!ranking && !error && <p>불러오는 중…</p>}
      {ranking && (
        <table aria-label="순위" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr><th style={{ textAlign: 'left' }}>등수</th><th style={{ textAlign: 'left' }}>닉네임</th><th style={{ textAlign: 'right' }}>최고 점수</th></tr>
          </thead>
          <tbody>
            {ranking.top.map((row) => <Row key={row.rank} row={row} mine={isMe(row)} />)}
            {ranking.top.length === 0 && <tr><td colSpan={3} style={{ color: 'var(--muted)' }}>아직 아무도 안 했어요</td></tr>}
            {me && !meInTop && (
              <>
                <tr><td colSpan={3} style={{ color: 'var(--muted)' }}>…</td></tr>
                <Row row={me} mine />
              </>
            )}
          </tbody>
        </table>
      )}
      {me && (
        <ShareButton makeData={() => ({
          title: '솔로 크리스마스',
          text: `${games.find((g) => g.gameId === gameId)?.title ?? gameId} ${me.rank}위, ${me.best}점 찍었어요. 우리끼리도 꽤 재밌어요.`,
          url: shareUrl('board'),
        })}>내 순위 공유하기</ShareButton>
      )}
      {!playerId && <p style={{ color: 'var(--muted)' }}>입장하면 내 자리도 보여요.</p>}
    </section>
  );
}

function Row({ row, mine }) {
  return (
    <tr data-testid={mine ? 'my-rank' : undefined} style={mine ? { color: 'var(--accent)', fontWeight: 700 } : undefined}>
      <td>{row.rank}</td>
      <td><Name nickname={row.nickname} tag={row.tag} />{mine ? ' (나)' : ''}</td>
      <td style={{ textAlign: 'right' }}>{row.best}</td>
    </tr>
  );
}
