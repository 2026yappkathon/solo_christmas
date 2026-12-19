// G5 커플 번개 배달지 찾기 (게임 id 는 santa-map 그대로) — 산타가 번개를 배달할 커플 명소가 있는 시군구를 실제 경계 지도에서 눌러 맞힌다 (T50, 명소는 spots.js).
// 지도 위에는 글자를 쓰지 않는다 (누를 곳을 가리지 않게). 이름·거리는 위쪽 한 줄과 시도 기록 목록에만 나온다.
import { useEffect, useRef, useState } from 'react';
import Badge from '../../components/Badge/Badge.jsx';
import Button from '../../components/Button/Button.jsx';
import Hud from '../../components/Hud/Hud.jsx';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import { ChallengeEnd } from '../../ui/Challenge.jsx';
import { LOG_ORDERS, PROVINCE_NAMES, distanceColor, formatElapsed, provinceCode, scoreFor, sortGuesses } from './game.js';
import { pickCouples, pickSpot } from './spots.js';
import { Bolt, Flash, Scattered } from './Strike.jsx';
import { playThunder } from './thunder.js';
import { buildMap, distanceKm } from './map-data.js';
import { INITIAL_VIEW, MAX_ZOOM, MIN_ZOOM, clampView, fitBounds, pinchView, zoomAt } from './zoom.js';
import './santa-map.css';
import HowToPlay from '../../ui/HowToPlay.jsx';
import { HOWTO } from './howto.js';

export const meta = { title: '번개 배달지', order: 50 };

const GAME_ID = 'santa-map';
const ZOOM_STEP = 1.6;
const WHEEL_ZOOM_STEP = 1.2;
// 이만큼 넘게 움직이면 지도 이동으로 보고 클릭(시도)으로 치지 않는다.
const DRAG_THRESHOLD_PX = 6;
const TICK_MS = 1000;
// 시도 기록은 지도 위에 두고 처음엔 이만큼만 보여 준다 — 폰에서 지도가 화면 아래로 밀려나지 않게.
const LOG_FOLDED_COUNT = 3;
const FINGER_POINTERS = new Set(['touch', 'pen']);
// 정답 칸 색. 거리 단계 색(DISTANCE_STEPS)과 겹치지 않는 팔레트 흰색.
const ANSWER_COLOR = 'var(--px-white-100)';
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const FINAL_CONSONANT_COUNT = 28;

// "홍천군이었어요" / "중구였어요" — 마지막 글자 받침에 맞춘다.
function wasParticle(word) {
  const code = word.charCodeAt(word.length - 1);
  const hasFinal = code >= HANGUL_START && code <= HANGUL_END && (code - HANGUL_START) % FINAL_CONSONANT_COUNT !== 0;
  return hasFinal ? '이었어요' : '였어요';
}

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
  if (!map) return <p className="sm-loading">지도를 펴는 중...</p>;
  return <Game map={map} />;
}

