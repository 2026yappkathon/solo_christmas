// T14·T17 상점: 포인트로 사기만 한다. 나무·꼭대기·아래는 한 번 사면 계속 갖고, 장식은 보관함에 개수로 쌓인다.
// 끼우고 다는 것은 꾸미기(#/tree)에서 한다. 모양은 DESIGN.md 토큰·공통 버튼 (T42). 그림은 assets/tree/<itemId>.png (없으면 이모지).
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import Asset from '../../ui/Asset.jsx';
import JoinLine from '../../ui/JoinLine.jsx';
import { ORNAMENT_FALLBACK } from '../../ui/TreeView.jsx';
import { SECTIONS, isKeepsake } from '../../ui/tree-items.js';
import Button from '../../components/Button/Button.jsx';
import '../../ui/ui.css';

export const meta = { title: '상점', order: 55 };

// 트리 완성엔 장식 1개면 되니, 싼 자유 장식을 맨 위에 둔다 (T38).
const SHOP_SECTIONS = [...SECTIONS].sort((a, b) => (b.kind === 'ornament') - (a.kind === 'ornament'));

export default function Shop() {
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [items, setItems] = useState([]);
  const [tree, setTree] = useState(null);
  const [treeOpen, setTreeOpen] = useState(true);
  const [error, setError] = useState(null);

  function fail(e) {
    if (forgetIfPlayerGone(e)) {
      setPlayerId(null);
      setTree(null);
      return;
    }
    setError(e.message);
  }

  useEffect(() => {
    api('/tree/shop').then((r) => setItems(r.items), fail);
    // 트리 시간 전이거나 끝났으면(12/25 00:00 뒤) 사기 버튼을 잠근다 — 서버도 400 으로 막는다.
    api('/schedule').then((r) => setTreeOpen(r.tree.open && !r.tree.closed), fail);
  }, []);

  useEffect(() => {
    if (playerId) api(`/tree/${playerId}`).then(setTree, fail);
  }, [playerId]);

  function buy(itemId) {
    setError(null);
    api(`/tree/${playerId}/purchases`, { method: 'POST', body: { itemId } }).then(setTree, fail);
  }

  if (!playerId) {
    return (
      <section className="stack">
        <h1 className="screen-title">상점</h1>
        <JoinLine onJoined={setPlayerId} />
      </section>
    );
  }
  if (!tree) return <section className="stack"><h1 className="screen-title">상점</h1>{error ? <p className="error">{error}</p> : <p className="muted">불러오는 중...</p>}</section>;

  const available = tree.points.available;
  return (
    <section className="stack">
      <h1 className="screen-title">상점</h1>
      <p>남은 포인트 <strong data-testid="available">{available}</strong></p>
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
                    <Button aria-label={`${item.name} 사기`} disabled={!treeOpen || item.price > available} onClick={() => buy(item.itemId)}>
                      사기
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {error && <p className="error">{error}</p>}
      <a className="button button--secondary button--block u-px-box" href="#/tree">꾸미러 가기</a>
    </section>
  );
}
