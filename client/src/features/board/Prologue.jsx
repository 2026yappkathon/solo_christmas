// 프롤로그 — 솔로냥이 "솔로 천국, 커플 지옥" 크리스마스 탈환 작전을 소개하고 입국 심사(SoloCheck)로 보낸다.
// 처음 온 사람에게 한 번만 보여 준다. 건너뛰기·끝까지 보기 모두 본 것으로 친다.
import { useEffect, useState } from 'react';
import Button from '../../components/Button/Button.jsx';
import Header from '../../components/Header/Header.jsx';
import { assetUrl } from '../../ui/Asset.jsx';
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

// 무대 뒤 밤하늘의 도트 별. 고정 씨앗이라 매번 같은 자리, 별마다 반짝이는 빠르기·시작이 다르다.
// sparkle = 십자 모양 큰 별 몇 개. 눈밭·나무·집 뒤로 간 별은 그림에 가려진다.
function makeStars(count, seed) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: count }, (_, i) => ({
    x: rand() * 100,
    y: rand() * 80,
    kind: i % 9 === 0 ? 'sparkle' : rand() < 0.2 ? 'big' : '',
    yellow: rand() < 0.35,
    twinkle: i % 5 !== 0,
    delay: Math.round(rand() * 3000),
    duration: 1200 + Math.round(rand() * 2400),
  }));
}
const STARS = makeStars(60, 1224);

export function prologueSeen() {
  return localStorage.getItem(SEEN_KEY) === '1';
}

// onBack: 첫 장에서 뒤로를 누르면 부른다(랜딩으로). startAt: 입국 심사에서 뒤로 왔을 때 마지막 장부터.
export default function Prologue({ onDone, onBack, startAt = 0 }) {
  const [index, setIndex] = useState(startAt);
  const [shown, setShown] = useState(startAt > 0 ? LINES[startAt].text.length : 0); // 지금 줄에서 보여 준 글자 수
  const line = LINES[index];
  const typing = shown < line.text.length;
  const last = index === LINES.length - 1;
  const bg = assetUrl('prologue/bg');

  useEffect(() => {
    if (!typing) return undefined;
    const timer = setTimeout(() => setShown((n) => n + 1), TYPE_MS);
    return () => clearTimeout(timer);
  }, [typing, shown]);

  function finish() {
    localStorage.setItem(SEEN_KEY, '1');
    onDone();
  }

  // 뒤로: 앞 장으로(글자는 다 보인 채로). 첫 장이면 랜딩으로.
  function back() {
    if (index === 0) return onBack();
    setIndex(index - 1);
    setShown(LINES[index - 1].text.length);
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
      <Header
        title={`${index + 1} / ${LINES.length}`}
        onBack={back}
        right={!last && <button type="button" className="text-button" onClick={finish}>건너뛰기</button>}
      />
      <div className="prologue__stage">
        <div className="prologue__stars" aria-hidden="true">
          {STARS.map((star, i) => (
            <span
              key={i}
              className={`prologue__star${star.kind ? ` prologue__star--${star.kind}` : ''}${star.yellow ? ' prologue__star--yellow' : ''}${star.twinkle ? ' prologue__star--twinkle' : ''}`}
              style={{ left: `${star.x}%`, top: `${star.y}%`, animationDelay: `${star.delay}ms`, animationDuration: `${star.duration}ms` }}
            />
          ))}
        </div>
        <div className="prologue__scene">
          {bg && <img className="prologue__bg" src={bg} alt="" draggable={false} />}
          <div className="prologue__cat">
            <SoloCat mood={line.mood} size={8} />
          </div>
        </div>
      </div>
      <button type="button" className="card u-px-box prologue__bubble" onClick={next} aria-live="polite">
        <strong className="prologue__speaker">솔로냥</strong>
        <span className="prologue__text">
          {line.text.slice(0, shown)}
          <span className="prologue__rest" aria-hidden="true">{line.text.slice(shown)}</span>
        </span>
      </button>
      <Button block onClick={last ? finish : next}>{last ? '입국 심사 받기' : '다음'}</Button>
    </section>
  );
}
