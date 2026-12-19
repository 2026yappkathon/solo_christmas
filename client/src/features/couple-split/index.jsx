// G4 커플 갈라놓기 — 세 줄로 내려오는 커플 사이로 달려가 갈라놓는다. 솔로는 피한다. 35초.
// 솔로와 안 부딪히고 버틸수록 빨라지고, 부딪히면 처음 속도로 돌아간다. 규칙은 game.js.
import { useEffect, useRef, useState } from 'react';
import Asset from '../../ui/Asset.jsx';
import Button from '../../components/Button/Button.jsx';
import Hud from '../../components/Hud/Hud.jsx';
import HowToPlay, { useStartedFromHowTo } from '../../ui/HowToPlay.jsx';
import { GrudgeBubble, GrudgePicker, GrudgeResult, currentGrudge } from '../../ui/Grudge.jsx';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import TargetGuide from '../../ui/TargetGuide.jsx';
import { getPlayerId } from '../../ui/player.js';
import '../../ui/ui.css';
import './couple-split.css';
import {
  COUPLE_POINTS, GAME_SECONDS, LANES, RUNNER_Y, SOLO_PENALTY, SPEED_LEVELS,
  buildRows, finalScore, hitItem, isGone, moveLane, spawnRow, speedAt, speedLevel, stepItem, touches,
} from './game.js';
import { HOWTO } from './howto.js';

export const meta = { title: '커플 갈라놓기', order: 40 };

const GAME_ID = 'couple-split';
// 시작 전 화면의 그림 안내
const GUIDE = {
  hit: { label: '갈라놓기', pictures: [{ name: 'couple-split/man', fallback: '👨', width: 40 }, { name: 'couple-split/woman', fallback: '👩', width: 40 }] },
  avoid: { label: '피하기', pictures: [{ name: 'couple-split/solo', fallback: '🧍', width: 48 }] },
};
const MAX_FRAME = 0.05; // 탭이 잠깐 멈췄다 돌아와도 순간이동하지 않게
const LANE_NAMES = ['왼쪽 줄', '가운데 줄', '오른쪽 줄'];
const KEY_MOVES = { ArrowLeft: -1, ArrowRight: 1 };
const DASH = 48; // 줄 사이 점선 한 칸 (couple-split.css 와 같다)
const ROAD_STEP = 4; // 길이 흐르는 도트 단위
const laneCenter = (lane) => `${((lane + 0.5) / LANES) * 100}%`;

const newGame = () => ({ rows: buildRows(), spawned: 0, items: [], elapsed: 0, ran: 0, cleanFor: 0, lane: 1, couples: 0, solos: 0 });

// 도트 원본 1px = 화면 2px. 세로는 그림 비율을 따른다.
function Pixel({ name, fallback, width, className = '' }) {
  return <Asset name={`couple-split/${name}`} fallback={fallback} size={width} className={`is-pixel ${className}`} style={{ height: 'auto' }} />;
}

function Couple({ hit, grudge }) {
  return (
    <span className={`split-couple${hit ? ' is-split' : ''}`}>
      <GrudgeBubble text={grudge} broken={hit} />
      <Pixel name={hit ? 'man_hit' : 'man'} fallback="👨" width={40} className="split-man" />
      <Pixel name={hit ? 'woman_hit' : 'woman'} fallback="👩" width={40} className="split-woman" />
      {hit ? (
        <>
          <Pixel name="heart_left" fallback="💔" width={16} className="split-heart-left" />
          <Pixel name="heart_right" fallback="" width={16} className="split-heart-right" />
        </>
      ) : (
        <Pixel name="heart" fallback="❤️" width={32} className="split-heart" />
      )}
    </span>
  );
}

function Solo({ hit }) {
  return hit ? <Pixel name="solo_hit" fallback="😭" width={80} className="split-cry" /> : <Pixel name="solo" fallback="🧍" width={48} />;
}

export default function CoupleSplit() {
  return (
    <HowToPlay {...HOWTO} extra={<><TargetGuide {...GUIDE} /><GrudgePicker /></>}>
      <CoupleSplitGame />
    </HowToPlay>
  );
}

