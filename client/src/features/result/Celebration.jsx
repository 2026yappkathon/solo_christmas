// 판 끝 연출 (T38). cheer: 색종이가 쏟아진다. console: 눈이 천천히 몇 송이 내린다.
// 화면을 가리지 않게 누를 수 없는 겹층으로 깔고, 동작 줄이기면 그리지 않는다.
import { useState } from 'react';
import { prefersReducedMotion } from '../../ui/cheer.js';

const PIECES = { cheer: 28, console: 10 };
const COLORS = ['var(--color-accent)', 'var(--color-primary)', 'var(--color-danger)', 'var(--color-text)'];

function makePieces(mood) {
  return Array.from({ length: PIECES[mood] }, (_, index) => ({
    left: Math.random() * 100,
    delay: Math.random() * (mood === 'cheer' ? 0.6 : 2),
    drift: (Math.random() - 0.5) * 80,
    color: mood === 'cheer' ? COLORS[index % COLORS.length] : 'var(--color-text)',
  }));
}

export default function Celebration({ mood }) {
  const [pieces] = useState(() => (prefersReducedMotion() ? [] : makePieces(mood)));
  if (pieces.length === 0) return null;
  return (
    <div className={`celebration celebration--${mood}`} aria-hidden="true" data-testid="celebration" data-mood={mood}>
      {pieces.map((piece, index) => (
        <span
          key={index}
          style={{ left: `${piece.left}%`, animationDelay: `${piece.delay}s`, background: piece.color, '--drift': `${piece.drift}px` }}
        />
      ))}
    </div>
  );
}
