import Asset from '../../ui/Asset.jsx';
import './Point.css';

// 포인트 표시 — 별 아이콘 + 숫자 (+ 선택 라벨). size s(16px, 헤더·줄 안) · m(24px, 결과·상점 강조)
// delta: true 면 앞에 + 를 붙인다 (이번에 받은 포인트)
export default function Point({ value = 0, size = 's', label, delta = false }) {
  const n = Math.max(0, Math.round(value)).toLocaleString('ko-KR');
  return (
    <span className={`point point--${size}`} aria-label={`${label ?? (delta ? '받은 포인트' : '포인트')} ${n}`}>
      {label && <span className="point__label" aria-hidden="true">{label}</span>}
      <Asset name="common/point" fallback="⭐" size={size === 'm' ? 24 : 16} className="point__icon is-pixel" />
      <span className="point__value" aria-hidden="true">{delta ? '+' : ''}{n}</span>
    </span>
  );
}
