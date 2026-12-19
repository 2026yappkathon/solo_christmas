// 트리 한 그루. 트리 꾸미기(T8)와 완성 화면(T9)이 같이 쓴다.
// 그림은 assets/tree/tree.png · assets/tree/<itemId>.png 가 있으면 그것을, 없으면 SVG 트리와 이모지를 쓴다.
import Asset, { assetUrl } from './Asset.jsx';
import { toRatio } from './tree-ratio.js';

export const ORNAMENT_FALLBACK = { star: '⭐', light: '💡', ball: '🔴', gift: '🎁', snow: '❄️' };
const ORNAMENT_SIZE = 32;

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

// onPlace(x, y): 빈 곳을 누르면 · onRemove(index): 단 장식을 누르면. 둘 다 없으면 구경만.
export default function TreeView({ ornaments, onPlace, onRemove, maxWidth = 360 }) {
  const treeUrl = assetUrl('tree/tree');

  function click(event) {
    if (!onPlace) return;
    const { x, y } = toRatio(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
    onPlace(x, y);
  }

  return (
    <div
      onClick={click}
      aria-label="내 트리"
      style={{
        position: 'relative', width: '100%', maxWidth, aspectRatio: '3 / 4', margin: '0 auto',
        cursor: onPlace ? 'crosshair' : 'default', userSelect: 'none',
        background: treeUrl ? `center / contain no-repeat url(${treeUrl})` : undefined,
      }}
    >
      {!treeUrl && <FallbackTree />}
      {ornaments.map((o, i) => (
        <span
          key={i}
          data-testid="ornament"
          title={onRemove ? '눌러서 떼기' : undefined}
          onClick={onRemove ? (event) => { event.stopPropagation(); onRemove(i); } : undefined}
          style={{
            position: 'absolute', left: `${o.x * 100}%`, top: `${o.y * 100}%`, transform: 'translate(-50%, -50%)',
            pointerEvents: onRemove ? 'auto' : 'none', cursor: onRemove ? 'pointer' : 'default', lineHeight: 0,
          }}
        >
          <Asset name={`tree/${o.itemId}`} fallback={ORNAMENT_FALLBACK[o.itemId] ?? '✨'} size={ORNAMENT_SIZE} alt={o.itemId} />
        </span>
      ))}
    </div>
  );
}
