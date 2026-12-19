// G5 산타 배달지 찾기 — 시군구 실제 경계 지도에서 정답 지역을 눌러 맞힌다.
// 지도 위에는 글자를 쓰지 않는다 (누를 곳을 가리지 않게). 이름·거리는 위쪽 한 줄과 시도 기록 목록에만 나온다.
import { useEffect, useRef, useState } from 'react';
import Asset from '../../ui/Asset.jsx';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import { byDistance, distanceColor, formatElapsed, scoreFor } from './game.js';
import { buildMap, distanceKm } from './map-data.js';
import { INITIAL_VIEW, MAX_ZOOM, MIN_ZOOM, clampView, zoomAt } from './zoom.js';
import './santa-map.css';
import HowToPlay from '../../ui/HowToPlay.jsx';
import { HOWTO } from './howto.js';

export const meta = { title: '산타 배달지', order: 50 };

const GAME_ID = 'santa-map';
const ZOOM_STEP = 1.6;
const WHEEL_ZOOM_STEP = 1.2;
// 이만큼 넘게 움직이면 지도 이동으로 보고 클릭(시도)으로 치지 않는다.
const DRAG_THRESHOLD_PX = 6;
const TICK_MS = 1000;

export default function SantaMap() {
  return (
    <HowToPlay {...HOWTO}>
      <SantaMapGame />
    </HowToPlay>
  );
}

function SantaMapGame() {
  const [map, setMap] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 경계 데이터(약 100KB)는 이 화면에 들어올 때만 따로 받는다 (다른 게임 첫 화면을 무겁게 하지 않게).
    // 원본을 scripts/simplify-map.mjs 로 단순하게 만든 파일이다.
    import('./municipalities-2018.simple.topo.json')
      .then((mod) => setMap(buildMap(mod.default)))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">지도를 불러오지 못했어요: {error}</p>;
  if (!map) return <p className="sm-loading">지도를 펴는 중…</p>;
  return <Game map={map} />;
}

