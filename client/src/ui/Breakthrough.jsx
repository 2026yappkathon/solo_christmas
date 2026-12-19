// T54 단계 돌파 연출. 작전 게이지가 새 단계에 닿으면 어느 화면에서든 3초 동안 화면 전체에 알린다.
// 첫 조회는 비교 기준일 뿐이라 뜨지 않는다. 아무 데나 누르거나 닫기를 누르면 바로 닫힌다.
// 색종이·효과음은 판 끝 연출(T38)을 그대로 쓴다. 동작 줄이기면 Celebration 이 색종이를 그리지 않는다.
import { useEffect, useRef } from 'react';
import Celebration from '../features/result/Celebration.jsx';
import { playCheer } from './cheer.js';
import { demoBreakthrough, dismissBreakthrough, useOperationStore } from './Operation.jsx';
import './breakthrough.css';

const SHOW_MS = 3000;
const DEMO_FLAG = 'breakthrough=1';

export default function Breakthrough() {
  const { op, breakthrough } = useOperationStore();
  const demoShown = useRef(false);

  useEffect(() => {
    if (!op || demoShown.current) return undefined;
    const check = () => {
      if (demoShown.current || !window.location.hash.includes(DEMO_FLAG)) return;
      demoShown.current = true;
      demoBreakthrough(op);
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [op]);

  useEffect(() => {
    if (!breakthrough) return undefined;
    playCheer(true);
    const timer = setTimeout(dismissBreakthrough, SHOW_MS);
    return () => clearTimeout(timer);
  }, [breakthrough]);

  if (!breakthrough) return null;
  return (
    <div className="breakthrough" role="dialog" aria-modal="true" aria-labelledby="breakthrough-title"
      data-testid="breakthrough" onClick={dismissBreakthrough}>
      <Celebration mood="cheer" />
      <div className="breakthrough__box">
        <h2 id="breakthrough-title" className="breakthrough__title">
          {breakthrough.last ? '크리스마스 탈환 완료!' : `${breakthrough.step}단계 돌파!`}
        </h2>
        {!breakthrough.last && <p className="breakthrough__stage">{breakthrough.title}</p>}
        <p>솔로 요원 모두가 커플 <strong className="breakthrough__count">{breakthrough.couples.toLocaleString('ko-KR')}쌍</strong>을 지옥으로 보냈다냥</p>
        <button type="button" className="breakthrough__close" onClick={dismissBreakthrough}>닫기</button>
      </div>
    </div>
  );
}
