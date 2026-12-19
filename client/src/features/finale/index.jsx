// T9 완성 화면: 받은 칭호 + 기록증 한 장 + 내 트리. 순위권 밖이어도 "오늘 해냈다"를 보여 주는 자리.
// 칭호는 GET /api/awards — aiTitle 은 Claude 가 쓴 문구라 1~6초 걸리거나 null 일 수 있다.
// 처음 들어오면 결산 카드(Recap, T37)를 먼저 보여 준다. 카드 앞장은 /api/players 로 바로 그려 AI 대기 시간을 가린다.
// 완성 기준(docs/spec.md): 장식 1개 이상. 트리 시간이 끝나면(schedule.tree.closed) 장식이 없어도 자동으로 완성으로 본다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import NeedEntry from '../../ui/NeedEntry.jsx';
import Certificate, { heroOf } from '../../ui/Certificate.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';
import Mascot, { MASCOT_LINES } from '../../ui/Mascot.jsx';
import Recap from './Recap.jsx';
import './ending.css';
import { OperationEnding } from '../../ui/Operation.jsx';
import Button from '../../components/Button/Button.jsx';

// 결산 카드는 한 번 보면 다음부터 건너뛴다 (플레이어별, 이 브라우저 안에서만).
const recapSeenKey = (playerId) => `recap-seen:${playerId}`;
// 엔딩: 솔로냥 프롤로그에 짝을 맞춘 작전 보고 + 솔로 천국 표창장(Claude 가 쓴 citation, 없으면 기본 문구).
function EndingReport({ nickname, couples, citation }) {
  return (
    <section className="ending u-px-box stack" aria-labelledby="ending-title" data-testid="ending">
      <h2 id="ending-title">작전 보고</h2>
      <Mascot mood="happy" />
      <p>작전 보고다냥. {nickname} 요원은 오늘 밤 커플 <strong>{couples.toLocaleString('ko-KR')}쌍</strong>을 지옥으로 보냈다냥.</p>
      <figure className="ending__citation">
        <figcaption>솔로 천국 표창장</figcaption>
        <p data-testid="citation">{citation ?? '위 요원은 크리스마스 이브 밤, 홀로 작전에 나서 끝까지 자리를 지켰기에 이 표창장을 드립니다.'}</p>
      </figure>
      <p className="muted">산타는 끝내 안 왔지만, 크리스마스는 우리가 되찾았다냥. 메리 크리스마스!</p>
    </section>
  );
}

export const meta = { title: '완성', order: 70 };

export default function Finale() {
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [awards, setAwards] = useState(null);
  const [me, setMe] = useState(null);
  const [recapOpen, setRecapOpen] = useState(false);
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
    setRecapOpen(!localStorage.getItem(recapSeenKey(playerId)));
    api(`/players/${playerId}`).then(setMe, fail);
    api(`/tree/${playerId}`).then(setTree, fail);
    api(`/awards/${playerId}`).then(setAwards, fail);
  }, [playerId]);

  const closeRecap = () => {
    localStorage.setItem(recapSeenKey(playerId), '1');
    setRecapOpen(false);
  };

  if (!playerId) {
    return (
      <section>
        <h1>완성</h1>
        <NeedEntry next="finale" />
      </section>
    );
  }
  if (error) return <section><h1>완성</h1><p className="error">{error}</p></section>;
  if (!me || !tree) return <section><h1>완성</h1><Mascot line={MASCOT_LINES.loading} /></section>;

  // 장식 = 자유 장식 + 꼭대기·아래 자리에 끼운 것 (나무 자체는 늘 있으므로 세지 않는다).
  const decorations = tree.ornaments.length + (tree.slots?.topper ? 1 : 0) + (tree.slots?.base ? 1 : 0);
  if (decorations === 0 && !treeClosed) {
    return (
      <section>
        <h1>아직 트리가 비어 있어요</h1>
        <Mascot line={MASCOT_LINES.emptyTree} />
        <p>장식을 하나만 달아도 칭호와 기록증을 받아요.</p>
        <p>
          <a href="#/tree?view=shop">상점</a> · <a href="#/tree">트리 꾸미기</a>
        </p>
      </section>
    );
  }
  if (recapOpen) {
    const best = me.games.reduce((a, g) => (!a || g.rank < a.rank ? g : a), null);
    const summary = {
      nickname: me.nickname,
      gamesPlayed: me.games.length,
      gamesTotal: games.length || 5,
      bestRank: best && { rank: best.rank, title: games.find((g) => g.gameId === best.gameId)?.title ?? best.gameId },
      points: me.points.total,
    };
    return <Recap summary={summary} awards={awards} tree={tree} onDone={closeRecap} />;
  }
  if (!awards) return <section><h1>메리 크리스마스, {me.nickname}</h1><Mascot line={MASCOT_LINES.writingTitle} /></section>;
  const hero = heroOf(awards);

  return (
    <section>
      <h1>메리 크리스마스, {me.nickname}</h1>

      <EndingReport nickname={me.nickname} couples={awards.record?.couplesSent ?? 0} citation={awards.aiTitle?.citation} />
      <Certificate awards={awards} tree={tree} games={games} />
      <OperationEnding />

      {hero && (
        <div style={{ display: 'grid', justifyItems: 'center', gap: 8, margin: '16px 0' }}>
          <ShareButton makeData={() => ({
            title: '솔로 크리스마스',
            text: `오늘 밤 제 칭호는 '${hero.name}'이에요. 제 기록증 보러 오세요.`,
            url: shareUrl(`certificate?player=${playerId}`),
          })}>기록증 공유하기</ShareButton>
        </div>
      )}
      <p style={{ textAlign: 'center' }}>
        <Button variant="secondary" onClick={() => setRecapOpen(true)}>결산 다시 보기</Button>
      </p>
      <p style={{ textAlign: 'center' }}><a href="#/tree" style={{ color: 'var(--accent)' }}>← 트리 더 꾸미기</a></p>
    </section>
  );
}
