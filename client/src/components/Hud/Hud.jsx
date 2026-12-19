import Button from '../Button/Button.jsx';
import './Hud.css';

export const padScore = (n) => String(Math.max(0, Math.min(99999, Math.round(n)))).padStart(5, '0');
export const mmss = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.min(99, Math.floor(s / 60))).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const spokenTime = (seconds) => {
  const s = Math.max(0, Math.floor(seconds));
  return Math.floor(s / 60) ? `${Math.floor(s / 60)}분 ${s % 60}초` : `${s}초`;
};

// DESIGN.md 9.10 — SCORE / TIME / SOLO 세 칸. 숨긴 칸은 자리를 비워 둔다(visibility: hidden).
// timeKind: 'left' 남은 시간(10초 이하 깜빡임) · 'elapsed' 걸린 시간
export default function Hud({ score = 0, seconds = 0, timeKind = 'left', solo, onPause, hide = {} }) {
  const lowTime = timeKind === 'left' && seconds <= 10;
  const timeLabel = `${timeKind === 'left' ? '남은 시간' : '걸린 시간'} ${spokenTime(seconds)}`;
  const soloText = solo > 9999 ? '9999+' : String(solo ?? 0);
  const hidden = (key) => (hide[key] ? { visibility: 'hidden' } : undefined);
  return (
    <div className="hud" aria-live="off">
      {onPause ? (
        <Button variant="icon" glyph="II" onClick={onPause}>일시정지</Button>
      ) : (
        <span aria-hidden="true" />
      )}
      <dl className="hud__cell hud__cell--score" aria-label={`점수 ${padScore(score)}`} style={hidden('score')}>
        <dt>SCORE</dt><dd>{padScore(score)}</dd>
      </dl>
      <dl className={`hud__cell hud__cell--time${lowTime ? ' is-low' : ''}`} aria-label={timeLabel} style={hidden('time')}>
        <dt>TIME</dt><dd>{mmss(seconds)}</dd>
      </dl>
      <dl className="hud__cell hud__cell--solo" aria-label={`함께하는 솔로 ${soloText}명`} style={hidden('solo')}>
        <dt>SOLO</dt><dd>{soloText}</dd>
      </dl>
    </div>
  );
}
