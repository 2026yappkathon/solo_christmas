import { useEffect, useId, useRef } from 'react';
import Button from '../Button/Button.jsx';
import './BottomSheet.css';

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// DESIGN.md 9.4 — 모달은 바텀시트로만. 열리면 첫 버튼에 포커스, Tab 은 시트 안에서만 돈다,
// Esc 로 닫고, 닫히면 연 버튼으로 포커스가 돌아간다. 뒤 배경은 불투명.
export default function BottomSheet({ title, onClose, actions, children, closeLabel = '닫기' }) {
  const sheetRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const opener = document.activeElement;
    const sheet = sheetRef.current;
    const items = () => [...sheet.querySelectorAll(FOCUSABLE)];
    const first = sheet.querySelector('.sheet__body button, .sheet__actions button') ?? items()[0];
    first?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'Tab') {
        const list = items();
        if (!list.length) return;
        const [head, tail] = [list[0], list[list.length - 1]];
        if (event.shiftKey && document.activeElement === head) { event.preventDefault(); tail.focus(); }
        else if (!event.shiftKey && document.activeElement === tail) { event.preventDefault(); head.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, [onClose]);

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div ref={sheetRef} className="sheet u-px-box" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="sheet__header">
          <h2 id={titleId}>{title}</h2>
          <Button variant="icon" glyph="×" onClick={onClose}>{closeLabel}</Button>
        </div>
        {children && <div className="sheet__body">{children}</div>}
        {actions && <div className="sheet__actions">{actions}</div>}
      </div>
    </>
  );
}
