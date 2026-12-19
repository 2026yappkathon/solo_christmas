// T25 칭호 메달. 금속 광택은 CSS(emblem.css)로만 그린다 — 그림 파일이 오면 이 파일만 바꾸면 된다.
// size="large" 는 메달에 칭호 이름을 새긴다. shine 은 화면에 하나만 켠다 (반짝임이 여럿이면 눈이 갈 곳이 없다).
import './emblem.css';

// 이모지로 바뀌지 않고 글자로 새겨지게 텍스트 표시 선택자를 붙인다.
const TEXT_STYLE = '\uFE0E';

export function glyphFor(titleId) {
  if (titleId?.startsWith('champion-')) return '★';
  if (titleId === 'survivor') return '❄';
  return '✦';
}

export default function Emblem({ name, glyph = '★', metal = 'gold', size = 'small', shine = false }) {
  const className = ['emblem', `emblem--${metal}`, `emblem--${size}`, shine && 'emblem--shine'].filter(Boolean).join(' ');
  return (
    <span className={className} aria-hidden={size === 'large' ? undefined : true}>
      <span className="emblem__ribbon" />
      <span className="emblem__rosette">
        <span className="emblem__face">
          <span className="emblem__glyph" aria-hidden="true">{glyph + TEXT_STYLE}</span>
          {size === 'large' && <span className="emblem__name">{name}</span>}
        </span>
      </span>
    </span>
  );
}