function Game({ map }) {
  const [answer] = useState(() => map.regions[Math.floor(Math.random() * map.regions.length)]);
  const [guesses, setGuesses] = useState([]); // [{ code, label, km }]
  const [status, setStatus] = useState('playing'); // playing · won · gaveUp
  // 시간은 지도가 뜬 순간부터 잰다 (설명 창 "시작하기" 뒤에 이 화면이 마운트된다).
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [endedAt, setEndedAt] = useState(null);
  const [hoverCode, setHoverCode] = useState(null);
  const [view, setView] = useState(INITIAL_VIEW);
  const svgRef = useRef(null);
  const drag = useRef(null); // { pointerId, startX, startY, from, moved, active }

  const attempts = guesses.length;
  const seconds = Math.floor(((endedAt ?? now) - startedAt) / 1000);
  const score = scoreFor(attempts, seconds, status === 'won');
  const { width, height } = map;
  const regionByCode = (code) => map.regions.find((r) => r.code === code);
  const guessOf = (code) => guesses.find((g) => g.code === code);
  const insetRegion = regionByCode(map.inset.code);

  function guess(region) {
    if (status !== 'playing' || guessOf(region.code)) return;
    const next = [...guesses, { code: region.code, label: region.label, km: distanceKm(region, answer) }];
    setGuesses(next);
    if (region.code === answer.code) finish('won');
  }

  function finish(result) {
    setEndedAt(Date.now());
    setStatus(result);
  }

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [status]);

  // 화면 픽셀 → viewBox 단위
  function unitsPerPixel() {
    return width / svgRef.current.getBoundingClientRect().width;
  }

  function onPointerDown(e) {
    drag.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, from: view, moved: false, active: true };
  }

  function onPointerMove(e) {
    const d = drag.current;
    if (!d?.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      d.moved = true;
      svgRef.current.setPointerCapture(e.pointerId);
    }
    const r = unitsPerPixel();
    setView(clampView({ k: d.from.k, x: d.from.x + dx * r, y: d.from.y + dy * r }, width, height));
  }

  function onPointerUp(e) {
    if (drag.current?.pointerId === e.pointerId) drag.current.active = false;
  }

  function onRegionClick(region) {
    if (drag.current?.moved) return; // 드래그 끝에 따라오는 click 은 무시
    guess(region);
  }

  function zoomButton(factor) {
    setView((v) => zoomAt(v, factor, width / 2, height / 2, width, height));
  }

  // React 의 onWheel 은 passive 라 페이지 스크롤을 막을 수 없어서 직접 단다.
  useEffect(() => {
    const svg = svgRef.current;
    function onWheel(e) {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) * width) / rect.width;
      const cy = ((e.clientY - rect.top) * height) / rect.height;
      const factor = e.deltaY < 0 ? WHEEL_ZOOM_STEP : 1 / WHEEL_ZOOM_STEP;
      setView((v) => zoomAt(v, factor, cx, cy, width, height));
    }
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [width, height]);

  function fillOf(region) {
    if (region.code === answer.code && status !== 'playing') return 'var(--sm-answer)';
    const tried = guessOf(region.code);
    return tried ? distanceColor(tried.km) : undefined;
  }

  const hovered = hoverCode ? regionByCode(hoverCode) : null;
  const last = guesses[guesses.length - 1];
  const pointed = hovered ? { label: hovered.label, tried: guessOf(hovered.code) } : last ? { label: last.label, tried: last } : null;

  return (
    <section className="sm">
      <p className="sm-question">
        <Asset name="santa-map/santa" fallback="🎅" size={40} alt="산타" />
        <span>
          산타가 <strong>{answer.label}</strong>에 선물을 배달해야 해요
        </span>
      </p>
      <p className="sm-status">
        <span className="sm-count">
          <span aria-label="걸린 시간">{formatElapsed(seconds)}</span> · 시도 {attempts}
        </span>
        <span className="sm-pointed" aria-live="polite">
          {pointed ? (
            <>
              {pointed.label}
              {pointed.tried && pointed.tried.code !== answer.code && ` · 정답에서 ${Math.round(pointed.tried.km)}km`}
            </>
          ) : (
            '지도에서 지역을 눌러 배달지를 골라요'
          )}
        </span>
        {status === 'playing' && (
          <button type="button" className="sm-giveup" onClick={() => finish('gaveUp')}>
            포기하기
          </button>
        )}
      </p>

      {status !== 'playing' && (
        <div className="sm-end">
          {status === 'won' ? (
            <p>
              <Asset name="santa-map/gift" fallback="🎁" size={40} alt="선물" />
              {attempts}번 · {formatElapsed(seconds)} 만에 배달 성공! {score}점
            </p>
          ) : (
            <p>
              <Asset name="santa-map/sled" fallback="🛷" size={40} alt="썰매" />
              배달 포기… 정답은 {answer.label}. 0점
            </p>
          )}
          <SaveScoreButton gameId={GAME_ID} score={score} />
        </div>
      )}
      <div className="sm-layout">
        <div className="sm-map-col">
          <div className="sm-toolbar">
            <button type="button" onClick={() => zoomButton(ZOOM_STEP)} disabled={view.k >= MAX_ZOOM} aria-label="확대">
              +
            </button>
            <button type="button" onClick={() => zoomButton(1 / ZOOM_STEP)} disabled={view.k <= MIN_ZOOM} aria-label="축소">
              −
            </button>
            <button type="button" onClick={() => setView(INITIAL_VIEW)} disabled={view === INITIAL_VIEW}>
              처음
            </button>
            <span className="sm-hint">드래그로 이동</span>
          </div>
          <svg
            ref={svgRef}
            className="sm-map"
            viewBox={`0 0 ${width} ${height}`}
            aria-label="대한민국 시군구 지도"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
              {map.regions.map((region) => (
                <path
                  key={region.code}
                  d={region.d}
                  className={guessOf(region.code) || status !== 'playing' ? 'sm-region' : 'sm-region sm-open'}
                  style={{ fill: fillOf(region) }}
                  aria-label={region.label}
                  onClick={() => onRegionClick(region)}
                  onMouseEnter={() => setHoverCode(region.code)}
                  onMouseLeave={() => setHoverCode((c) => (c === region.code ? null : c))}
                />
              ))}
              <path d={map.provinceBorders} className="sm-province" />
              {/* 울릉군 상자는 섬이 너무 작아서 상자 전체를 누름 영역으로 쓴다 */}
              <rect
                className={guessOf(insetRegion.code) || status !== 'playing' ? 'sm-inset' : 'sm-inset sm-open'}
                x={map.inset.x}
                y={map.inset.y}
                width={map.inset.width}
                height={map.inset.height}
                onClick={() => onRegionClick(insetRegion)}
                onMouseEnter={() => setHoverCode(insetRegion.code)}
                onMouseLeave={() => setHoverCode((c) => (c === insetRegion.code ? null : c))}
              />
              {status !== 'playing' && <path d={answer.d} className="sm-answer-ring" />}
              {hovered && <path d={hovered.d} className="sm-hover" />}
            </g>
          </svg>
          <small className="sm-credit">지도: 통계청 SGIS 2018 (이후 행정구역 변경은 반영 안 됨)</small>
        </div>

        <aside className="sm-log">
          <h2>시도 기록</h2>
          {guesses.length === 0 ? (
            <p className="sm-empty">아직 없어요. 가까울수록 빨갛게, 멀수록 파랗게 칠해져요.</p>
          ) : (
            <ol>
              {byDistance(guesses).map((g) => (
                <li key={g.code} onMouseEnter={() => setHoverCode(g.code)} onMouseLeave={() => setHoverCode(null)}>
                  <span className="sm-chip" style={{ background: g.code === answer.code ? 'var(--sm-answer)' : distanceColor(g.km) }} />
                  <span className="sm-name">{g.label}</span>
                  <span className="sm-km">{g.code === answer.code ? '정답' : `${Math.round(g.km)}km`}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </div>

    </section>
  );
}
