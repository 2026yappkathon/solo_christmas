// G3 솔로 찾기 — 커플로 꽉 찬 거리에서 혼자인 사람 5명을 60초 안에 찾는다. 점수 = 남은 초.
import { useEffect, useRef, useState } from 'react';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import { submitScore } from '../../ui/player.js';
import { GAME_SECONDS, SOLO_COUNT, SCENE_WIDTH, SCENE_HEIGHT, ITEM_SIZE, layoutScene, scoreFor } from './game.js';

export const meta = { title: '솔로 찾기', order: 30 };

const GAME_ID = 'solo-find';
const TICK_MS = 1000;
const SHAKE_MS = 300;
const SEED_RANGE = 2 ** 32;
const COUPLE_EMOJI = ['🧑‍🤝‍🧑', '💑', '👫'];
const SOLO_EMOJI = ['🧍', '🚶'];

const percent = (value, whole) => `${(value / whole) * 100}%`;

export default function SoloFind() {
  const [people] = useState(() => layoutScene(Math.floor(Math.random() * SEED_RANGE)));
  const [found, setFound] = useState(() => new Set());
  const [secondsLeft, setSecondsLeft] = useState(GAME_SECONDS);
  const [error, setError] = useState(null);
  const submitted = useRef(false);

  const done = found.size >= SOLO_COUNT || secondsLeft <= 0;

  useEffect(() => {
    if (done) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), TICK_MS);
    return () => clearInterval(timer);
  }, [done]);

  useEffect(() => {
    if (!done || submitted.current) return;
    submitted.current = true;
    submitScore(GAME_ID, scoreFor(secondsLeft)).catch((e) => setError(e.message));
  }, [done, secondsLeft]);

  function pick(person, event) {
    if (done) return;
    if (person.kind === 'couple') {
      event.currentTarget.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
        { duration: SHAKE_MS },
      );
      return;
    }
    setFound((prev) => new Set(prev).add(person.id));
  }

  const street = assetUrl('solo-find/street');

  return (
    <section>
      <p style={{ margin: '8px 0' }}>
        커플 사이에 숨은 <strong>혼자인 사람 {SOLO_COUNT}명</strong>을 찾아요
      </p>
      <p style={{ color: 'var(--muted)', margin: '0 0 8px' }}>
        찾은 사람 {found.size} / {SOLO_COUNT} · 남은 시간 <span data-testid="seconds-left">{Math.max(secondsLeft, 0)}</span>초
      </p>

      <div
        aria-label="커플 가득한 거리"
        style={{
          position: 'relative',
          width: SCENE_WIDTH,
          maxWidth: '100%',
          aspectRatio: `${SCENE_WIDTH} / ${SCENE_HEIGHT}`,
          margin: '0 auto',
          border: '1px solid var(--muted)',
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
          background: street ? `center / cover no-repeat url(${street})` : undefined,
        }}
      >
        {people.map((person) => {
          const isFound = found.has(person.id);
          return (
            <button
              key={person.id}
              type="button"
              aria-label={person.kind === 'solo' ? '혼자인 사람' : '커플'}
              aria-pressed={person.kind === 'solo' ? isFound : undefined}
              onClick={(event) => pick(person, event)}
              style={{
                position: 'absolute',
                left: percent(person.x - ITEM_SIZE / 2, SCENE_WIDTH),
                top: percent(person.y - ITEM_SIZE / 2, SCENE_HEIGHT),
                width: percent(ITEM_SIZE, SCENE_WIDTH),
                height: percent(ITEM_SIZE, SCENE_HEIGHT),
                padding: 0,
                border: 'none',
                background: 'none',
                cursor: done ? 'default' : 'pointer',
              }}
            >
              <Person person={person} isFound={isFound} />
            </button>
          );
        })}
      </div>

      {done && (
        <p style={{ marginTop: 12 }}>
          {found.size >= SOLO_COUNT ? `다 찾았어요! ${scoreFor(secondsLeft)}점` : `시간 끝! ${found.size}명 찾음 · 0점`}
        </p>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

function Person({ person, isFound }) {
  if (person.kind === 'couple') {
    return <Asset name={`solo-find/couple-${person.variant}`} fallback={COUPLE_EMOJI[person.variant - 1]} size={ITEM_SIZE} />;
  }
  if (isFound) return <Asset name="solo-find/solo-found" fallback="👋" size={ITEM_SIZE} />;
  return <Asset name={`solo-find/solo-${person.variant}`} fallback={SOLO_EMOJI[person.variant - 1]} size={ITEM_SIZE} />;
}
