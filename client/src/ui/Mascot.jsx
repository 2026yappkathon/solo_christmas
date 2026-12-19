// 솔로냥 마스코트 — 로딩·빈 화면에서 한마디 한다 (듀오링고의 마스코트 자리).
// 그림은 프롤로그의 주인공 솔로냥(SoloCat.jsx)과 같다.
import SoloCat from './SoloCat.jsx';
import './mascot.css';

// 상황별 한마디. 화면마다 골라 쓴다.
export const MASCOT_LINES = {
  writingTitle: '오늘 밤 작전 기록을 보고 칭호를 짓고 있다냥...',
  loading: '불러오는 중이다냥...',
  emptyTree: '솔로 천국 트리가 아직 허전하다냥. 장식 하나면 완성이다냥.',
  noGames: '아직 끝낸 미션이 없다냥. 한 판 하고 오자냥.',
};

export default function Mascot({ line, size = 4, mood = 'normal' }) {
  return (
    <figure className="mascot">
      <SoloCat mood={mood} size={size} />
      {line && <figcaption className="mascot__line">{line}</figcaption>}
    </figure>
  );
}
