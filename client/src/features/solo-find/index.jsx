// G3 솔로 찾기 — 커플로 꽉 찬 장면에서 혼자인 사람 5명을 60초 안에 찾는다. 점수 = 다 찾았을 때 남은 초.
// 장면은 판마다 무작위(scenes.js), 틀리게 누르면 기회 −1. 판정은 game.js 의 순수 함수.
import { Fragment, useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../ui/Asset.jsx';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import Backdrop from './backdrops.jsx';
import { SCENES } from './scenes.js';
import {
  GAME_SECONDS, TARGET_COUNT, LIVES, HINT_PENALTY_SECONDS,
  hitTarget, toNormalized, gameStatus, scoreFor, pickScene, pickHintTarget,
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
const LOW_TIME_SECONDS = 10;
const FOUND_EMOJI = '👋';
const EDIT_RADIUS = 0.05;
const COORD_DIGITS = 3;
const SHAKE_FRAMES = [0, -10, 10, -7, 7, -3, 0].map((px) => ({ transform: `translateX(${px}px)` }));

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

function SoloFindGame() {
  const [game, setGame] = useState(() => ({ round: 0, scene: pickScene(SCENES.length, -1) }));
  const [editing, setEditing] = useState(false);

  const restart = () => setGame((g) => ({ round: g.round + 1, scene: pickScene(SCENES.length, g.scene) }));

  return (
    <section className="sf">
      {editing ? <EditMode /> : <Round key={game.round} scene={SCENES[game.scene]} onRestart={restart} />}
      <button type="button" className="sf-edit-toggle" onClick={() => setEditing((e) => !e)}>
        {editing ? '게임으로 돌아가기' : '좌표 찍기 (디자이너용)'}
      </button>
    </section>
  );
}

function Round({ scene, onRestart }) {
  const [found, setFound] = useState(() => new Set());
  const [lives, setLives] = useState(LIVES);
  const [secondsLeft, setSecondsLeft] = useState(GAME_SECONDS);
  const [misses, setMisses] = useState([]); // 틀린 자리 ✕ 표시 [{ id, x, y }]
  const [hint, setHint] = useState(null); // 깜박이는 정답 인덱스
  const [hintUsed, setHintUsed] = useState(false);
  const sceneRef = useRef(null);
  const missId = useRef(0);

  const imageUrl = assetUrl(scene.image);
  const status = gameStatus({ foundCount: found.size, lives, secondsLeft });
  const playing = status === 'playing';
  const score = scoreFor(status, secondsLeft);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), TICK_MS);
    return () => clearInterval(timer);
  }, [playing]);

  function find(index) {
    if (!playing || found.has(index)) return;
    setFound((prev) => new Set(prev).add(index));
  }

  function miss(point) {
    setLives((l) => l - 1);
    sceneRef.current.animate(SHAKE_FRAMES, { duration: SHAKE_MS });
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
    setSecondsLeft((s) => s - HINT_PENALTY_SECONDS);
    setHint(index);
    setTimeout(() => setHint(null), HINT_SHOW_MS);
  }

  const timeLeft = Math.max(secondsLeft, 0);
  const hintDisabled = !playing || hintUsed || secondsLeft <= HINT_PENALTY_SECONDS;

  return (
    <>
      <p className="sf-intro">
        <strong>{scene.title}</strong> · 커플 사이에 숨은 <strong>혼자인 사람 {TARGET_COUNT}명</strong>을 찾아요
      </p>

      <div className="sf-hud">
        <span className="sf-lives" data-testid="lives" aria-label={`남은 기회 ${Math.max(lives, 0)}`}>
          {Array.from({ length: LIVES }, (_, i) => (i < lives ? '❤️' : '🤍')).join('')}
        </span>
        <span data-testid="found-count">
          찾은 사람 <strong>{found.size}/{TARGET_COUNT}</strong>
        </span>
        <button type="button" className="sf-hint-button" onClick={showHint} disabled={hintDisabled}>
          {hintUsed ? '힌트 씀' : `힌트 (−${HINT_PENALTY_SECONDS}초)`}
        </button>
      </div>

      <div className="sf-time">
        <div
          className="sf-timebar"
          role="progressbar"
          aria-label="남은 시간"
          aria-valuemin={0}
          aria-valuemax={GAME_SECONDS}
          aria-valuenow={timeLeft}
        >
          <div className={`sf-timefill${timeLeft <= LOW_TIME_SECONDS ? ' sf-low' : ''}`} style={{ width: pct(timeLeft / GAME_SECONDS) }} />
        </div>
        <span>
          <span data-testid="seconds-left">{timeLeft}</span>초
        </span>
      </div>

      <div
        ref={sceneRef}
        className={`sf-scene${playing ? ' sf-playing' : ''}`}
        style={{ aspectRatio: scene.aspect }}
        data-testid="scene"
        aria-label={scene.title}
        onClick={clickScene}
      >
        <SceneArt scene={scene} imageUrl={imageUrl} />
        {scene.targets.map((target, index) => {
          const isFound = found.has(index);
          const classes = ['sf-target', isFound && 'sf-found', hint === index && 'sf-hint', !playing && !isFound && 'sf-missed'];
          return (
            <Fragment key={`${target.x}-${target.y}`}>
              {!imageUrl && <Person spot={target} emoji={isFound ? FOUND_EMOJI : target.emoji} popped={isFound} />}
              <button
                type="button"
                aria-label="혼자인 사람"
                aria-pressed={isFound}
                className={classes.filter(Boolean).join(' ')}
                style={spotStyle(target)}
                onClick={(event) => clickTarget(event, index)}
              >
                {isFound && imageUrl && <span className="sf-wave">{FOUND_EMOJI}</span>}
              </button>
            </Fragment>
          );
        })}
        {misses.map((m) => (
          <span key={m.id} className="sf-miss" style={{ left: pct(m.x), top: pct(m.y) }} aria-hidden="true">
            ✕
          </span>
        ))}
      </div>

      {!playing && (
        <div className="sf-end">
          <p className="sf-end-message">{endMessage(status, score, found.size)}</p>
          <div className="sf-end-actions">
            <SaveScoreButton gameId={GAME_ID} score={score} />
            <button type="button" onClick={onRestart}>
              다른 장면으로 다시
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function endMessage(status, score, foundCount) {
  if (status === 'won') return `다 찾았어요! ${score}점`;
  const reason = status === 'dead' ? '기회를 다 썼어요' : '시간 끝!';
  return `${reason} ${foundCount}명 찾음 · 0점 — 못 찾은 사람은 점선 동그라미`;
}

// 배경 그림. 디자이너 그림이 있으면 그 그림(사람이 그려져 있다), 없으면 SVG 배경 + 커플 이모지.
function SceneArt({ scene, imageUrl }) {
  if (imageUrl) return <img className="sf-art" src={imageUrl} alt="" draggable={false} />;
  return (
    <>
      <Backdrop id={scene.id} />
      {scene.decoys.map((decoy) => <Person key={`${decoy.x}-${decoy.y}`} spot={decoy} emoji={decoy.emoji} />)}
    </>
  );
}

function Person({ spot, emoji, popped = false }) {
  return (
    <span className={`sf-person${popped ? ' sf-pop' : ''}`} style={{ left: pct(spot.x), top: pct(spot.y) }} aria-hidden="true">
      {emoji}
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
        {!imageUrl && scene.targets.map((t) => <Person key={`${t.x}-${t.y}`} spot={t} emoji={t.emoji} />)}
        {scene.targets.map((t) => <span key={`now-${t.x}-${t.y}`} className="sf-ring sf-ring-current" style={spotStyle(t)} />)}
        {spots.map((s, i) => (
          <span key={`${s.x}-${s.y}-${i}`} className="sf-ring sf-ring-new" style={spotStyle(s)}>
            {i + 1}
          </span>
        ))}
      </div>
      <p className="sf-edit-legend">파란 실선 = 지금 정답 · 빨간 점선 = 새로 찍은 자리</p>
      <pre className="sf-edit-output">{text}</pre>
      <div className="sf-end-actions">
        <button type="button" onClick={copy} disabled={spots.length === 0}>
          {copied ? '복사했어요' : '복사'}
        </button>
        <button type="button" onClick={() => setSpots((prev) => prev.slice(0, -1))} disabled={spots.length === 0}>
          마지막 지우기
        </button>
        <button type="button" onClick={() => setSpots([])} disabled={spots.length === 0}>
          모두 지우기
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </>
  );
}
