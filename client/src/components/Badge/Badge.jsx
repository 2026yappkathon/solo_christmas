import './Badge.css';

// DESIGN.md 9.2 — size s(12px) · m(24px, 결과 카드), variant accent · success · muted
export default function Badge({ size = 's', variant = 'accent', children, ...props }) {
  return (
    <span className={`badge badge--${size} badge--${variant} u-px-box`} {...props}>
      {children}
    </span>
  );
}
