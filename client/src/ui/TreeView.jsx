// 트리 한 그루. 트리 꾸미기(T8)·완성 화면(T9)·트리 구경(T15)이 같이 쓴다.
// 나무(slots.tree) · 꼭대기(slots.topper) · 아래(slots.base) 는 고정 자리, ornaments 는 자유 배치 (T17).
// 그림은 assets/tree/<itemId>.png 가 있으면 그것을, 없으면 SVG 나무와 이모지를 쓴다.
import { useRef, useState } from 'react';
import Asset, { assetUrl } from './Asset.jsx';
import { toRatio } from './tree-ratio.js';

export const ORNAMENT_FALLBACK = {
  fir: '🌲', snowy: '🌨️', golden: '🌟',
  star: '⭐', bow: '🎀',
  gift: '🎁', skirt: '🧣',
  ball: '🔴', light: '💡', snow: '❄️', bell: '🔔', candy: '🍭',
};
const ORNAMENT_SIZE = 32; // 16도트 그림의 2배
const TOPPER_SIZE = 48; // 16도트 그림의 3배
const BASE_SIZE = 64; // 16도트 그림의 4배
// 고정 자리 위치 (트리 상자 안 비율)
const TOPPER_AT = { x: 0.5, y: 0.07 };
const BASE_AT = { x: 0.5, y: 0.88 }; // 그림 아래 끝이 밑동(92%) 근처에 오게
// 장식 크기는 이 폭의 트리 기준. 트리 구경 카드처럼 작게 그리면 같은 비율로 줄인다.
const FULL_WIDTH = 360;
const DEFAULT_SLOTS = { tree: 'fir', topper: null, base: null };

// 그림이 없을 때 나무별 색
const TREE_COLORS = {
  fir: ['#2f8f4e', '#2a7f45', '#24703c'],
  snowy: ['#3d8f63', '#357f58', '#2d704d'],
  golden: ['#e0b43a', '#d4a52c', '#c4931f'],
};
// 이만큼 움직여야 "끌기"로 본다. 그보다 작으면 "누르기"(선택).
const DRAG_THRESHOLD_PX = 6;

function FallbackTree({ treeId }) {
  const [top, middle, bottom] = TREE_COLORS[treeId] ?? TREE_COLORS.fir;
  return (
    <svg viewBox="0 0 300 400" width="100%" height="100%" aria-hidden="true">
      <rect x="130" y="330" width="40" height="45" fill="#7a4a2a" />
      <polygon points="150,30 60,170 240,170" fill={top} />
      <polygon points="150,100 40,260 260,260" fill={middle} />
      <polygon points="150,170 20,340 280,340" fill={bottom} />
      {treeId === 'snowy' && (
        <g fill="#f4f8ff">
          <polygon points="150,30 128,64 172,64" />
          <polygon points="60,170 80,160 100,170" /><polygon points="200,170 220,160 240,170" />
          <polygon points="40,260 62,250 84,260" /><polygon points="216,260 238,250 260,260" />
          <polygon points="20,340 44,330 68,340" /><polygon points="232,340 256,330 280,340" />
        </g>
      )}
    </svg>
  );
}

function SlotItem({ itemId, at, size, testId }) {
  return (
    <span data-testid={testId} style={{ position: 'absolute', left: `${at.x * 100}%`, top: `${at.y * 100}%`, transform: 'translate(-50%, -50%)', pointerEvents: 'none', lineHeight: 0 }}>
      <Asset name={`tree/${itemId}`} fallback={ORNAMENT_FALLBACK[itemId] ?? '✨'} size={size} alt={itemId} />
    </span>
  );
}

// onPlace(x, y): 빈 곳을 누르면 · onMove(index, x, y): 단 장식을 끌어 놓으면(Promise 를 돌려주면 끝날 때까지 그 자리에 둔다) · onSelect(index): 단 장식을 누르면.
// 셋 다 없으면 구경만 한다.
export default function TreeView({ slots = DEFAULT_SLOTS, ornaments, onPlace, onMove, onSelect, selectedIndex = null, maxWidth = 360, label = '트리' }) {
  const scale = Math.min(1, maxWidth / FULL_WIDTH);
  const treeUrl = assetUrl(`tree/${slots.tree}`);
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
      aria-label={label}
      style={{
        position: 'relative', width: '100%', maxWidth, aspectRatio: '3 / 4', margin: '0 auto',
        cursor: onPlace ? 'crosshair' : 'default', userSelect: 'none',
        background: treeUrl ? `center / contain no-repeat url(${treeUrl})` : undefined,
      }}
    >
      {!treeUrl && <FallbackTree treeId={slots.tree} />}
      {slots.base && <SlotItem itemId={slots.base} at={BASE_AT} size={Math.round(BASE_SIZE * scale)} testId="base" />}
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
            <Asset name={`tree/${o.itemId}`} fallback={ORNAMENT_FALLBACK[o.itemId] ?? '✨'} size={Math.round(ORNAMENT_SIZE * scale)} alt={o.itemId} />
          </span>
        );
      })}
      {slots.topper && <SlotItem itemId={slots.topper} at={TOPPER_AT} size={Math.round(TOPPER_SIZE * scale)} testId="topper" />}
    </div>
  );
}
