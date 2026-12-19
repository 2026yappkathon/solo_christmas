// 트리 한 그루. 트리 꾸미기(T8)·완성 화면(T9)·트리 구경(T15)이 같이 쓴다.
// 그림은 assets/tree/tree.png · assets/tree/<itemId>.png 가 있으면 그것을, 없으면 SVG 트리와 이모지를 쓴다.
import { useRef, useState } from 'react';
import Asset, { assetUrl } from './Asset.jsx';
import { toRatio } from './tree-ratio.js';

export const ORNAMENT_FALLBACK = { star: '⭐', light: '💡', ball: '🔴', gift: '🎁', snow: '❄️' };
const ORNAMENT_SIZE = 32;
// 이만큼 움직여야 "끌기"로 본다. 그보다 작으면 "누르기"(선택).
const DRAG_THRESHOLD_PX = 6;

function FallbackTree() {
  return (
    <svg viewBox="0 0 300 400" width="100%" height="100%" aria-hidden="true">
      <rect x="130" y="330" width="40" height="55" fill="#7a4a2a" />
      <polygon points="150,30 60,170 240,170" fill="#2f8f4e" />
      <polygon points="150,100 40,260 260,260" fill="#2a7f45" />
      <polygon points="150,170 20,340 280,340" fill="#24703c" />
    </svg>
  );
}

// onPlace(x, y): 빈 곳을 누르면 · onMove(index, x, y): 단 장식을 끌어 놓으면(Promise 를 돌려주면 끝날 때까지 그 자리에 둔다) · onSelect(index): 단 장식을 누르면.
// 셋 다 없으면 구경만 한다.
export default function TreeView({ ornaments, onPlace, onMove, onSelect, selectedIndex = null, maxWidth = 360 }) {
  const treeUrl = assetUrl('tree/tree');
  const boxRef = useRef(null);
  const pressRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const editable = Boolean(onMove || onSelect);

  function click(event) {
    if (!onPlace) return;
    const { x, y } = toRatio(event.clientX, event.clientY, boxRef.current.getBoundingClientRect());
    onPlace(x, y);
  }

  function pointerDown(index, event) {
    if (!editable) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    pressRef.current = { index, startX: event.clientX, startY: event.clientY, moved: false };
  }

  function pointerMove(event) {
    const press = pressRef.current;
    if (!press || !onMove) return;
    const distance = Math.hypot(event.clientX - press.startX, event.clientY - press.startY);
    if (!press.moved && distance < DRAG_THRESHOLD_PX) return;
    press.moved = true;
    setDrag({ index: press.index, ...toRatio(event.clientX, event.clientY, boxRef.current.getBoundingClientRect()) });
  }

  function pointerUp(event) {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press) return;
    if (press.moved) {
      const { x, y } = toRatio(event.clientX, event.clientY, boxRef.current.getBoundingClientRect());
      // 응답이 올 때까지 놓은 자리에 두고, 성공·실패와 상관없이 그다음엔 서버 값으로 그린다.
      setDrag({ index: press.index, x, y });
      Promise.resolve(onMove(press.index, x, y)).finally(() => setDrag(null));
    } else if (onSelect) {
      onSelect(press.index);
    }
  }

  return (
    <div
      ref={boxRef}
      onClick={click}
      aria-label="내 트리"
      style={{
        position: 'relative', width: '100%', maxWidth, aspectRatio: '3 / 4', margin: '0 auto',
        cursor: onPlace ? 'crosshair' : 'default', userSelect: 'none',
        background: treeUrl ? `center / contain no-repeat url(${treeUrl})` : undefined,
      }}
    >
      {!treeUrl && <FallbackTree />}
      {ornaments.map((o, i) => {
        const at = drag?.index === i ? drag : o;
        const selected = selectedIndex === i;
        return (
          <span
            key={i}
            data-testid="ornament"
            aria-pressed={editable ? selected : undefined}
            title={editable ? '끌어서 옮기기 · 눌러서 고르기' : undefined}
            onPointerDown={(event) => pointerDown(i, event)}
            onPointerMove={pointerMove}
            onPointerUp={pointerUp}
            onClick={editable ? (event) => event.stopPropagation() : undefined}
            style={{
              position: 'absolute', left: `${at.x * 100}%`, top: `${at.y * 100}%`, transform: 'translate(-50%, -50%)',
              pointerEvents: editable ? 'auto' : 'none', cursor: editable ? 'grab' : 'default', lineHeight: 0,
              touchAction: editable ? 'none' : undefined,
              outline: selected ? '2px solid var(--accent)' : undefined, borderRadius: '50%',
            }}
          >
            <Asset name={`tree/${o.itemId}`} fallback={ORNAMENT_FALLBACK[o.itemId] ?? '✨'} size={ORNAMENT_SIZE} alt={o.itemId} />
          </span>
        );
      })}
    </div>
  );
}
