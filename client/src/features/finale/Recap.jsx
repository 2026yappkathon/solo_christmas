// 오늘의 결산 카드 (스포티파이 Wrapped 식, T37). 완성 화면 앞에 전체 화면으로 한 장씩 넘겨 본다.
// 앞 세 장(게임 수·최고 등수·포인트)은 /api/players 로 바로 그린다. AI 칭호(/api/awards)는 1~6초 걸리므로
// 넷째 장까지 넘기는 동안 기다리고, 그때도 아직이면 마스코트가 대신 기다린다.
import { useEffect, useRef, useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import Emblem from '../../ui/Emblem.jsx';
import Mascot, { MASCOT_LINES } from '../../ui/Mascot.jsx';
import TreeView from '../../ui/TreeView.jsx';
import { heroOf } from '../../ui/Certificate.jsx';
import './recap.css';

const SWIPE_PX = 40;
const COUNT_UP_MS = 900;

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function CountUp({ to }) {
  const [shown, setShown] = useState(() => (reducedMotion() ? to : 0));
  useEffect(() => {
    if (reducedMotion()) return undefined;
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / COUNT_UP_MS);
      setShown(Math.round(to * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return <>{shown}</>;
}

function TitleReveal({ awards }) {
  if (!awards) return <Mascot line={MASCOT_LINES.writingTitle} size={6} />;
  const hero = heroOf(awards);
  return (
    <div className="recap__reveal">
      <p className="recap__kicker">오늘 밤 당신의 칭호는</p>
      {hero && <Emblem name={hero.name} glyph={hero.glyph} size="large" shine />}
      {awards.aiTitle && <p className="recap__line">{awards.aiTitle.line}</p>}
    </div>
  );
}

// summary: { nickname, gamesPlayed, gamesTotal, bestRank: { title, rank } | null, points }
export default function Recap({ summary, awards, tree, onDone }) {
  const [index, setIndex] = useState(0);
  const swipeFrom = useRef(null);

  const cards = [
    {
      key: 'games',
      tone: 'surface',
      body: (
        <>
          <p className="recap__kicker">오늘 밤 {summary.nickname}님은</p>
          <p className="recap__big">{summary.gamesPlayed}개 게임</p>
          <p className="recap__sub">{summary.gamesTotal}개 중 {summary.gamesPlayed}개에 도전했어요</p>
        </>
      ),
    },
    {
      key: 'rank',
      tone: 'primary',
      body: summary.bestRank ? (
        <>
          <p className="recap__kicker">가장 높이 올라간 곳</p>
          <p className="recap__big">{summary.bestRank.rank}위</p>
          <p className="recap__sub">{summary.bestRank.title}</p>
        </>
      ) : (
        <>
          <p className="recap__kicker">순위표에는 아직 없지만</p>
          <p className="recap__big">괜찮아요</p>
          <p className="recap__sub">트리는 순위와 상관없이 완성돼요</p>
        </>
      ),
    },
    {
      key: 'points',
      tone: 'accent',
      body: (
        <>
          <p className="recap__kicker">모은 포인트</p>
          <p className="recap__big"><CountUp to={summary.points} />P</p>
          <p className="recap__sub">이 포인트로 오늘의 트리를 꾸몄어요</p>
        </>
      ),
    },
    { key: 'title', tone: 'dark', body: <TitleReveal awards={awards} /> },
    {
      key: 'tree',
      tone: 'surface',
      body: (
        <>
          <p className="recap__kicker">{tree.name}</p>
          <TreeView slots={tree.slots} ornaments={tree.ornaments} maxWidth={220} label="내 트리" />
          <Button onClick={onDone}>기록증 받기</Button>
        </>
      ),
    },
  ];
  const last = cards.length - 1;
  const go = (next) => (next > last ? onDone() : setIndex(Math.max(0, next)));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.key === 'Escape') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // 화면 왼쪽 1/3 을 누르면 이전 장, 나머지는 다음 장 (Wrapped 와 같은 손버릇). 버튼 누름은 넘기지 않는다.
  const onTap = (e) => {
    if (e.target.closest('button, a')) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    go(e.clientX - left < width / 3 ? index - 1 : index + 1);
  };
  const onPointerDown = (e) => { swipeFrom.current = e.clientX; };
  const onPointerUp = (e) => {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (from == null || Math.abs(e.clientX - from) < SWIPE_PX) return;
    e.preventDefault();
    go(e.clientX < from ? index + 1 : index - 1);
  };

  const card = cards[index];
  return (
    <div className={`recap recap--${card.tone}`} role="dialog" aria-modal="true" aria-label="오늘의 결산">
      <div className="recap__top">
        <ol className="recap__progress" aria-label={`${index + 1} / ${cards.length}`}>
          {cards.map((c, i) => <li key={c.key} className={i < index ? 'is-done' : i === index ? 'is-current' : undefined} />)}
        </ol>
        <button type="button" className="recap__skip" onClick={onDone}>건너뛰기</button>
      </div>
      <div
        key={card.key}
        className="recap__card"
        data-testid={`recap-${card.key}`}
        onClick={onTap}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {card.body}
      </div>
      {index < last && <p className="recap__hint">눌러서 다음</p>}
    </div>
  );
}
