// T9 완성 화면: 받은 칭호 + 기록증 한 장 + 내 트리. 순위권 밖이어도 "오늘 해냈다"를 보여 주는 자리.
// 칭호는 GET /api/awards — aiTitle 은 Claude 가 쓴 문구라 1~3초 걸리거나 null 일 수 있다.
// 완성 기준(docs/spec.md): 장식 1개 이상. 트리 시간이 끝나면(schedule.tree.closed) 장식이 없어도 자동으로 완성으로 본다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import JoinLine from '../../ui/JoinLine.jsx';
import TreeView from '../../ui/TreeView.jsx';

export const meta = { title: '완성', order: 70 };

const EVENT_DATE = '2026.12.24';

export default function Finale() {
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [awards, setAwards] = useState(null);
  const [tree, setTree] = useState(null);
  const [games, setGames] = useState([]);
  const [treeClosed, setTreeClosed] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/schedule').then(
      (r) => {
        setGames(r.games);
        setTreeClosed(r.tree.closed);
      },
      (e) => setError(e.message),
    );
  }, []);

  useEffect(() => {
    if (!playerId) return;
    const fail = (e) => {
      if (forgetIfPlayerGone(e)) setPlayerId(null);
      else setError(e.message);
    };
    api(`/awards/${playerId}`).then(setAwards, fail);
    api(`/tree/${playerId}`).then(setTree, fail);
  }, [playerId]);

  if (!playerId) {
    return (
      <section>
        <h1>완성</h1>
        <JoinLine onJoined={setPlayerId} />
      </section>
    );
  }
  if (error) return <section><h1>완성</h1><p className="error">{error}</p></section>;
  if (!awards || !tree) return <section><h1>완성</h1><p>칭호 짓는 중…</p></section>;

  const { record, titles, aiTitle } = awards;
  // 장식 = 자유 장식 + 꼭대기·아래 자리에 끼운 것 (나무 자체는 늘 있으므로 세지 않는다).
  const decorations = tree.ornaments.length + (tree.slots?.topper ? 1 : 0) + (tree.slots?.base ? 1 : 0);
  if (decorations === 0 && !treeClosed) {
    return (
      <section>
        <h1>아직 트리가 비어 있어요</h1>
        <p>장식을 1개 이상 달면 트리가 완성되고 칭호와 기록증을 받아요.</p>
        <p>
          <a href="#/shop">상점</a> · <a href="#/tree">트리 꾸미기</a>
        </p>
      </section>
    );
  }
  const gameTitle = (gameId) => games.find((g) => g.gameId === gameId)?.title ?? gameId;
  const rows = [
    ['한 게임', `${record.gamesPlayed} / ${games.length || 5}개`],
    ['판 수', `${record.plays}판`],
    ['모은 포인트', `${record.totalPoints}`],
    ['최고 등수', record.bestRank ? `${gameTitle(record.bestRank.gameId)} ${record.bestRank.rank}위` : '—'],
    ['단 장식', `${record.ornaments}개`],
  ];

  return (
    <section>
      <h1>메리 크리스마스, {record.nickname}</h1>

      {aiTitle && (
        <div aria-label="나만의 칭호" style={{ textAlign: 'center', margin: '16px 0' }}>
          <p style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>{aiTitle.name}</p>
          <p style={{ color: 'var(--muted)', margin: '4px 0 0' }}>{aiTitle.line}</p>
        </div>
      )}

      <ul aria-label="받은 칭호" style={{ listStyle: 'none', padding: 0, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {titles.map((t) => (
          <li key={t.id} title={t.reason} style={{ border: '1px solid var(--accent)', borderRadius: 'var(--radius)', padding: '6px 12px' }}>
            🏅 {t.name} <small style={{ color: 'var(--muted)' }}>{t.reason}</small>
          </li>
        ))}
      </ul>

      <article aria-label="기록증" style={{ border: '1px solid var(--muted)', borderRadius: 'var(--radius)', padding: 16, maxWidth: 420, margin: '16px auto' }}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>기록증</h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginTop: 0 }}>{record.nickname} · {EVENT_DATE}</p>
        <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px', margin: 0 }}>
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: 'contents' }}>
              <dt style={{ color: 'var(--muted)' }}>{k}</dt>
              <dd style={{ margin: 0 }}>{v}</dd>
            </div>
          ))}
        </dl>
        <div style={{ marginTop: 16 }}>
          <p style={{ textAlign: 'center', fontWeight: 'bold', margin: '0 0 8px' }} data-testid="tree-name">{tree.name}</p>
          <TreeView slots={tree.slots} ornaments={tree.ornaments} maxWidth={240} label="내 트리" />
        </div>
      </article>

      <p style={{ textAlign: 'center' }}><a href="#/tree">← 트리 더 꾸미기</a></p>
    </section>
  );
}
