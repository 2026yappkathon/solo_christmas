// G2 커플템 부수기 — 아래에서 튀어 오르는 커플템을 스와이프로 자른다. 1분, 뒤로 갈수록 빨리 나온다. 트리·산타를 자르면 감점 + 남은 시간 1초 감소.
import { useEffect, useRef, useState } from 'react';
import Asset from '../../ui/Asset.jsx';
import HowToPlay from '../../ui/HowToPlay.jsx';
import JoinLine from '../../ui/JoinLine.jsx';
import { getPlayerId, submitScore } from '../../ui/player.js';
import '../../ui/ui.css';
import './couple-slice.css';
import {
  GAME_SECONDS,
  LOW_SECONDS,
  PENALTY_SECONDS,
  SPAWN_TIMES,
  STAGE_RATIO,
  TRAIL_SECONDS,
  buildDeck,
  finalScore,
  isGone,
  isHit,
  spawnItem,
  stepItem,
} from './game.js';
import { HOWTO } from './howto.js';

export const meta = { title: '커플템 부수기', order: 20 };

const GAME_ID = 'couple-slice';
const MAX_FRAME = 0.05; // 탭이 잠깐 멈췄다 돌아와도 물체가 순간이동하지 않게
const TRAIL_VIEW = 100; // 칼자국 SVG 의 가로 좌표 폭
const TRAIL_WIDTH = 2.4;

function newGame() {
  return {
    items: [],
    trail: [],
    timeLeft: GAME_SECONDS,
    elapsed: 0,
    deck: buildDeck(), // 이 판에 나올 물체 120개의 순서
    spawned: 0,
    hits: 0,
    penalties: 0,
    lastChange: null,
  };
}

// 처음 들어오면 설명(howto.js)이 먼저 뜬다. 오른쪽 위 ? 로 다시 본다.
export default function CoupleSlice() {
  return (
    <HowToPlay {...HOWTO}>
      <CoupleSliceGame />
    </HowToPlay>
  );
}

