import Name from '../../ui/Name.jsx';
import './RankRow.css';

// 순위 줄 — 등수 · 닉네임(#번호) · 점수. 랭킹·결과·게임판에서 같은 모양으로 쓴다.
// me: 내 줄 강조 / unit: 점수 뒤 단위(기본 '점')
export default function RankRow({ rank, nickname, tag, score, unit = '점', me = false }) {
  const top = rank >= 1 && rank <= 3 ? ` rank-row--top${rank}` : '';
  return (
    <li className={`rank-row${top}${me ? ' is-me' : ''}`} aria-current={me ? 'true' : undefined}>
      <span className="rank-row__rank">{String(rank).padStart(2, '0')}</span>
      <span className="rank-row__name"><Name nickname={nickname} tag={tag} />{me && <span className="rank-row__me">나</span>}</span>
      <span className="rank-row__score">{Number(score).toLocaleString('ko-KR')}{unit}</span>
    </li>
  );
}

// 줄을 감싸는 목록. <RankList><RankRow …/></RankList>
export function RankList({ children, label }) {
  return <ol className="rank-list" aria-label={label}>{children}</ol>;
}
