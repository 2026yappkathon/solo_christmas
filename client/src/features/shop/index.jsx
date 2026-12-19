// T14 상점: 포인트로 장식을 사서 보관함에 담는다. 다는 것은 트리 화면에서 한다.
// 디자인 전이라 기능만 둔다. 그림은 assets/tree/<itemId>.png (없으면 이모지).
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import Asset from '../../ui/Asset.jsx';
import JoinLine from '../../ui/JoinLine.jsx';
import { ORNAMENT_FALLBACK } from '../../ui/TreeView.jsx';

export const meta = { title: '상점', order: 55 };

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
    api('/schedule').then((r) => setTreeOpen(r.tree.open), fail);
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
      <section>
        <h1>상점</h1>
        <JoinLine onJoined={setPlayerId} />
      </section>
    );
  }
  if (!tree) return <section><h1>상점</h1>{error ? <p className="error">{error}</p> : <p>불러오는 중…</p>}</section>;

  const available = tree.points.available;
  return (
    <section>
      <h1>상점</h1>
      <p>남은 포인트 <strong data-testid="available">{available}</strong></p>
      {!treeOpen && <p style={{ color: 'var(--muted)' }}>상점은 트리와 같이 22:00 에 열려요.</p>}
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 8 }}>
        {items.map((item) => (
          <li key={item.itemId} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Asset name={`tree/${item.itemId}`} fallback={ORNAMENT_FALLBACK[item.itemId] ?? '✨'} size={40} alt={item.name} />
            <span style={{ flex: 1 }}>{item.name} · {item.price}P</span>
            <span style={{ color: 'var(--muted)' }}>보관함 {tree.inventory[item.itemId] ?? 0}</span>
            <button type="button" aria-label={`${item.name} 사기`} disabled={!treeOpen || item.price > available} onClick={() => buy(item.itemId)}>
              사기
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="error">{error}</p>}
      <p><a href="#/tree">트리에 달러 가기 →</a></p>
    </section>
  );
}
