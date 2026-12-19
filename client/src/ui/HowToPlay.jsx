// 게임 설명. 처음 들어오면 설명이 먼저 뜨고, "시작하기"를 누르면 그때 게임이 시작된다 (타이머가 설명 중에 흐르지 않게).
// 오른쪽 위 ? 버튼으로 언제든 다시 본다. 다시 볼 때는 게임을 멈추지 않는다.
//
// 쓰는 법 — 게임 폴더에 howto.js 를 두고 기본 화면을 감싼다:
//   // howto.js
//   export const HOWTO = { gameId: 'couple-catch', title: '커플 잡기', steps: ['…', '…'], scoring: '맞힌 수 − 감점' };
//   // index.jsx
//   export default function CoupleCatch() {
//     return <HowToPlay {...HOWTO}><CoupleCatchGame /></HowToPlay>;
//   }
import { useEffect, useState } from 'react';
import './howto.css';

const seenKey = (gameId) => `howto-seen:${gameId}`;

export default function HowToPlay({ gameId, title, steps, scoring, children }) {
  const [started, setStarted] = useState(() => Boolean(localStorage.getItem(seenKey(gameId))));
  const [open, setOpen] = useState(!started);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function close() {
    localStorage.setItem(seenKey(gameId), '1');
    setStarted(true);
    setOpen(false);
  }

  return (
    <>
      <button type="button" className="howto-open" aria-label="게임 방법" onClick={() => setOpen(true)}>
        ?
      </button>
      {started && children}
      {open && (
        <div className="howto-backdrop" onClick={close}>
          <div className="howto-card" role="dialog" aria-modal="true" aria-labelledby="howto-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="howto-title">{title} 하는 법</h2>
            <ol>
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {scoring && <p className="howto-scoring">점수: {scoring}</p>}
            <button type="button" className="howto-start" onClick={close} autoFocus>
              {started ? '닫기' : '시작하기'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
