// 프롤로그 — 솔로냥이 "솔로 천국, 커플 지옥" 크리스마스 탈환 작전을 소개하고 입국 심사(SoloCheck)로 보낸다.
// 처음 온 사람에게 한 번만 보여 준다. 건너뛰기·끝까지 보기 모두 본 것으로 친다.
import { useEffect, useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import SoloCat from '../../ui/SoloCat.jsx';
import './prologue.css';

const SEEN_KEY = 'prologueSeen';
const TYPE_MS = 45;

export const LINES = [
  { mood: 'normal', text: '12월 24일 밤. 거리가 커플로 꽉 찼다냥…' },
  { mood: 'normal', text: '크리스마스를 커플들한테 빼앗겼다냥. 여긴 마지막 남은 솔로 천국.' },
  { mood: 'smug', text: '오늘 밤, 커플들을 전부 지옥으로 보내고 크리스마스를 되찾을 거다냥.' },
  { mood: 'smug', text: '그 작전의 요원으로 너를 뽑겠다냥. …근데 너, 솔로 맞지?' },
];

export function prologueSeen() {
  return localStorage.getItem(SEEN_KEY) === '1';
}

export default function Prologue({ onDone }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0); // 지금 줄에서 보여 준 글자 수
  const line = LINES[index];
  const typing = shown < line.text.length;
  const last = index === LINES.length - 1;

  useEffect(() => {
    if (!typing) return undefined;
    const timer = setTimeout(() => setShown((n) => n + 1), TYPE_MS);
    return () => clearTimeout(timer);
  }, [typing, shown]);

  function finish() {
    localStorage.setItem(SEEN_KEY, '1');
    onDone();
  }

  // 말풍선을 누르면 타자 중엔 문장을 끝까지, 다 나왔으면 다음 줄로.
  function next() {
    if (typing) return setShown(line.text.length);
    if (last) return finish();
    setIndex(index + 1);
    setShown(0);
  }

  return (
    <section className="prologue" data-testid="prologue">
      <span className="prologue__count muted">{index + 1} / {LINES.length}</span>
      <div className="prologue__stage">
        <SoloCat mood={line.mood} size={8} />
      </div>
      <button type="button" className="card u-px-box prologue__bubble" onClick={next} aria-live="polite">
        <strong className="prologue__speaker">솔로냥</strong>
        <span className="prologue__text">
          {line.text.slice(0, shown)}
          <span className="prologue__rest" aria-hidden="true">{line.text.slice(shown)}</span>
        </span>
      </button>
      <div className="prologue__actions">
        {!last && <Button variant="secondary" onClick={finish}>건너뛰기</Button>}
        <Button onClick={last ? finish : next}>{last ? '입국 심사 받기' : '다음'}</Button>
      </div>
    </section>
  );
}
