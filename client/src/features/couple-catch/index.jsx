// G1 커플 잡기 — 3×3 굴뚝에서 튀어나오는 커플을 친다. 30초. 산타·솔로 친구를 치면 감점.
// 점수 = 맞힌 수 − 감점 (0 미만이면 0). 끝나면 POST /api/scores 로 올린다 (docs/contract.md, maxScore 40).
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone, REJOIN_MESSAGE } from '../../player.js';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import JoinLine from '../../ui/JoinLine.jsx';
import './style.css';

export const meta = { title: '커플 잡기', order: 10 };

const GAME_ID = 'couple-catch';
const DURATION_MS = 30_000;
const HOLES = 9;
const PENALTY_CHANCE = 0.25;
const HIT_SHOW_MS = 300;
const SPRITE_SIZE = 72;

// 그림 이름은 client/src/assets/README.md 의 couple-catch/ 표와 같다
const TARGETS = [
  { name: 'couple', fallback: '💑', alt: '커플', points: 1 },
  { name: 'heart-balloon', fallback: '🎈', alt: '하트 풍선', points: 1 },
  { name: 'couple-ring', fallback: '💍', alt: '커플링', points: 1 },
];
const PENALTIES = [
  { name: 'santa', fallback: '🎅', alt: '산타', points: -1 },
  { name: 'solo-friend', fallback: '🧍', alt: '솔로 친구', points: -1 },
];

// 시간이 지날수록 더 자주, 더 짧게 나온다 (30초에 커플 40마리 안팎)
function pace(elapsed) {
  const t = elapsed / DURATION_MS;
  return { spawnEvery: 750 - 350 * t, stayFor: 1000 - 400 * t };
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function Sprite({ item, hit }) {
  const hitName = `couple-catch/${item.name}-hit`;
  if (hit && assetUrl(hitName)) {
    return <Asset name={hitName} fallback={item.fallback} size={SPRITE_SIZE} alt={item.alt} className="cc-sprite" />;
  }
  return (
    <span className="cc-sprite">
      <Asset name={`couple-catch/${item.name}`} fallback={item.fallback} size={SPRITE_SIZE} alt={item.alt} />
      {hit && <Asset name="couple-catch/hit-effect" fallback="💥" size={SPRITE_SIZE / 2} className="cc-hit-fx" />}
    </span>
  );
}

export default function CoupleCatch() {
  const [phase, setPhase] = useState('ready'); // ready · playing · done
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION_MS);
  const [holes, setHoles] = useState(() => Array(HOLES).fill(null));
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const timers = useRef(new Set());
  const scoreRef = useRef(0);
  const holesRef = useRef(holes);
  holesRef.current = holes;

  const later = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  const clearAll = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    const startedAt = performance.now();

    const tick = setInterval(() => {
      const left = Math.max(0, DURATION_MS - (performance.now() - startedAt));
      setTimeLeft(left);
      if (left === 0) {
        clearInterval(tick);
        clearAll();
        setHoles(Array(HOLES).fill(null));
        setPhase('done');
      }
    }, 100);

    const spawn = () => {
      const { spawnEvery, stayFor } = pace(performance.now() - startedAt);
      const empty = holesRef.current.flatMap((h, i) => (h ? [] : [i]));
      if (empty.length > 0) {
        const at = pick(empty);
        const item = Math.random() < PENALTY_CHANCE ? pick(PENALTIES) : pick(TARGETS);
        const key = Math.random();
        setHoles((cur) => cur.map((h, i) => (i === at ? { item, key, hit: false } : h)));
        later(() => setHoles((cur) => cur.map((h, i) => (i === at && h?.key === key && !h.hit ? null : h))), stayFor);
      }
      later(spawn, spawnEvery);
    };
    spawn();

    return () => {
      clearInterval(tick);
      clearAll();
    };
  }, [phase, later, clearAll]);

  // 판이 끝났고 입장해 있으면 점수를 한 번 보낸다. 입장 전에 끝났으면 입장 직후 보낸다.
  useEffect(() => {
    if (phase !== 'done' || !playerId || submitted) return;
    setSubmitted(true);
    api('/scores', { method: 'POST', body: { playerId, gameId: GAME_ID, score: scoreRef.current } }).then(
      (r) => {
        setError(null);
        setResult(r);
      },
      (e) => {
        if (forgetIfPlayerGone(e)) {
          setSubmitted(false);
          setPlayerId(null);
          setError(REJOIN_MESSAGE);
          return;
        }
        setError(e.message);
      },
    );
  }, [phase, playerId, submitted]);

  function start() {
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(DURATION_MS);
    setHoles(Array(HOLES).fill(null));
    setSubmitted(false);
    setResult(null);
    setError(null);
    setPhase('playing');
  }

  function whack(index) {
    const h = holes[index];
    if (phase !== 'playing' || !h || h.hit) return;
    scoreRef.current = Math.max(0, scoreRef.current + h.item.points);
    setScore(scoreRef.current);
    setHoles((cur) => cur.map((x, i) => (i === index ? { ...x, hit: true } : x)));
    later(() => setHoles((cur) => cur.map((x, i) => (i === index && x?.key === h.key ? null : x))), HIT_SHOW_MS);
  }

  const bg = assetUrl('couple-catch/bg');
  const hammer = assetUrl('couple-catch/hammer');
  const sceneStyle = {
    ...(bg && { backgroundImage: `url(${bg})` }),
    ...(hammer && { cursor: `url(${hammer}) 32 32, pointer` }),
  };

  return (
    <section className="cc" style={sceneStyle}>
      <header className="cc-hud">
        <span>점수 <b>{score}</b></span>
        <span className={timeLeft < 5000 ? 'cc-hurry' : ''}>⏱ {Math.ceil(timeLeft / 1000)}초</span>
      </header>

      <div className="cc-grid">
        {holes.map((h, i) => (
          <button
            key={i}
            type="button"
            className={`cc-hole${h?.hit ? ' cc-hit' : ''}${h?.hit && h.item.points < 0 ? ' cc-bad' : ''}`}
            onPointerDown={() => whack(i)}
            aria-label={h ? h.item.alt : '빈 굴뚝'}
          >
            <Asset name="couple-catch/hole" fallback="🎁" size={SPRITE_SIZE / 2} className="cc-hole-img" />
            {h && <Sprite item={h.item} hit={h.hit} />}
          </button>
        ))}
      </div>

      {phase === 'ready' && (
        <div className="cc-overlay">
          <h1>커플 잡기</h1>
          <p>
            커플을 잡으세요! {TARGETS.map((t) => t.fallback).join(' ')} +1
            <br />
            산타와 솔로 친구는 치면 감점 {PENALTIES.map((t) => t.fallback).join(' ')} −1
          </p>
          <button type="button" className="cc-btn" onClick={start}>시작 (30초)</button>
        </div>
      )}

      {phase === 'done' && (
        <div className="cc-overlay">
          <h1>끝!</h1>
          <p className="cc-final">{score}점</p>
          {!playerId && <JoinLine onJoined={setPlayerId} />}
          {error && <p className="error">{error}</p>}
          {playerId && !result && !error && <p>점수 올리는 중…</p>}
          {result && (
            <p>
              최고 {result.best}점{result.isNewBest && ' (새 기록)'} · {result.rank}위
              <br />
              이 게임 {result.gamePoints}포인트 · 내 포인트 {result.points.available} / {result.points.total}
            </p>
          )}
          <button type="button" className="cc-btn" onClick={start}>다시 하기</button>
        </div>
      )}
    </section>
  );
}
