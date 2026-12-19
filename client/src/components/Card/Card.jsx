import './Card.css';

// 카드 — 게임판·결과·상점처럼 내용을 한 덩어리로 묶는 상자. 계단 모서리는 .u-px-box.
// tone: surface(진초록 면) · bg(검정 면) / raised: 픽셀 그림자 / title: 위 제목 줄(선택)
export default function Card({ title, tone = 'surface', raised = false, as: Tag = 'section', children, className = '', ...props }) {
  const cls = ['card', `card--${tone}`, raised && 'card--raised', 'u-px-box', className].filter(Boolean).join(' ');
  return (
    <Tag className={cls} {...props}>
      {title && <h2 className="card__title">{title}</h2>}
      {children}
    </Tag>
  );
}
