import Button from '../Button/Button.jsx';
import './StatusMessage.css';

// 불러오는 중 · 비어 있음 · 오류를 한 모양으로. 오류도 글자는 흰색, 빨강은 앞 표시(■)에만 쓴다 (DESIGN.md 3장: 빨강 16px 글자 금지).
// kind: loading · empty · error / action: { label, onClick } 이면 아래 버튼 하나
const MARK = { loading: '', empty: '·', error: '!' };
const DEFAULT_TEXT = { loading: '불러오는 중', empty: '아직 아무것도 없어요', error: '문제가 생겼어요. 다시 시도해 주세요' };

export default function StatusMessage({ kind = 'loading', children, action }) {
  const text = children ?? DEFAULT_TEXT[kind];
  return (
    <div className={`status-message status-message--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <p className="status-message__text">
        {kind !== 'loading' && <span className="status-message__mark" aria-hidden="true">{MARK[kind]}</span>}
        <span>{text}</span>
        {kind === 'loading' && (
          <span className="status-message__dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span>
        )}
      </p>
      {action && <Button variant="secondary" onClick={action.onClick}>{action.label}</Button>}
    </div>
  );
}
