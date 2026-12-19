// G5 산타 배달지 찾기 — 17개 시·도 점 지도에서 정답 지역을 클릭해 맞힌다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone, REJOIN_MESSAGE } from '../../player.js';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import { REGIONS, MAINLAND, JEJU } from './regions.js';
import { MAX_ATTEMPTS, haversineKm, distanceColor, scoreFor } from './game.js';

export const meta = { title: '산타 배달지', order: 50 };

const GAME_ID = 'santa-map';

// 위경도 → SVG 좌표. 단순 선형 변환에 위도 36도 기준 경도 압축(cos 36° ≈ 0.81)만 넣는다.
const WEST_LNG = 125.5;
const NORTH_LAT = 38.8;
const PX_PER_DEG = 100;
const LNG_SHRINK = 0.81;
const MAP_WIDTH = 380;
const MAP_HEIGHT = 580;
const DOT_RADIUS = 9;

function project(lat, lng) {
  return { x: (lng - WEST_LNG) * PX_PER_DEG * LNG_SHRINK, y: (NORTH_LAT - lat) * PX_PER_DEG };
}

const mainlandPoints = MAINLAND.map(([lat, lng]) => {
  const p = project(lat, lng);
  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
}).join(' ');
const jejuCenter = project(JEJU.lat, JEJU.lng);

function randomRegion() {
  return REGIONS[Math.floor(Math.random() * REGIONS.length)];
}

export default function SantaMap() {
  const [answer, setAnswer] = useState(randomRegion);
  const [guesses, setGuesses] = useState([]); // [{ name, km }]
  const [status, setStatus] = useState('playing'); // playing · won · lost
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const attempts = guesses.length;
  const score = scoreFor(attempts, status === 'won');

  // 판이 끝났고 입장해 있으면 점수를 한 번 보낸다. 입장 전에 끝났으면 입장 직후 보낸다.
  useEffect(() => {
    if (status === 'playing' || !playerId || submitted) return;
    setSubmitted(true);
    api('/scores', { method: 'POST', body: { playerId, gameId: GAME_ID, score } }).then(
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
  }, [status, playerId, submitted, score]);

  function guess(region) {
    if (status !== 'playing' || guesses.some((g) => g.name === region.name)) return;
    const next = [...guesses, { name: region.name, km: haversineKm(region, answer) }];
    setGuesses(next);
    if (region.name === answer.name) setStatus('won');
    else if (next.length >= MAX_ATTEMPTS) setStatus('lost');
  }

  function restart() {
    setAnswer(randomRegion());
    setGuesses([]);
    setStatus('playing');
    setResult(null);
    setError(null);
    setSubmitted(false);
  }

  const mapImage = assetUrl('santa-map/map');
  const last = guesses[guesses.length - 1];

  return (
    <section>
      {!playerId && <JoinLine onJoined={setPlayerId} />}

      <p style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0' }}>
        <Asset name="santa-map/santa" fallback="🎅" size={40} alt="산타" />
        <span>
          산타가 <strong>{answer.name}</strong>에 선물을 배달해야 해요
        </span>
      </p>
      <p style={{ color: 'var(--muted)', margin: '0 0 8px' }}>
        시도 {attempts} / {MAX_ATTEMPTS}
        {status === 'playing' && last && ` · ${last.name}은(는) 정답에서 ${Math.round(last.km)}km`}
      </p>

      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} style={{ width: '100%', display: 'block' }} role="img" aria-label="대한민국 시·도 지도">
        {mapImage ? (
          <image href={mapImage} x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} preserveAspectRatio="none" />
        ) : (
          <g fill="var(--fg)" fillOpacity="0.08" stroke="var(--muted)" strokeWidth="1.5">
            <polygon points={mainlandPoints} />
            <ellipse cx={jejuCenter.x} cy={jejuCenter.y} rx={JEJU.lngRadius * PX_PER_DEG * LNG_SHRINK} ry={JEJU.latRadius * PX_PER_DEG} />
          </g>
        )}
        {REGIONS.map((region) => {
          const p = project(region.lat, region.lng);
          const tried = guesses.find((g) => g.name === region.name);
          const isAnswer = region.name === answer.name;
          const revealed = tried || (status !== 'playing' && isAnswer);
          const fill = isAnswer && revealed ? 'var(--accent)' : tried ? distanceColor(tried.km) : 'var(--fg)';
          return (
            <g key={region.name} onClick={() => guess(region)} style={{ cursor: status === 'playing' && !tried ? 'pointer' : 'default' }}>
              {/* 손가락으로 누르기 쉽게 보이지 않는 큰 원을 깐다 */}
              <circle cx={p.x} cy={p.y} r={DOT_RADIUS * 2} fill="transparent" />
              <circle cx={p.x} cy={p.y} r={DOT_RADIUS} fill={fill} stroke="var(--bg)" strokeWidth="2" />
              {revealed && (
                <text x={p.x} y={p.y - DOT_RADIUS - 4} textAnchor="middle" fontSize="13" fill="var(--fg)">
                  {region.name}
                  {tried && !isAnswer && ` ${Math.round(tried.km)}km`}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {status !== 'playing' && (
        <div style={{ marginTop: 12 }}>
          {status === 'won' ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Asset name="santa-map/gift" fallback="🎁" size={40} alt="선물" />
              {attempts}번 만에 배달 성공! {score}점
            </p>
          ) : (
            <p style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Asset name="santa-map/sled" fallback="🛷" size={40} alt="썰매" />
              배달 실패… 정답은 {answer.name}. 0점
            </p>
          )}
          {!playerId && <p style={{ color: 'var(--muted)' }}>입장하면 이 점수가 저장돼요.</p>}
          {error && <p className="error">{error}</p>}
          {result && (
            <p>
              최고 {result.best}점{result.isNewBest && ' (새 기록)'} · {result.rank}위 · 이 게임 {result.gamePoints}포인트 · 내 포인트 {result.points.available} / {result.points.total}
            </p>
          )}
          <button onClick={restart}>다시 하기</button>
        </div>
      )}
    </section>
  );
}

function JoinLine({ onJoined }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState(null);

  function join(event) {
    event.preventDefault();
    setError(null);
    api('/players', { method: 'POST', body: { nickname } }).then((player) => {
      localStorage.setItem('playerId', player.playerId);
      onJoined(player.playerId);
    }, (e) => setError(e.message));
  }

  return (
    <form onSubmit={join} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
      <span style={{ color: 'var(--muted)' }}>먼저 입장하세요</span>
      <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" maxLength={12} style={{ flex: 1, minWidth: 0 }} />
      <button type="submit">입장</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}
