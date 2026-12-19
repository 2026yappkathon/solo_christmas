// G1 커플 잡기 — 3×3 굴뚝에서 튀어나오는 커플을 친다. 30초. 산타·솔로 친구를 치면 감점.
// 잡을 건 커플 하나뿐이라 헷갈리지 않는다. 맞은 커플은 절규하는 표정(couple_hit)으로 바뀐다.
// 그림은 DESIGN.md 6장 규칙의 도트 PNG (1도트 = 1px 원본, 화면 2배). 파일 이름은 13.4 snake_case.
// 점수 = 커플을 잡을 때마다 콤보 점수(1~5콤보 1점, 6~10콤보 2점 …) − 감점 (0 미만이면 0). 커플을 놓치거나 감점이면 콤보가 끊긴다.
// 끝나면 점수를 먼저 보여 주고, SaveScoreButton 을 누르면 저장 → 공통 결과 화면.
import { useCallback, useEffect, useRef, useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import Hud from '../../components/Hud/Hud.jsx';
import HowToPlay, { useStartedFromHowTo } from '../../ui/HowToPlay.jsx';
import { GrudgeBubble, GrudgePicker, GrudgeResult, currentGrudge } from '../../ui/Grudge.jsx';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import TargetGuide from '../../ui/TargetGuide.jsx';
import { getPlayerId } from '../../ui/player.js';
import { HOWTO } from './howto.js';
import './style.css';

export const meta = { title: '커플 잡기', order: 10 };

const GAME_ID = 'couple-catch';
// 시작 전 화면의 그림 안내
const GUIDE = {
  hit: { label: '잡기', pictures: [{ name: 'couple-catch/couple', fallback: '💑', width: 80 }] },
  avoid: { label: '피하기', pictures: [{ name: 'couple-catch/santa', fallback: '🎅', width: 64 }, { name: 'couple-catch/solo_friend', fallback: '🧍', width: 64 }] },
};
const DURATION_MS = 30_000;
const HOLES = 9;
const PENALTY_CHANCE = 0.25;
const HIT_SHOW_MS = 450;
const JOLT_MS = 300;
const SWING_MS = 300; // 망치가 보이는 시간 (들기 → 내려치기 → 멈춤)
const COMBO_STEP = 5; // 콤보 5개마다 커플 하나의 점수가 1점씩 오른다
const FX_SIZE = 32; // 16도트 × 2배

const comboPoints = (combo) => Math.ceil(combo / COMBO_STEP);

// 그림 이름은 client/src/assets/README.md 의 couple-catch/ 표와 같다
// size = 원본 도트 폭 × 2배 (px)
const TARGETS = [{ name: 'couple', fallback: '💑', alt: '커플', size: 80 }];
const PENALTIES = [
  { name: 'santa', fallback: '🎅', alt: '산타', points: -1, size: 64 },
  { name: 'solo_friend', fallback: '🧍', alt: '솔로 친구', points: -1, size: 64 },
];

// 시간이 지날수록 더 자주, 더 짧게 나온다 (30초에 커플 40마리 안팎)
function pace(elapsed) {
  const t = elapsed / DURATION_MS;
  return { spawnEvery: 750 - 350 * t, stayFor: 1000 - 400 * t };
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// 굴뚝 뒤에서 올라오는 캐릭터. cc-pit 이 굴뚝 입구 위를 잘라서 아래쪽이 굴뚝에 가려 보인다.
function Sprite({ item, hit }) {
  const hitName = `couple-catch/${item.name}_hit`;
  const body = hit && assetUrl(hitName) ? hitName : `couple-catch/${item.name}`;
  return (
    <span className="cc-pit">
      <Asset name={body} fallback={item.fallback} size={item.size} alt={item.alt} className="cc-sprite is-pixel" style={{ height: 'auto' }} />
    </span>
  );
}

// 잘 잡으면 노란 별 + 노란 +점수, 감점이면 빨간 X + 빨간 −1 + 흔들림. 둘이 한눈에 달라 보이게 한다.
// 잘 잡았을 때 사방으로 튀는 도트 조각 8개 (이동 거리 px)
const SPARKS = [[0, -40], [28, -28], [40, 0], [28, 28], [0, 40], [-28, 28], [-40, 0], [-28, -28]];

function HitFx({ points }) {
  const bad = points < 0;
  return (
    <>
      {bad ? (
        <Asset name="couple-catch/miss_mark" fallback="❌" size={FX_SIZE} className="cc-fx is-pixel" />
      ) : (
        <Asset name="couple-catch/hit_effect" fallback="💥" size={FX_SIZE} className="cc-fx is-pixel" />
      )}
      <span className="cc-float">{bad ? `−${-points}` : `+${points}`}</span>
      {!bad && SPARKS.map(([dx, dy], i) => <span key={i} className="cc-spark" style={{ '--dx': `${dx}px`, '--dy': `${dy}px` }} />)}
    </>
  );
}

export default function CoupleCatch() {
  return (
    <HowToPlay {...HOWTO} extra={<><TargetGuide {...GUIDE} /><GrudgePicker /></>}>
      <CoupleCatchGame />
    </HowToPlay>
  );
}

function CoupleCatchGame() {
  // 설명 창의 시작하기로 들어왔으면 바로 시작한다 (시작 버튼을 두 번 누르지 않게).
  const startedFromHowTo = useStartedFromHowTo();
  const [phase, setPhase] = useState(startedFromHowTo ? 'playing' : 'ready'); // ready · playing · done
  const [grudge] = useState(currentGrudge); // 커플 머리 위 말풍선에 붙는 열받는 말
  const [caught, setCaught] = useState(0); // 이번 판에 잡은 커플 수
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION_MS);
  const [holes, setHoles] = useState(() => Array(HOLES).fill(null));
  const [lastHit, setLastHit] = useState({ n: 0, bad: false }); // 점수 깜빡임을 매번 다시 틀기 위한 번호
  const [jolt, setJolt] = useState(false);
  const [combo, setCombo] = useState(0); // 연속으로 잡은 커플 수 (화면용. 계산은 comboRef)
  const [swing, setSwing] = useState(null); // 탭한 자리에서 휘두르는 망치 { n, x, y }
  const sceneRef = useRef(null);
  const timers = useRef(new Set());
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const holesRef = useRef(holes);
  holesRef.current = holes;

  const later = useCallback((fn, ms) => {
    const id = setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  }, []);

  const changeCombo = useCallback((next) => {
    comboRef.current = next;
    setCombo(next);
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
        later(() => {
          const h = holesRef.current[at];
          if (h?.key !== key || h.hit) return; // 이미 맞은 칸은 whack 이 치운다
          if (!(item.points < 0)) changeCombo(0); // 커플을 놓치면 콤보가 끊긴다
          setHoles((cur) => cur.map((x, i) => (i === at && x?.key === key ? null : x)));
        }, stayFor);
      }
      later(spawn, spawnEvery);
    };
    spawn();

    return () => {
      clearInterval(tick);
      clearAll();
    };
  }, [phase, later, clearAll, changeCombo]);

  function start() {
    setCaught(0);
    scoreRef.current = 0;
    setScore(0);
    changeCombo(0);
    setTimeLeft(DURATION_MS);
    setHoles(Array(HOLES).fill(null));
    setPhase('playing');
  }

  // 어디를 눌러도 그 자리에서 망치를 휘두른다 (폰에는 커서가 없어서 화면에 직접 그린다)
  function swingAt(event) {
    if (phase !== 'playing') return;
    const box = sceneRef.current.getBoundingClientRect();
    const n = (swing?.n ?? 0) + 1;
    setSwing({ n, x: Math.round(event.clientX - box.left), y: Math.round(event.clientY - box.top) });
    later(() => setSwing((cur) => (cur?.n === n ? null : cur)), SWING_MS);
  }

  function whack(index) {
    const h = holes[index];
    if (phase !== 'playing' || !h || h.hit) return;
    const bad = h.item.points < 0;
    changeCombo(bad ? 0 : comboRef.current + 1);
    const points = bad ? h.item.points : comboPoints(comboRef.current);
    scoreRef.current = Math.max(0, scoreRef.current + points);
    setScore(scoreRef.current);
    if (!bad) setCaught((n) => n + 1);
    setLastHit((prev) => ({ n: prev.n + 1, bad }));
    setJolt(bad ? 'bad' : 'good');
    later(() => setJolt(false), JOLT_MS);
    setHoles((cur) => cur.map((x, i) => (i === index ? { ...x, hit: true, points } : x)));
    later(() => setHoles((cur) => cur.map((x, i) => (i === index && x?.key === h.key ? null : x))), HIT_SHOW_MS);
  }

  const bg = assetUrl('couple-catch/bg');
  const sceneStyle = bg ? { backgroundImage: `url(${bg})` } : undefined;

  return (
    <section className="stack">
      <Hud score={score} seconds={Math.ceil(timeLeft / 1000)} hide={{ solo: true }} />
      <div ref={sceneRef} className={`cc${bg ? ' is-pixel' : ''}${phase === 'playing' ? ' is-playing' : ''}`} style={sceneStyle}>

      {/* 감점이면 하늘이 빨갛게 두 번 깜빡 (굴뚝·캐릭터는 그 위에 그대로 보인다) */}
      {jolt === 'bad' && <div key={lastHit.n} className="cc-flash" />}
      {combo >= 2 && <div key={`c${combo}`} className="cc-combo">{combo} COMBO</div>}

      <div className={`cc-grid${jolt === 'bad' ? ' cc-jolt' : jolt === 'good' ? ' cc-thud' : ''}`} onPointerDown={swingAt}>
        {holes.map((h, i) => (
          <button
            key={i}
            type="button"
            className={`cc-hole${h?.hit ? (h.item.points < 0 ? ' cc-hit cc-bad' : ' cc-hit cc-good') : ''}`}
            onPointerDown={() => whack(i)}
            aria-label={h ? h.item.alt : '빈 굴뚝'}
          >
            {h && <Sprite item={h.item} hit={h.hit} />}
            {h?.item.name === 'couple' && <GrudgeBubble text={grudge} broken={h.hit} />}
            {/* 굴뚝은 캐릭터 앞에 그린다. 그림이 없을 때의 🎁 자리표시는 캐릭터와 겹치므로 빈 구멍에만 */}
            {(!h || assetUrl('couple-catch/hole')) && (
              <Asset name="couple-catch/hole" fallback="🎁" size={64} className="cc-chimney is-pixel" style={{ height: 'auto' }} />
            )}
            {h?.hit && <HitFx points={h.points} />}
          </button>
        ))}
      </div>

      {swing && (
        <Asset
          key={swing.n}
          name="couple-catch/hammer"
          fallback="🔨"
          size={64}
          className="cc-hammer is-pixel"
          // 9시 방향으로 누웠을 때 망치 머리(그림 32,16)가 탭한 자리에 오도록, 축(손잡이 끝 32,61)을 오른쪽 45px 에 둔다
          style={{ left: swing.x + 13, top: swing.y - 61 }}
        />
      )}

      {phase === 'ready' && (
        <div className="cc-overlay">
          <h1>커플 잡기</h1>
          <p className="cc-legend">
            <span>잡기 +1 (5콤보마다 1점씩 더)</span>
            {TARGETS.map((t) => <Asset key={t.name} name={`couple-catch/${t.name}`} fallback={t.fallback} size={32} alt={t.alt} className="is-pixel" />)}
          </p>
          <p className="cc-legend">
            <span>감점 −1</span>
            {PENALTIES.map((t) => <Asset key={t.name} name={`couple-catch/${t.name}`} fallback={t.fallback} size={32} alt={t.alt} className="is-pixel" />)}
          </p>
          <Button onClick={start}>시작</Button>
        </div>
      )}

      {phase === 'done' && (
        <div className="cc-overlay cc-done">
          <h1>끝!</h1>
          <p className="cc-final">{score}점</p>
          <GrudgeResult text={grudge} count={caught} />
          {!getPlayerId() && <p>닉네임을 정하면 이 점수가 저장돼요.</p>}
          <SaveScoreButton gameId={GAME_ID} score={score} />
        </div>
      )}
      </div>
    </section>
  );
}