function CoupleSliceGame() {
  const [status, setStatus] = useState('ready'); // ready · playing · done
  const [, setFrame] = useState(0);
  const [error, setError] = useState(null);
  const game = useRef(newGame());
  const stage = useRef(null);

  useEffect(() => {
    if (status !== 'playing') return;
    let last = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const dt = Math.min((now - last) / 1000, MAX_FRAME);
      last = now;
      const g = game.current;
      g.timeLeft -= dt;
      g.elapsed += dt;
      while (g.spawned < g.deck.length && g.elapsed >= SPAWN_TIMES[g.spawned]) {
        g.items.push(spawnItem(g.spawned, g.deck[g.spawned]));
        g.spawned += 1;
      }
      g.items = g.items.map((item) => stepItem(item, dt)).filter((item) => !isGone(item));
      g.trail = g.trail.filter((point) => now - point.at < TRAIL_SECONDS * 1000);
      if (g.timeLeft <= 0) {
        g.timeLeft = 0;
        g.items = []; // 끝 화면 뒤에 멈춘 물체가 비치지 않게
        g.trail = [];
        setStatus('done');
        return;
      }
      setFrame((n) => n + 1);
      raf = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(raf);
  }, [status]);

  const g = game.current;
  const score = finalScore(g.hits, g.penalties);

  function send() {
    setError(null);
    submitScore(GAME_ID, score).catch((e) => setError(e.message));
  }

  // 판이 끝났고 입장해 있으면 점수를 보내고 결과 화면으로 간다. 입장 전이면 아래 입장 줄에서 입장한 뒤 보낸다.
  useEffect(() => {
    if (status === 'done' && getPlayerId()) send();
  }, [status]);

  function start() {
    game.current = newGame();
    setError(null);
    setStatus('playing');
  }

  // 포인터가 무대 위를 지나가면 칼자국을 남기고, 직전 위치에서 지금 위치까지의 선분에 닿은 물체를 자른다.
  // 마우스는 누르지 않고 움직이기만 해도, 터치는 문지르면 된다.
  function slice(event) {
    if (status !== 'playing') return;
    const box = stage.current.getBoundingClientRect();
    const point = {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
      at: performance.now(),
    };
    const previous = g.trail.at(-1) ?? point;
    g.trail.push(point);
    for (const item of g.items) {
      if (!isHit(item, previous, point)) continue;
      item.slicedFor = 0;
      item.angle = (Math.atan2((point.y - previous.y) * STAGE_RATIO, point.x - previous.x) * 180) / Math.PI;
      g.lastChange = item.penalty ? 'loss' : 'gain';
      if (item.penalty) {
        g.penalties += 1;
        g.timeLeft = Math.max(0, g.timeLeft - PENALTY_SECONDS); // 0 이 되면 다음 프레임에 판이 끝난다
        continue;
      }
      g.hits += 1;
    }
  }

  function liftBlade() {
    g.trail = [];
  }

  return (
    <section className="stack">
      <div className="between">
        <h1>커플템 부수기</h1>
        <a className="muted" href="#/board">
          게임판
        </a>
      </div>
      <div className="between">
        {/* 시간 막대. 남은 시간만큼 줄어든다 */}
        <span className="slice-time">
          <span className="slice-bar" data-low={g.timeLeft < LOW_SECONDS}>
            <span className="slice-bar-fill" style={{ width: `${(g.timeLeft / GAME_SECONDS) * 100}%` }} />
          </span>
          {/* 감점될 때마다 남은 시간 숫자가 빨갛게 흔들리고, 그 위로 "−1초" 가 떠올랐다 사라진다 */}
          <span className="slice-seconds">
            <span key={g.penalties} data-hurt={g.penalties > 0}>
              {Math.ceil(g.timeLeft)}초
            </span>
            {g.penalties > 0 && (
              <strong key={`lost-${g.penalties}`} className="slice-lost">
                −{PENALTY_SECONDS}초
              </strong>
            )}
          </span>
        </span>
        {/* key 가 바뀔 때마다 다시 그려져 점수가 오르내릴 때마다 강조 애니메이션이 처음부터 돈다 */}
        <strong key={`${g.hits}-${g.penalties}`} className="slice-score" data-change={g.lastChange}>
          점수 {score}
        </strong>
      </div>

      <div
        ref={stage}
        className="card slice-stage"
        onPointerDown={slice}
        onPointerMove={slice}
        onPointerUp={liftBlade}
        onPointerLeave={liftBlade}
      >
        {g.items.map((item) => {
          const picture = <Asset name={`couple-slice/${item.name}`} fallback={item.emoji} size={64} alt="" />;
          const sliced = item.slicedFor !== null;
          return (
            <span key={item.id} className="slice-item" style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%` }}>
              <span className="slice-body" data-sliced={sliced} data-penalty={item.penalty} style={{ rotate: `${item.angle}deg` }}>
                {sliced ? (
                  <>
                    <span className="slice-half slice-half-up">{picture}</span>
                    <span className="slice-half slice-half-down">{picture}</span>
                  </>
                ) : (
                  picture
                )}
              </span>
              {sliced && (
                <strong className="slice-pop" data-penalty={item.penalty}>
                  {item.penalty ? '−1 감점' : '+1'}
                </strong>
              )}
            </span>
          );
        })}

        {/* 감점될 때마다 무대가 빨갛게 번쩍인다 */}
        {g.penalties > 0 && <div key={g.penalties} className="slice-hurt" />}

        <svg className="slice-trail" viewBox={`0 0 ${TRAIL_VIEW} ${TRAIL_VIEW * STAGE_RATIO}`} preserveAspectRatio="none">
          {g.trail.slice(1).map((point, i) => (
            <line
              key={point.at}
              x1={g.trail[i].x * TRAIL_VIEW}
              y1={g.trail[i].y * TRAIL_VIEW * STAGE_RATIO}
              x2={point.x * TRAIL_VIEW}
              y2={point.y * TRAIL_VIEW * STAGE_RATIO}
              strokeWidth={(TRAIL_WIDTH * (i + 1)) / g.trail.length}
            />
          ))}
        </svg>

        {status === 'ready' && (
          <div className="slice-cover stack">
            <p>커플템만 자르고, 트리·산타는 피하세요.</p>
            <button className="btn" onClick={start}>
              시작
            </button>
          </div>
        )}
        {status === 'done' && (
          <div className="slice-cover stack">
            <strong className="slice-final">{score}점</strong>
            <span className="muted">
              자른 커플템 {g.hits} · 감점 {g.penalties}
            </span>
            {!getPlayerId() && <JoinLine onJoined={send} label="입장하면 이 점수가 저장돼요" />}
            {error && <p className="error">{error}</p>}
            <button className="btn" onClick={start}>
              한 판 더
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
