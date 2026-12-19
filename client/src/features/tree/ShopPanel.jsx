// T14·T17 상점: 포인트로 사기만 한다. 나무·꼭대기·아래는 한 번 사면 계속 갖고, 장식은 보관함에 개수로 쌓인다.
// 트리 화면(#/tree)의 [상점] 보기에서 그린다. 트리·포인트 상태는 트리 화면이 갖고, 사면 onBuy 로 알린다.
// 그림은 assets/tree/<itemId>.png (없으면 이모지).
import Asset from '../../ui/Asset.jsx';
import { ORNAMENT_FALLBACK } from '../../ui/TreeView.jsx';
import { SECTIONS, isKeepsake } from '../../ui/tree-items.js';
import Button from '../../components/Button/Button.jsx';

// 트리 완성엔 장식 1개면 되니, 싼 자유 장식을 맨 위에 둔다 (T38).
const SHOP_SECTIONS = [...SECTIONS].sort((a, b) => (b.kind === 'ornament') - (a.kind === 'ornament'));

export default function ShopPanel({ items, tree, treeOpen, onBuy }) {
  const available = tree.points.available;
  return (
    <div className="stack">
      {!treeOpen && <p className="muted">상점은 트리와 같이 22:00 에 열려요.</p>}
      <p data-testid="shop-hint" className="muted">트리 완성엔 장식 1개만 있으면 돼요. 나무·꼭대기는 꾸미고 싶을 때 사요.</p>
      {SHOP_SECTIONS.map((section) => (
        <div key={section.kind} aria-label={`${section.title} 상품`} className="stack">
          <h2 className="section-title">{section.title}</h2>
          <ul className="list-plain">
            {items.filter((item) => item.kind === section.kind).map((item) => {
              const owned = isKeepsake(item.kind) && tree.owned.includes(item.itemId);
              return (
                <li key={item.itemId} className="card u-px-box between">
                  <Asset name={`tree/${item.itemId}`} fallback={ORNAMENT_FALLBACK[item.itemId] ?? '✨'} size={40} alt={item.name} />
                  <span className="grow">{item.name} · {item.price}P</span>
                  {!isKeepsake(item.kind) && <span className="muted">보관함 {tree.inventory[item.itemId] ?? 0}</span>}
                  {owned ? (
                    <span className="muted">가지고 있음</span>
                  ) : (
                    <Button aria-label={`${item.name} 사기`} disabled={!treeOpen || item.price > available} onClick={() => onBuy(item.itemId)}>
                      사기
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
