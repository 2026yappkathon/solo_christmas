// T9 완성 화면: 받은 칭호 + 기록증 한 장 + 내 트리. 순위권 밖이어도 "오늘 해냈다"를 보여 주는 자리.
// 칭호는 GET /api/awards — aiTitle 은 Claude 가 쓴 문구라 1~3초 걸리거나 null 일 수 있다.
// 완성 기준(docs/spec.md): 장식 1개 이상. 트리 시간이 끝나면(schedule.tree.closed) 장식이 없어도 자동으로 완성으로 본다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import JoinLine from '../../ui/JoinLine.jsx';
import TreeView from '../../ui/TreeView.jsx';
import Emblem, { glyphFor } from '../../ui/Emblem.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';
import Name from '../../ui/Name.jsx';

export const meta = { title: '완성', order: 70 };

const EVENT_DATE = '2026년 12월 24일';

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

  // 큰 메달은 AI 가 지은 나만의 칭호. AI 가 실패하면 받은 칭호 첫 번째를 쓴다.
  const hero = aiTitle ? { name: aiTitle.name, glyph: '★' } : titles[0] && { name: titles[0].name, glyph: glyphFor(titles[0].id) };

  return (
    <section>
      <h1>메리 크리스마스, {record.nickname}</h1>

      <article aria-label="기록증" className="certificate">
        <h2>기록증</h2>

        {hero && (
          <div aria-label={aiTitle ? '나만의 칭호' : undefined}>
            <Emblem name={hero.name} glyph={hero.glyph} size="large" shine />
            {aiTitle && <p className="certificate__line">{aiTitle.line}</p>}
          </div>
        )}

        <p className="certificate__name"><Name nickname={record.nickname} tag={record.tag} /></p>
        <p className="certificate__text">위 사람은 2026년 솔로 크리스마스 밤을 끝까지 지켜 냈기에 이 증서를 드립니다.</p>

        <ul aria-label="받은 칭호" className="certificate__titles">
          {titles.map((t) => (
            <li key={t.id}>
              <Emblem glyph={glyphFor(t.id)} metal={t.id.startsWith('champion-') ? 'gold' : 'silver'} />
              <strong>{t.name}</strong>
              <small>{t.reason}</small>
            </li>
          ))}
        </ul>

        <dl>
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: 'contents' }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <div className="certificate__tree">
          <p className="certificate__tree-name" data-testid="tree-name">{tree.name}</p>
          <TreeView slots={tree.slots} ornaments={tree.ornaments} maxWidth={240} label="내 트리" />
        </div>

        <div className="certificate__footer">
          <p className="certificate__date">{EVENT_DATE}</p>
          <span className="certificate__stamp" aria-label="솔로 인증 도장">솔로<br />인증</span>
        </div>
      </article>

      {hero && (
        <div style={{ display: 'grid', justifyItems: 'center', gap: 8, margin: '16px 0' }}>
          <ShareButton makeData={() => ({
            title: '솔로 크리스마스',
            text: `오늘 밤 제 칭호는 '${hero.name}'이에요. 우리끼리도 꽤 재밌어요.`,
            url: shareUrl('board'),
          })}>칭호 공유하기</ShareButton>
        </div>
      )}
      <p style={{ textAlign: 'center' }}><a href="#/tree" style={{ color: 'var(--accent)' }}>← 트리 더 꾸미기</a></p>
    </section>
  );
}
