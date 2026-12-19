// T9 완성 화면: 받은 칭호 + 기록증 한 장 + 내 트리. 순위권 밖이어도 "오늘 해냈다"를 보여 주는 자리.
// 칭호는 GET /api/awards — aiTitle 은 Claude 가 쓴 문구라 1~3초 걸리거나 null 일 수 있다.
// 완성 기준(docs/spec.md): 장식 1개 이상. 트리 시간이 끝나면(schedule.tree.closed) 장식이 없어도 자동으로 완성으로 본다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import JoinLine from '../../ui/JoinLine.jsx';
import Certificate, { heroOf } from '../../ui/Certificate.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';

export const meta = { title: '완성', order: 70 };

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

  const { record } = awards;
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
  const hero = heroOf(awards);

  return (
    <section>
      <h1>메리 크리스마스, {record.nickname}</h1>

      <Certificate awards={awards} tree={tree} games={games} />

      {hero && (
        <div style={{ display: 'grid', justifyItems: 'center', gap: 8, margin: '16px 0' }}>
          <ShareButton makeData={() => ({
            title: '솔로 크리스마스',
            text: `오늘 밤 제 칭호는 '${hero.name}'이에요. 제 기록증 보러 오세요.`,
            url: shareUrl(`certificate?player=${playerId}`),
          })}>기록증 공유하기</ShareButton>
        </div>
      )}
      <p style={{ textAlign: 'center' }}><a href="#/tree" style={{ color: 'var(--accent)' }}>← 트리 더 꾸미기</a></p>
    </section>
  );
}
