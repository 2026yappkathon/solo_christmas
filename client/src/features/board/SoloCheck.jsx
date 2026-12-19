// 입장 인증. "로봇이 아닙니다" 를 패러디한 9칸 그림 문제 3개.
// 솔로 판정이면 입장권, 커플 판정이어도 막지 않고 "관람객" 이름표로 입장한다. 판정은 저장하지 않는다.
import { useState } from 'react';
import Asset from '../../ui/Asset.jsx';
import Button from '../../components/Button/Button.jsx';

// solo: true 인 칸이 솔로의 답. 그림은 assets/entry/<id>.png 가 있으면 그걸 쓴다.
// 문제 문장 = prompt + suffix (suffix 가 없으면 "에 해당하는 칸을 모두 고르세요").
const QUESTIONS = [
  {
    prompt: '1인분',
    suffix: '에 해당하는 음식을 모두 고르세요',
    tiles: [
      { id: 'cup-ramen', emoji: '🍜', label: '컵라면', solo: true },
      { id: 'whole-cake', emoji: '🎂', label: '홀케이크', solo: false },
      { id: 'lunch-box', emoji: '🍱', label: '도시락', solo: true },
      { id: 'pizza', emoji: '🍕', label: '피자 한 판', solo: false },
      { id: 'rice-ball', emoji: '🍙', label: '삼각김밥', solo: true },
      { id: 'hot-pot', emoji: '🍲', label: '2인 전골', solo: false },
      { id: 'cupcake', emoji: '🧁', label: '컵케이크', solo: true },
      { id: 'wine', emoji: '🥂', label: '와인 두 잔', solo: false },
      { id: 'burger', emoji: '🍔', label: '햄버거 세트', solo: true },
    ],
  },
  {
    prompt: '오늘 저녁 내 옆자리',
    tiles: [
      { id: 'cat', emoji: '🐱', label: '고양이', solo: true },
      { id: 'lover', emoji: '💑', label: '애인', solo: false },
      { id: 'tv', emoji: '📺', label: 'TV', solo: true },
      { id: 'bouquet', emoji: '💐', label: '꽃다발', solo: false },
      { id: 'game-pad', emoji: '🎮', label: '게임기', solo: true },
      { id: 'candle', emoji: '🕯️', label: '캔들 디너', solo: false },
      { id: 'teddy', emoji: '🧸', label: '인형', solo: true },
      { id: 'ring', emoji: '💍', label: '커플링', solo: false },
      { id: 'blanket', emoji: '🛋️', label: '소파와 이불', solo: true },
    ],
  },
  {
    prompt: '크리스마스에 온 연락',
    tiles: [
      { id: 'delivery', emoji: '📦', label: '택배 기사님', solo: true },
      { id: 'love-letter', emoji: '💌', label: '러브레터', solo: false },
      { id: 'mom', emoji: '👩', label: '엄마', solo: true },
      { id: 'honey', emoji: '💕', label: '"자기야"', solo: false },
      { id: 'ad', emoji: '📢', label: '광고 문자', solo: true },
      { id: 'couple-photo', emoji: '📸', label: '커플 사진', solo: false },
      { id: 'card-bill', emoji: '💳', label: '카드값 알림', solo: true },
      { id: 'date', emoji: '🎁', label: '데이트 약속', solo: false },
      { id: 'boss', emoji: '💼', label: '팀장님', solo: true },
    ],
  },
];

// onDone(isSolo) — 커플 칸을 솔로 칸보다 많이 고르면 커플 판정.
export default function SoloCheck({ onDone }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState([]);
  const [tally, setTally] = useState({ solo: 0, couple: 0 });

  if (!started) {
    return (
      // DESIGN.md 9.7 — 실제 인증 서비스의 이름·로고·모양은 쓰지 않고, 장난 안내를 항상 보인다 (D10).
      <div className="solo-check u-px-box">
        <button
          type="button"
          role="checkbox"
          aria-checked="false"
          aria-label="저는 커플이 아닙니다"
          aria-describedby="solo-note"
          className="solo-check__box u-px-box"
          onClick={() => setStarted(true)}
        />
        <div className="solo-check__text" onClick={() => setStarted(true)}>
          <p className="solo-check__label">저는 커플이 아닙니다</p>
        </div>
        <p id="solo-note" className="solo-check__note">
          ※ 장난 인증이에요. 진짜 보안 검사가 아니에요.
        </p>
      </div>
    );
  }

  const question = QUESTIONS[index];

  function toggle(id) {
    setPicked((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  }

  function confirm() {
    const chosen = question.tiles.filter((t) => picked.includes(t.id));
    const next = {
      solo: tally.solo + chosen.filter((t) => t.solo).length,
      couple: tally.couple + chosen.filter((t) => !t.solo).length,
    };
    if (index + 1 < QUESTIONS.length) {
      setTally(next);
      setIndex(index + 1);
      setPicked([]);
    } else {
      onDone(next.couple <= next.solo);
    }
  }

  return (
    <div className="card check-card u-px-box stack">
      <div className="check-prompt">
        <div className="muted">커플이 아님을 증명하세요</div>
        <strong>{question.prompt}{question.suffix ?? '에 해당하는 칸을 모두 고르세요'}</strong>
      </div>
      <div className="check-grid">
        {question.tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="check-tile u-px-box"
            aria-pressed={picked.includes(tile.id)}
            onClick={() => toggle(tile.id)}
          >
            <Asset name={`entry/${tile.id}`} fallback={tile.emoji} size={48} alt="" />
            <span>{tile.label}</span>
          </button>
        ))}
      </div>
      <p className="muted">※ 장난 인증이에요. 진짜 보안 검사가 아니에요.</p>
      <div className="between">
        <span className="muted">
          {index + 1} / {QUESTIONS.length}
        </span>
        <Button disabled={picked.length === 0} onClick={confirm}>
          확인
        </Button>
      </div>
    </div>
  );
}