function CoupleSplitGame() {
  const startedFromHowTo = useStartedFromHowTo();
  const [status, setStatus] = useState(startedFromHowTo ? 'playing' : 'ready'); // ready · playing · done
  const [grudge] = useState(currentGrudge); // 커플 머리 위 말풍선에 붙는 열받는 말
  const [, setFrame] = useState(0);
  const game = useRef(null);
  const stage = useRef(null);
  game.current ??= newGame();
  const g = game.current;

  useEffect(() => {
    if (status !== 'playing') return;
    let last = performance.now();
    let raf = requestAnimationFrame(function loop(now) {
      const dt = Math.min((now - last) / 1000, MAX_FRAME);
      last = now;
      const cur = game.current;
      const moved = speedAt(cur.cleanFor) * dt;
      cur.elapsed += dt;
      cur.cleanFor += dt;
      cur.ran += moved;
      while (cur.spawned < cur.rows.length && cur.ran >= cur.rows[cur.spawned].at) {
        cur.items.push(...spawnRow(cur.rows[cur.spawned], cur.spawned));
        cur.spawned += 1;
      }
      cur.items = cur.items
        .map((item) => stepItem(item, dt, moved))
        .filter((item) => !isGone(item))
        .map((item) => {
          if (!touches(item, cur.lane)) return item;
          if (item.kind === 'couple') cur.couples += 1;
          else {
            cur.solos += 1;
            cur.cleanFor = 0;
          }
          return hitItem(item);
        });
      const allPassed = cur.spawned === cur.rows.length && cur.items.length === 0;
      if (cur.elapsed >= GAME_SECONDS || allPassed) {
        cur.items = [];
        setStatus('done');
        return;
      }
      setFrame((n) => n + 1);
      raf = requestAnimationFrame(loop);
    });
    const onKey = (event) => {
      const by = KEY_MOVES[event.key];
      if (!by) return;
      event.preventDefault();
      game.current.lane = moveLane(game.current.lane, by);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [status]);

  function start() {
    game.current = newGame();
    setStatus('playing');
  }

  const playing = status === 'playing';
  const level = speedLevel(g.cleanFor);
  const road = Math.floor((g.ran * (stage.current?.clientHeight ?? 0)) / ROAD_STEP) * ROAD_STEP % DASH;
  const score = finalScore(g.couples, g.solos);

  return (
    <section className={`stack split${playing ? ' is-playing' : ''}`}>
      <Hud score={score} seconds={Math.ceil(GAME_SECONDS - g.elapsed)} hide={{ solo: true }} />
      <div ref={stage} className="split-stage u-px-box" style={{ '--road': `${road}px` }}>
        {Array.from({ length: LANES }, (_, lane) => (
          <button
            key={lane}
            type="button"
            className="split-lane"
            aria-label={LANE_NAMES[lane]}
            disabled={!playing}
            onPointerDown={() => { g.lane = lane; }}
          />
        ))}

        {playing && (
          <span className="split-at split-runner" style={{ left: laneCenter(g.lane), top: `${RUNNER_Y * 100}%` }}>
            {/* 부딪힐 때마다 key 가 바뀌어 깜빡임이 다시 시작한다 */}
            <span key={g.solos} className={g.solos > 0 ? 'split-ouch' : ''}>
              <span className="split-run">
                <Pixel name="runner_1" fallback="🏃" width={48} />
                <Pixel name="runner_2" fallback="" width={48} />
              </span>
            </span>
          </span>
        )}

        {/* 단계가 바뀔 때마다 key 가 바뀌어 한 번 튄다 */}
        {playing && <strong key={level} className={`split-speed${level === SPEED_LEVELS ? ' is-max' : ''}`}>속도 {level}</strong>}

        {g.items.map((item) => {
          const hit = item.hitFor !== null;
          const couple = item.kind === 'couple';
          return (
            <span key={item.id} className="split-at" data-kind={item.kind} data-hit={hit} style={{ left: laneCenter(item.lane), top: `${item.y * 100}%` }}>
              {couple ? <Couple hit={hit} grudge={grudge} /> : <Solo hit={hit} />}
              {hit && (
                <strong className={`split-pop${couple ? '' : ' is-bad'}`}>{couple ? `+${COUPLE_POINTS}` : `−${SOLO_PENALTY}`}</strong>
              )}
            </span>
          );
        })}

        {playing && g.solos > 0 && <div key={g.solos} className="split-hurt" />}

        {status === 'ready' && (
          <div className="split-cover stack">
            <p>커플은 갈라놓고, 솔로는 피하세요.</p>
            <Button onClick={start}>시작</Button>
          </div>
        )}
        {status === 'done' && (
          <div className="split-cover split-done stack">
            <strong className="split-final">{score}점</strong>
            <span className="muted">갈라놓은 커플 {g.couples}쌍 · 울린 솔로 {g.solos}명</span>
            <GrudgeResult text={grudge} count={g.couples} />
            {!getPlayerId() && <p>닉네임을 정하면 이 점수가 저장돼요.</p>}
            <SaveScoreButton gameId={GAME_ID} score={score} />
          </div>
        )}
      </div>
    </section>
  );
}
