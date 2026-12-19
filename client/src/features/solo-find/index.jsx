// G3 솔로 찾기 — 솔로 천국, 커플 지옥. 커플로 꽉 찬 장면에서 혼자인 사람 5명을 찾아 방어막을 씌우고, 다 찾으면 3·2·1 결투로 커플 자리에 총알 구멍을 낸다(duel.js).
// 점수는 틀린 횟수와 걸린 시간으로 깎는다. 장면은 판마다 무작위(scenes.js). 판정·점수는 game.js 의 순수 함수.
import { Fragment, useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../ui/Asset.jsx';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import { ChallengeEnd } from '../../ui/Challenge.jsx';
import Button from '../../components/Button/Button.jsx';
import Badge from '../../components/Badge/Badge.jsx';
import Hud, { mmss } from '../../components/Hud/Hud.jsx';
import Backdrop from './backdrops.jsx';
import { Solo, Couple, Ring, BulletHole } from './pixels.jsx';
import { duelPlan, primeGunfire, playGunfire, COUNTDOWN, COUNT_MS } from './duel.js';

// 결투 동안 무대를 가로지르는 모래 알갱이 — 높이(%) · 크기(px) · 시작 지연(ms) · 색. 고정값이라 매번 같은 바람이 분다.
const DUST = Array.from({ length: 28 }, (_, i) => ({
  top: (i * 37) % 100,
  size: i % 3 === 0 ? 8 : 4,
  delay: (i * 173) % 1200,
  color: i % 2 ? 'var(--px-tan-300)' : 'var(--px-brown-500)',
}));
import { SCENES } from './scenes.js';
import {
  TARGET_COUNT, HINT_PENALTY_SECONDS,
  hitTarget, toNormalized, gameStatus, elapsedSeconds, scoreFor, pickScene, pickHintTarget,
} from './game.js';
import './solo-find.css';
import HowToPlay from '../../ui/HowToPlay.jsx';
import { HOWTO } from './howto.js';

export const meta = { title: '솔로 찾기', order: 30 };

const GAME_ID = 'solo-find';
const TICK_MS = 1000;
const SHAKE_MS = 400;
const MISS_MARK_MS = 700;
const HINT_SHOW_MS = 2000;
const EDIT_RADIUS = 0.05;
const COORD_DIGITS = 3;
// 오답 흔들림: 4px 배수로 끊어 움직인다(DESIGN.md 11장 — 보간 없이 steps).
const SHAKE_FRAMES = [0, -8, 8, -4, 4, 0].map((px) => ({ transform: `translateX(${px}px)`, easing: 'steps(1, end)' }));
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const pct = (ratio) => `${ratio * 100}%`;
const spotStyle = (spot) => ({ left: pct(spot.x), top: pct(spot.y), width: pct(spot.r * 2) });
const round = (value) => Number(value.toFixed(COORD_DIGITS));

export default function SoloFind() {
  return (
    <HowToPlay {...HOWTO}>
      <SoloFindGame />
    </HowToPlay>
  );
}

// 좌표 찍기는 디자이너 도구라 운영 화면에는 숨긴다. 개발 서버이거나 주소가 #/solo-find?edit 일 때만 보인다.
// (운영에서 게임 중에 누르면 판이 초기화됐다 — 위험 스캔)
function showEditor() {
  return import.meta.env.DEV || new URLSearchParams(window.location.hash.split('?')[1] ?? '').has('edit');
}

function SoloFindGame() {
  const [game, setGame] = useState(() => ({ round: 0, scene: pickScene(SCENES.length, -1) }));
  const [editing, setEditing] = useState(false);

  const restart = () => setGame((g) => ({ round: g.round + 1, scene: pickScene(SCENES.length, g.scene) }));

  return (
    <section className="sf">
      {editing ? <EditMode /> : <Round key={game.round} scene={SCENES[game.scene]} onRestart={restart} />}
      {showEditor() && (
        <div className="sf-edit-toggle">
          <Button variant="secondary" onClick={() => setEditing((e) => !e)}>
            {editing ? '게임으로 돌아가기' : '좌표 찍기 (디자이너용)'}
          </Button>
        </div>
      )}
    </section>
  );
}

function Round({ scene, onRestart }) {
  const [found, setFound] = useState(() => new Set());
  const [missCount, setMissCount] = useState(0);
  const [gaveUp, setGaveUp] = useState(false);
  // 시계는 이 판이 화면에 뜬 때부터. 설명 창은 "시작하기"를 눌러야 게임을 띄우므로 설명 읽는 시간은 안 센다.
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [misses, setMisses] = useState([]); // 틀린 자리 ✕ 표시 [{ id, x, y }]
  const [hint, setHint] = useState(null); // 깜박이는 정답 인덱스
  const [hintUsed, setHintUsed] = useState(false);
  const [duel, setDuel] = useState(null); // 다 찾은 뒤 결투 단계: null · 'call'(카운트다운) · 'fire'(연사) · 'done'
  const [callText, setCallText] = useState(null); // 카운트다운 글자: '3' · '2' · '1'
  const [plan, setPlan] = useState(null);
  const sceneRef = useRef(null);
  const missId = useRef(0);
  const audioRef = useRef(null);

  const imageUrl = assetUrl(scene.image);
  const status = gameStatus({ foundCount: found.size, gaveUp });
  const playing = status === 'playing';
  const seconds = elapsedSeconds(startedAt, now, hintUsed);
  const score = scoreFor(status, missCount, seconds);
  // HUD SCORE = 지금 다 찾으면 받을 점수. 시간이 흐르고 오답이 쌓일수록 줄어든다. 끝나면 실제 점수.
  const hudScore = playing ? scoreFor('won', missCount, seconds) : score;
  const shooting = duel === 'fire' || duel === 'done';
  const ended = status === 'gaveUp' || duel === 'done';

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [playing]);

  // 다 찾으면 결투: 베이지 톤과 모래바람 속 3 · 2 · 1 → 총소리와 함께 커플 자리에 총알 구멍(소리와 함께) → 끝 화면. 포기하면 결투 없이 바로 끝 화면.
  useEffect(() => {
    if (status !== 'won') return undefined;
    const next = duelPlan(scene.decoys, window.matchMedia(REDUCED_MOTION).matches);
    setPlan(next);
    setDuel('call');
    setCallText(COUNTDOWN[0]);
    const timers = COUNTDOWN.slice(1).map((text, i) => setTimeout(() => setCallText(text), (i + 1) * COUNT_MS));
    timers.push(setTimeout(() => {
      setDuel('fire');
      setCallText(null);
      playGunfire(audioRef.current, next.delays);
    }, next.callMs));
    timers.push(setTimeout(() => setDuel('done'), next.totalMs));
    return () => timers.forEach(clearTimeout);
  }, [status, scene.decoys]);

  function find(index) {
    if (!playing || found.has(index)) return;
    // 마지막 한 명이면 시계를 그 순간에 멈춘다 (다음 틱까지 기다리지 않게).
    if (found.size + 1 >= TARGET_COUNT) {
      setNow(Date.now());
      audioRef.current = primeGunfire(); // 클릭 안에서 깨워야 소리가 난다
    }
    setFound((prev) => new Set(prev).add(index));
  }

  function miss(point) {
    setMissCount((n) => n + 1);
    if (!window.matchMedia(REDUCED_MOTION).matches) sceneRef.current.animate(SHAKE_FRAMES, { duration: SHAKE_MS });
    const id = missId.current++;
    setMisses((prev) => [...prev, { id, ...point }]);
    setTimeout(() => setMisses((prev) => prev.filter((m) => m.id !== id)), MISS_MARK_MS);
  }

  // 정답 버튼 밖을 누르면 여기로 온다. 버튼 가장자리처럼 원 안인데 버튼에 안 걸린 곳도 판정 함수로 다시 본다.
  function clickScene(event) {
    if (!playing) return;
    const point = toNormalized(event.clientX, event.clientY, sceneRef.current.getBoundingClientRect());
    const hit = hitTarget(scene.targets, point, scene.aspect);
    if (hit === null) miss(point);
    else find(hit);
  }

  function clickTarget(event, index) {
    event.stopPropagation();
    find(index);
  }

  function showHint() {
    const index = pickHintTarget(found, TARGET_COUNT);
    if (index === null) return;
    setHintUsed(true);
    setHint(index);
    setTimeout(() => setHint(null), HINT_SHOW_MS);
  }

  return (
    <>
      <Hud score={hudScore} seconds={seconds} timeKind="elapsed" hide={{ solo: true }} />

      <p className="sf-intro">
        <strong>{scene.title}</strong> · 혼자인 사람 {TARGET_COUNT}명을 찾아요
      </p>
      <p className="sf-stats">
        <span data-testid="miss-count">오답 {missCount}</span>
        {' · '}
        <span data-testid="found-count">찾은 사람 {found.size}/{TARGET_COUNT}</span>
      </p>

      <div
        ref={sceneRef}
        className={`sf-scene u-px-box${playing ? ' sf-playing' : ''}`}
        style={{ aspectRatio: scene.aspect }}
        data-testid="scene"
        aria-label={scene.title}
        onClick={clickScene}
      >
        <SceneArt scene={scene} imageUrl={imageUrl} shotDelays={shooting ? plan.delays : null} />
        {scene.targets.map((target, index) => {
          const isFound = found.has(index);
          const missed = !playing && !isFound;
          const classes = ['sf-target', isFound && 'sf-found', hint === index && 'sf-hint', missed && 'sf-missed'];
          return (
            <Fragment key={`${target.x}-${target.y}`}>
              {!imageUrl && <Person spot={target} solo seed={index} popped={isFound} />}
              <button
                type="button"
                aria-label="혼자인 사람"
                aria-pressed={isFound}
                className={classes.filter(Boolean).join(' ')}
                style={spotStyle(target)}
                onClick={(event) => clickTarget(event, index)}
              >
                {(isFound || hint === index || missed) && <Ring dashed={missed} shield={isFound} />}
              </button>
            </Fragment>
          );
        })}
        {misses.map((m) => (
          <span key={m.id} className="sf-miss" style={{ left: pct(m.x), top: pct(m.y) }} aria-hidden="true">
            ✕
          </span>
        ))}
        {duel && <div className="sf-western-tint" aria-hidden="true" />}
        {(duel === 'call' || duel === 'fire') && (
          <div className="sf-dust" aria-hidden="true">
            {DUST.map((d, i) => (
              <i key={i} style={{ top: `${d.top}%`, width: d.size, height: d.size, background: d.color, animationDelay: `-${d.delay}ms` }} />
            ))}
          </div>
        )}
        {shooting && scene.decoys.map((decoy, i) => (
          <span
            key={`hole-${decoy.x}-${decoy.y}`}
            className="sf-hole"
            style={{ left: pct(decoy.x), top: pct(decoy.y), animationDelay: `${plan.delays[i]}ms` }}
            aria-hidden="true"
          >
            <BulletHole />
          </span>
        ))}
        {duel === 'call' && callText && <p className="sf-duel-call" role="status">{callText}</p>}
      </div>

      {playing && (
        <div className="sf-tools">
          <Button variant="secondary" onClick={showHint} disabled={hintUsed}>
            {hintUsed ? '힌트 씀' : `힌트 (+${HINT_PENALTY_SECONDS}초)`}
          </Button>
          <Button variant="secondary" onClick={() => setGaveUp(true)}>
            포기하기
          </Button>
        </div>
      )}

      {ended && (
        <div className="sf-end">
          {status === 'won'
            ? <Badge size="m" variant="accent">CLEAR!</Badge>
            : <Badge size="m" variant="muted">아깝다</Badge>}
          <p className="sf-end-message">
            {status === 'won'
              ? `커플 ${scene.decoys.length}쌍을 지옥으로 보냈어요. 크리스마스를 탈환했어요.`
              : '눈사람도 한 번에는 못 쌓아요.'}
          </p>
          <p className="sf-end-stats">{endMessage(status, score, found.size, missCount, seconds)}</p>
          <div className="sf-end-actions">
            <SaveScoreButton gameId={GAME_ID} score={score} />
            <ChallengeEnd gameId={GAME_ID} title={HOWTO.title} score={score} />
            <Button variant="secondary" block onClick={onRestart}>
              다른 장면으로 다시
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

function endMessage(status, score, foundCount, missCount, seconds) {
  if (status === 'won') return `방어막 안 솔로 ${foundCount}명은 무사해요. ${mmss(seconds)} · 오답 ${missCount}번 · ${score}점`;
  return `포기했어요. ${foundCount}명 찾음 · 0점. 빨간 점선이 못 찾은 사람이에요.`;
}

// 배경 그림. 디자이너 그림이 있으면 그 그림(사람이 그려져 있다), 없으면 SVG 배경 + 도트 커플.
// shotDelays 가 있으면 결투 중이다 — 커플이 자기 차례(ms)에 사라진다.
function SceneArt({ scene, imageUrl, shotDelays = null }) {
  if (imageUrl) return <img className="sf-art" src={imageUrl} alt="" draggable={false} />;
  return (
    <>
      <Backdrop id={scene.id} />
      {scene.decoys.map((decoy, i) => (
        <Person key={`${decoy.x}-${decoy.y}`} spot={decoy} seed={i} shotDelay={shotDelays?.[i]} />
      ))}
    </>
  );
}

// solo 면 혼자인 사람, 아니면 커플. seed 로 옷 색이 달라진다. 정답 사람은 커플과 색이 겹치지 않게 seed 를 띄운다.
const SOLO_SEED_OFFSET = 1;
function Person({ spot, solo = false, seed, popped = false, shotDelay }) {
  const shot = shotDelay !== undefined;
  const classes = ['sf-person', popped && 'sf-pop', shot && 'sf-shot'].filter(Boolean).join(' ');
  const style = { left: pct(spot.x), top: pct(spot.y), ...(shot && { animationDelay: `${shotDelay}ms` }) };
  return (
    <span className={classes} style={style} aria-hidden="true">
      {solo ? <Solo seed={seed + SOLO_SEED_OFFSET} /> : <Couple seed={seed} />}
    </span>
  );
}

// 디자이너 그림 위에 정답 좌표를 찍는 화면. 누른 자리를 0~1 좌표로 목록·console 에 남긴다.
function EditMode() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [radius, setRadius] = useState(EDIT_RADIUS);
  const [spots, setSpots] = useState([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(null);
  const sceneRef = useRef(null);

  const scene = SCENES[sceneIndex];
  const imageUrl = assetUrl(scene.image);
  const text = `targets: [\n${spots.map((s) => `  { x: ${s.x}, y: ${s.y}, r: ${s.r} },`).join('\n')}\n],`;

  function chooseScene(event) {
    setSceneIndex(Number(event.target.value));
    setSpots([]);
  }

  function mark(event) {
    const point = toNormalized(event.clientX, event.clientY, sceneRef.current.getBoundingClientRect());
    const spot = { x: round(point.x), y: round(point.y), r: radius };
    console.log(`[solo-find ${scene.id}]`, JSON.stringify(spot));
    setSpots((prev) => [...prev, spot]);
    setCopied(false);
  }

  function copy() {
    setError(null);
    // http 로 폰에서 열면 clipboard 가 없다 (보안 컨텍스트 아님).
    if (!navigator.clipboard) {
      setError('이 주소에서는 복사가 안 돼요. 위 글자를 직접 선택해 복사하세요.');
      return;
    }
    navigator.clipboard.writeText(text).then(() => setCopied(true), (e) => setError(`복사 실패: ${e.message}`));
  }

  return (
    <>
      <p className="sf-intro">
        <strong>좌표 찍기</strong> · 혼자인 사람 가운데를 누르면 좌표가 아래에 쌓여요. 다 찍으면 복사해 <code>scenes.js</code> 의 targets 에 붙여요.
      </p>
      <div className="sf-edit-bar">
        <select value={sceneIndex} onChange={chooseScene} aria-label="장면">
          {SCENES.map((s, i) => (
            <option key={s.id} value={i}>
              {s.title} ({s.image}{assetUrl(s.image) ? '' : ' 없음'})
            </option>
          ))}
        </select>
        <label>
          반지름{' '}
          <input type="number" min="0.02" max="0.12" step="0.005" value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
        </label>
      </div>
      <div ref={sceneRef} className="sf-scene sf-editing" style={{ aspectRatio: scene.aspect }} onClick={mark}>
        <SceneArt scene={scene} imageUrl={imageUrl} />
        {!imageUrl && scene.targets.map((t, i) => <Person key={`${t.x}-${t.y}`} spot={t} solo seed={i} />)}
        {scene.targets.map((t) => (
          <span key={`now-${t.x}-${t.y}`} className="sf-ring sf-ring-current" style={spotStyle(t)}><Ring /></span>
        ))}
        {spots.map((s, i) => (
          <span key={`${s.x}-${s.y}-${i}`} className="sf-ring sf-ring-new" style={spotStyle(s)}>
            <Ring dashed />
            <span className="sf-ring-number">{i + 1}</span>
          </span>
        ))}
      </div>
      <p className="sf-edit-legend">파란 실선 = 지금 정답 · 빨간 점선 = 새로 찍은 자리</p>
      <pre className="sf-edit-output u-px-box">{text}</pre>
      <div className="sf-end-actions">
        <Button onClick={copy} disabled={spots.length === 0}>
          {copied ? '복사했어요' : '복사'}
        </Button>
        <Button variant="secondary" onClick={() => setSpots((prev) => prev.slice(0, -1))} disabled={spots.length === 0}>
          마지막 지우기
        </Button>
        <Button variant="secondary" onClick={() => setSpots([])} disabled={spots.length === 0}>
          모두 지우기
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
