// T13 랭킹: 게임별 상위 10 + 내 자리. 전체 1등 줄 세우기는 하지 않는다 (docs/spec.md 포인트 절).
// 모양은 DESIGN.md 토큰·공통 버튼 (T42).
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { getPlayerId } from '../../ui/player.js';
import Name from '../../ui/Name.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';
import Button from '../../components/Button/Button.jsx';
import '../../ui/ui.css';
import './rankings.css';

export const meta = { title: '랭킹', order: 80 };

export default function Rankings() {
  const [games, setGames] = useState([]);
  const [gameId, setGameId] = useState(null);
  const [ranking, setRanking] = useState(null);
  const [error, setError] = useState(null);
  const [scope, setScope] = useState('all'); // 'all' 전체 · 'friends' 나와 친구만 (T48)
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
    const query = playerId ? `?playerId=${playerId}${scope === 'friends' ? '&scope=friends' : ''}` : '';
    api(`/rankings/${gameId}${query}`).then(setRanking, (e) => setError(e.message));
  }, [gameId, playerId, scope]);

  const me = ranking?.me;
  const isMe = (row) => me && row.rank === me.rank && row.nickname === me.nickname;
  const meInTop = ranking?.top.some(isMe);

  return (
    <section className="stack">
      <h1 className="screen-title">랭킹</h1>
      {playerId && (
        <div role="tablist" aria-label="범위" className="row-wrap">
          {[['all', '전체'], ['friends', '친구']].map(([value, label]) => (
            <Button key={value} variant="secondary" role="tab" aria-selected={scope === value} onClick={() => setScope(value)}
              className={`button button--secondary u-px-box${scope === value ? ' is-selected' : ''}`}>
              {label}
            </Button>
          ))}
        </div>
      )}
      <div role="tablist" aria-label="게임" className="row-wrap">
        {games.map((g) => (
          <Button key={g.gameId} variant="secondary" role="tab" aria-selected={g.gameId === gameId} onClick={() => setGameId(g.gameId)}
            className={`button button--secondary u-px-box${g.gameId === gameId ? ' is-selected' : ''}`}>
            {g.title}
          </Button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {!ranking && !error && <p className="muted">불러오는 중...</p>}
      {ranking && (
        <div className="card u-px-box">
        <table aria-label="순위" className="rank-table">
          <thead>
            <tr><th>등수</th><th>닉네임</th><th className="rank-score">최고 점수</th></tr>
          </thead>
          <tbody>
            {ranking.top.map((row) => <Row key={row.rank} row={row} mine={isMe(row)} />)}
            {ranking.top.length === 0 && <tr><td colSpan={3} className="muted">{scope === 'friends' ? '친구 중엔 아직 아무도 안 했어요' : '아직 아무도 안 했어요'}</td></tr>}
            {me && !meInTop && (
              <>
                <tr><td colSpan={3} className="muted">...</td></tr>
                <Row row={me} mine />
              </>
            )}
          </tbody>
        </table>
        </div>
      )}
      {me && (
        <ShareButton makeData={() => ({
          title: '솔로 크리스마스',
          text: `${games.find((g) => g.gameId === gameId)?.title ?? gameId} ${me.rank}위, ${me.best}점이에요. 한 판 같이 해요.`,
          url: shareUrl('board'),
        })}>내 순위 공유하기</ShareButton>
      )}
      {playerId && <a href="#/friends">{scope === 'friends' ? '친구 추가 · 초대하기' : '친구 보기'}</a>}
      {!playerId && <p className="muted">입장하면 내 자리도 보여요.</p>}
    </section>
  );
}

function Row({ row, mine }) {
  return (
    <tr data-testid={mine ? 'my-rank' : undefined} className={mine ? 'rank-mine' : undefined}>
      <td>{row.rank}</td>
      <td><Name nickname={row.nickname} tag={row.tag} />{mine ? ' (나)' : ''}</td>
      <td className="rank-score">{row.best}</td>
    </tr>
  );
}
