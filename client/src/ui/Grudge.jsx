// 오늘 나를 긁은 말. 게임 시작 전에 고르거나 쓰면 커플 머리 위 말풍선으로 붙어 나온다 (커플 잡기 · 커플 갈라놓기).
// 이 기기(localStorage)에만 둔다. 서버로 보내지 않고 공유 문구에도 넣지 않는다.
import { useState } from 'react';
import './grudge.css';

const KEY = 'grudge';
const GRUDGE_MAX = 14; // 말풍선 두 줄에 들어가는 길이
const PRESETS = ['넌 왜 애인 없어?', '올해도 혼자야?', '2인분부터 돼요', '우리 사귀어요♥'];

// 고른 적이 없거나 비워 뒀으면 첫 보기
export const currentGrudge = () => localStorage.getItem(KEY)?.trim() || PRESETS[0];

// 시작 전 화면에 둔다 (HowToPlay 의 extra). 고르거나 쓰는 즉시 저장된다.
export function GrudgePicker() {
  const [value, setValue] = useState(currentGrudge);
  function change(text) {
    localStorage.setItem(KEY, text);
    setValue(text);
  }
  return (
    <div className="grudge-picker">
      <label htmlFor="grudge">오늘 들은 제일 열받는 말은?</label>
      <div className="grudge-presets">
        {PRESETS.map((text) => (
          <button key={text} type="button" className="grudge-preset" aria-pressed={value === text} onClick={() => change(text)}>
            {text}
          </button>
        ))}
      </div>
      <input id="grudge" className="u-px-box" value={value} maxLength={GRUDGE_MAX} placeholder="직접 써도 돼요 (14자)" autoComplete="off" onChange={(e) => change(e.target.value)} />
    </div>
  );
}

// 커플 머리 위 말풍선. broken 이면 반으로 쪼개져 떨어진다.
export function GrudgeBubble({ text, broken = false }) {
  if (!broken) return <span className="grudge-bubble" aria-hidden="true">{text}</span>;
  return ['left', 'right'].map((side) => (
    <span key={side} className={`grudge-bubble is-${side}`} aria-hidden="true">{text}</span>
  ));
}

export function GrudgeResult({ text, count }) {
  if (count === 0) return null;
  return <p className="grudge-result">“{text}” {count}번 부쉈어요. 이제 좀 시원하죠?</p>;
}
