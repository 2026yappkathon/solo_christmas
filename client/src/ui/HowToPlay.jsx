// 게임 설명. 게임에 들어오면 시작 전 화면(HUD + 무대 + 한 줄 안내 + 시작 버튼)이 먼저 뜨고, "시작"을 누르면 그때 게임이 시작된다
// (타이머가 시작 전에 흐르지 않게). 규칙 설명 시트는 ? 버튼으로 연다.
// 게임 영역 오른쪽 위 ? 버튼으로 언제든 다시 본다. 그 오른쪽 × 는 게임판(게임 목록)으로 나간다 (스크롤해도 따라오지 않아 본문을 가리지 않는다). 다시 볼 때는 게임을 멈추지 않는다.
// 모양은 DESIGN.md 9.4 바텀시트.
//
// 쓰는 법 — 게임 폴더에 howto.js 를 두고 기본 화면을 감싼다:
//   // howto.js
//   export const HOWTO = { gameId: 'couple-catch', title: '커플 잡기', steps: ['…', '…'], scoring: '맞힌 수 − 감점' };
//   // index.jsx
//   export default function CoupleCatch() {
//     return <HowToPlay {...HOWTO}><CoupleCatchGame /></HowToPlay>;
//   }
import { createContext, useCallback, useContext, useState } from 'react';
import Button from '../components/Button/Button.jsx';
import BottomSheet from '../components/BottomSheet/BottomSheet.jsx';
import Hud from '../components/Hud/Hud.jsx';
import { ChallengeBanner } from './Challenge.jsx';
import './howto.css';

const seenKey = (gameId) => `howto-seen:${gameId}`;

// 설명 창의 "시작하기"로 게임이 막 나타났는지. 자기 시작 버튼이 따로 있는 게임(커플 잡기)은 이때 바로 시작해서
// 시작 버튼을 두 번 누르지 않게 한다.
const StartedFromSheet = createContext(false);
export function useStartedFromHowTo() {
  return useContext(StartedFromSheet);
}

export default function HowToPlay({ gameId, title, tagline, ready = {}, extra, steps, scoring, children }) {
  const [started, setStarted] = useState(false);
  const [open, setOpen] = useState(false);
  const [fromSheet, setFromSheet] = useState(false);

  const close = useCallback(() => {
    localStorage.setItem(seenKey(gameId), '1');
    if (!started) setFromSheet(true);
    setStarted(true);
    setOpen(false);
  }, [gameId, started]);

  return (
    <div className="howto-frame">
      <div className="howto-open">
        <Button variant="icon" glyph="?" onClick={() => setOpen(true)}>게임 방법</Button>
        {/* 오른쪽 끝 × — 게임을 그만두고 게임판(게임 목록)으로 */}
        <Button variant="icon" glyph="×" onClick={() => { window.location.hash = '#/board'; }}>게임 목록으로</Button>
      </div>
      <ChallengeBanner />
      <StartedFromSheet.Provider value={fromSheet}>{started && children}</StartedFromSheet.Provider>
      {!started && (
        <section className="stack">
          <Hud score={0} seconds={ready.seconds ?? 0} timeKind={ready.timeKind ?? 'elapsed'} hide={{ solo: true }} />
          <div className="howto-stage u-px-box">
            <div className="howto-ready stack">
              {tagline && <p>{tagline}</p>}
              {/* 게임이 시작 전에 받을 것이 있을 때만 (커플 잡기·커플 갈라놓기의 열받는 말 고르기) */}
              {extra}
              <Button onClick={close}>시작</Button>
            </div>
          </div>
        </section>
      )}
      {open && (
        <BottomSheet
          title={`${title} 하는 법`}
          closeLabel="설명 닫기"
          onClose={close}
          actions={<Button block onClick={close}>{started ? '닫기' : '시작하기'}</Button>}
        >
          <ol className="howto-steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {scoring && <p className="howto-scoring">점수: {scoring}</p>}
        </BottomSheet>
      )}
    </div>
  );
}
