import './Button.css';

// glyph: 아이콘 SVG(8.5)가 오기 전까지 icon variant 에 보여 줄 글자. 아이콘이 오면 icon 으로 바꾼다.
export default function Button({ variant = 'primary', block = false, icon, glyph, children, ...props }) {
  const cls = ['button', `button--${variant}`, block && 'button--block', 'u-px-box'].filter(Boolean).join(' ');
  return (
    <button type="button" className={cls} {...props}>
      {icon && <img className="button__icon is-pixel" src={icon} alt="" width={variant === 'icon' ? 32 : 16} height={variant === 'icon' ? 32 : 16} />}
      {!icon && glyph && <span aria-hidden="true">{glyph}</span>}
      <span className={variant === 'icon' ? 'u-visually-hidden' : 'button__label'}>{children}</span>
    </button>
  );
}
