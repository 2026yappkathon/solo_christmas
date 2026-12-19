import Button from '../Button/Button.jsx';
import './Header.css';

// DESIGN.md 9.6 — 왼쪽 뒤로(48) · 가운데 제목 · 오른쪽 슬롯(48). variant root 는 뒤로 없이 빈자리 유지.
// right: 오른쪽 슬롯에 넣을 요소(포인트 표시 등). 없으면 빈자리.
export default function Header({ title, onBack, right }) {
  return (
    <header className="header">
      <div className="header__slot">
        {onBack && <Button variant="icon" glyph="<" onClick={onBack}>뒤로</Button>}
      </div>
      {title ? <h1 className="header__title">{title}</h1> : <span className="header__title" />}
      <div className="header__slot header__slot--right">{right}</div>
    </header>
  );
}