function Game({ map }) {
  // 문제는 명소 이름으로 내고(spot), 정답은 그 명소가 있는 시군구(answer)다. couples 는 맞혔을 때 문구에만 쓴다.
  const [{ spot, region: answer }] = useState(() => pickSpot(map.regions));
  const [couples] = useState(pickCouples);
  const [guesses, setGuesses] = useState([]); // [{ code, label, km }]
  const [logOrder, setLogOrder] = useState(LOG_ORDERS[0].id);
  const [logOpen, setLogOpen] = useState(false);
  const [status, setStatus] = useState('playing'); // playing · won · gaveUp
  // 시간은 지도가 뜬 순간부터 잰다 (설명 창 "시작하기" 뒤에 이 화면이 마운트된다).
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [endedAt, setEndedAt] = useState(null);
  const [hoverCode, setHoverCode] = useState(null);
  const [view, setView] = useState(INITIAL_VIEW);
  // 손가락으로 누른 곳은 바로 시도로 치지 않고 먼저 고른다(T43). "여기로 배달"을 눌러야 시도가 된다.
  // 마우스는 올리기만 해도 이름이 보이므로 지금처럼 누르면 바로 시도.
  const [selectedCode, setSelectedCode] = useState(null);
  // 손가락 화면이면 확정 버튼 줄을 처음부터 비워 둔다 — 고를 때 버튼이 생기며 지도가 밀려 내려가지 않게.
  const [touchScreen] = useState(() => globalThis.matchMedia?.('(pointer: coarse)').matches ?? false);
  const [jumpCode, setJumpCode] = useState(null); // 시도 바로 가기로 고른 시도. 직접 움직이면 지운다.
  const svgRef = useRef(null);
  const drag = useRef(null); // { pointerId, pointerType, startX, startY, from, moved, active }
  const pointers = useRef(new Map()); // 지도 위 손가락들 pointerId → [x, y] (viewBox 단위)
  const pinch = useRef(null); // { from, start: [[x,y],[x,y]] }

  const attempts = guesses.length;
  const seconds = Math.floor(((endedAt ?? now) - startedAt) / 1000);
  const score = scoreFor(attempts, seconds, status === 'won');
  // HUD 점수: 진행 중이면 "다음에 누른 곳이 정답일 때 받을 점수"라 시간이 흐르면 줄어든다.
  const hudScore = status === 'playing' ? scoreFor(attempts + 1, seconds, true) : score;
  const { width, height } = map;
  const regionByCode = (code) => map.regions.find((r) => r.code === code);
  const guessOf = (code) => guesses.find((g) => g.code === code);
  const insetRegion = regionByCode(map.inset.code);

  function guess(region) {
    if (status !== 'playing' || guessOf(region.code)) return;
    setSelectedCode(null);
    const next = [...guesses, { code: region.code, label: region.label, km: distanceKm(region, answer) }];
    setGuesses(next);
    if (region.code === answer.code) {
      playThunder(); // 누른 처리 안에서 불러야 소리가 난다
      finish('won');
    }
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

  function toUnits(e) {
    const rect = svgRef.current.getBoundingClientRect();
    return [((e.clientX - rect.left) * width) / rect.width, ((e.clientY - rect.top) * height) / rect.height];
  }

  function onPointerDown(e) {
    pointers.current.set(e.pointerId, toUnits(e));
    if (pointers.current.size === 2) {
      // 두 번째 손가락이 닿으면 핀치. 끌기는 멈추고, 끝에 따라오는 click 도 시도로 치지 않는다.
      pinch.current = { from: view, start: [...pointers.current.values()] };
      for (const id of pointers.current.keys()) svgRef.current.setPointerCapture?.(id);
      if (drag.current) Object.assign(drag.current, { active: false, moved: true });
      return;
    }
    drag.current = { pointerId: e.pointerId, pointerType: e.pointerType, startX: e.clientX, startY: e.clientY, from: view, moved: false, active: true };
  }

  function onPointerMove(e) {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, toUnits(e));
    if (pinch.current && pointers.current.size === 2) {
      setJumpCode(null);
      setView(pinchView(pinch.current.from, pinch.current.start, [...pointers.current.values()], width, height));
      return;
    }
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
    setJumpCode(null);
    setView(clampView({ k: d.from.k, x: d.from.x + dx * r, y: d.from.y + dy * r }, width, height));
  }

  function onPointerUp(e) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (drag.current?.pointerId === e.pointerId) drag.current.active = false;
  }

  function onRegionClick(region) {
    if (drag.current?.moved) return; // 드래그·핀치 끝에 따라오는 click 은 무시
    if (status !== 'playing') return;
    // 손가락·펜만 고르기. 마우스·키보드처럼 포인터 종류가 없는 click 은 지금처럼 바로 시도.
    if (FINGER_POINTERS.has(drag.current?.pointerType)) setSelectedCode(region.code); // 이미 시도한 곳도 고를 수 있다 — 이름과 거리를 다시 보려고
    else guess(region);
  }

  function jumpTo(province) {
    setJumpCode(province?.code ?? null);
    setView(province ? fitBounds(province.bounds, width, height) : INITIAL_VIEW);
  }

  function zoomButton(factor) {
    setJumpCode(null);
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
      setJumpCode(null);
      setView((v) => zoomAt(v, factor, cx, cy, width, height));
    }
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [width, height]);

  function fillOf(region) {
    if (region.code === answer.code && status !== 'playing') return ANSWER_COLOR;
    const tried = guessOf(region.code);
    return tried ? distanceColor(tried.km) : undefined;
  }

  const sortedGuesses = sortGuesses(guesses, logOrder);
  const shownGuesses = logOpen ? sortedGuesses : sortedGuesses.slice(0, LOG_FOLDED_COUNT);
  const hovered = hoverCode ? regionByCode(hoverCode) : null;
  const selected = selectedCode && status === 'playing' ? regionByCode(selectedCode) : null;
  const last = guesses[guesses.length - 1];
  const focus = hovered ?? selected;
  const pointed = focus ? { label: focus.label, tried: guessOf(focus.code) } : last ? { label: last.label, tried: last } : null;

  return (
    <section className="sm">
      <Hud score={hudScore} seconds={seconds} timeKind="elapsed" hide={{ solo: true }} />
      {/* data-answer: e2e 가 정답 지역을 찾는 데 쓴다 (화면에는 명소 이름만 보인다) */}
      <p className="sm-question" data-answer={answer.label}>
        산타가 <strong>{spot.name}</strong>에 번개를 배달해요
        <br />
        <span className="sm-where">{PROVINCE_NAMES[provinceCode(answer.code)]} 어딘가예요</span>
      </p>
      <p className="sm-status">
        <span className="sm-count">시도 {attempts}</span>
        <span className="sm-pointed" aria-live="polite">
          {pointed ? (
            <>
              {pointed.label}
              {pointed.tried && pointed.tried.code !== answer.code && ` · 정답에서 ${Math.round(pointed.tried.km)}km`}
            </>
          ) : (
            '지도에서 지역을 눌러 골라요'
          )}
        </span>
      </p>

      <div className="sm-layout">
        <aside className="sm-log">
          <div className="sm-log-head">
            <h2>시도 기록</h2>
            {guesses.length > LOG_FOLDED_COUNT && (
              <button type="button" className="sm-log-toggle" aria-expanded={logOpen} onClick={() => setLogOpen((o) => !o)}>
                {logOpen ? '접기' : `전체 ${guesses.length}`}
              </button>
            )}
            <div className="sm-order" role="group" aria-label="시도 기록 정렬">
              {LOG_ORDERS.map((o) => (
                <button key={o.id} type="button" aria-pressed={logOrder === o.id} onClick={() => setLogOrder(o.id)}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          {guesses.length === 0 ? (
            <p className="sm-empty">아직 없어요. 가까울수록 빨갛게, 멀수록 파랗게 칠해져요.</p>
          ) : (
            <ol>
              {shownGuesses.map((g) => (
                <li key={g.code} onMouseEnter={() => setHoverCode(g.code)} onMouseLeave={() => setHoverCode(null)}>
                  <span className="sm-chip" aria-hidden="true" style={{ background: g.code === answer.code ? ANSWER_COLOR : distanceColor(g.km) }} />
                  <span className="sm-name">{g.label}</span>
                  <span className="sm-km">{g.code === answer.code ? '정답' : `${Math.round(g.km)}km`}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
        <div className="sm-map-col">
          <div className="sm-provinces" role="group" aria-label="시도로 바로 가기">
            <button type="button" aria-pressed={jumpCode === null && view === INITIAL_VIEW} onClick={() => jumpTo(null)}>
              전국
            </button>
            {map.provinces.map((p) => (
              <button key={p.code} type="button" aria-pressed={jumpCode === p.code} onClick={() => jumpTo(p)}>
                {p.name}
              </button>
            ))}
          </div>
          {(touchScreen || selected) && status === 'playing' && (
            <div className="sm-confirm">
              {selected ? (
                <Button block disabled={Boolean(guessOf(selected.code))} onClick={() => guess(selected)}>
                  여기로 배달
                </Button>
              ) : (
                <p className="sm-hint">두 손가락으로 벌리면 확대돼요</p>
              )}
            </div>
          )}
          {/* 맞힌 순간 위의 확정 줄이 사라지면 지도가 위로 튀어 번개가 어긋나 보인다. 폰에서는 같은 높이의 빈 자리를 남긴다 (T50) */}
          {touchScreen && status !== 'playing' && (
            <div className="sm-confirm" aria-hidden="true" style={{ visibility: 'hidden' }}>
              <Button block disabled>
                여기로 배달
              </Button>
            </div>
          )}
          <div className="sm-map-wrap">
          {status === 'won' && <Flash />}
          <div className="sm-zoom">
            <Button variant="icon" glyph="+" onClick={() => zoomButton(ZOOM_STEP)} disabled={view.k >= MAX_ZOOM}>
              확대
            </Button>
            <Button variant="icon" glyph="-" onClick={() => zoomButton(1 / ZOOM_STEP)} disabled={view.k <= MIN_ZOOM}>
              축소
            </Button>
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
              <path d={map.districtBorders} className="sm-district" />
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
              {status !== 'playing' && <path d={answer.outline} className="sm-answer-ring" />}
              {status === 'won' && <Bolt svgRef={svgRef} label={answer.label} shape={answer.d} top={-view.y / view.k} />}
              {selected && selected !== hovered && <path d={selected.outline} className="sm-hover" />}
              {hovered && <path d={hovered.outline} className="sm-hover" />}
            </g>
          </svg>
          </div>
          {/* 끝 화면은 지도 아래에 둔다 — 맞힌 순간 지도가 밀려 내려가면 번개가 안 보인다 (T50) */}
          {status !== 'playing' && (
            <div className="sm-end">
              {status === 'won' ? (
                <>
                  <Badge size="m" variant="accent">CLEAR!</Badge>
                  <Scattered spotName={spot.name} couples={couples} />
                  <p>
                    {attempts}번 · {formatElapsed(seconds)} 만에 찾았어요.
                  </p>
                </>
              ) : (
                <>
                  <Badge size="m" variant="muted">아깝다</Badge>
                  <p>
                    정답은 {answer.label}
                    {wasParticle(answer.label)}. {spot.name} 하늘은 맑아요.
                  </p>
                </>
              )}
              <SaveScoreButton gameId={GAME_ID} score={score} />
              <ChallengeEnd gameId={GAME_ID} title={HOWTO.title} score={score} />
            </div>
          )}
          {!touchScreen && <small className="sm-credit">끌어서 옮기고 휠로 확대해요</small>}
          <small className="sm-credit">지도: 통계청 SGIS 2018 (이후 행정구역 변경은 반영 안 됨)</small>
          {status === 'playing' && (
            <div className="sm-giveup">
              <Button variant="secondary" block onClick={() => finish('gaveUp')}>
                포기하기
              </Button>
            </div>
          )}
        </div>

      </div>

    </section>
  );
}
