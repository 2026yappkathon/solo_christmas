// T8 트리 꾸미기: 포인트로 장식을 골라 트리를 눌러 단다. 새로고침해도 서버에 남는다.
// 디자인이 나오기 전이라 기능만 둔다. 그림 자리는 ui/TreeView.jsx 의 Asset 이름을 따른다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import JoinLine from '../../ui/JoinLine.jsx';
import TreeView from '../../ui/TreeView.jsx';

export const meta = { title: '트리', order: 60 };

export default function Tree() {
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [shop, setShop] = useState([]);
  const [tree, setTree] = useState(null);
  const [treeOpen, setTreeOpen] = useState(true);
  const [selected, setSelected] = useState(null);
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
    api('/tree/shop').then((r) => setShop(r.items), fail);
    api('/schedule').then((r) => setTreeOpen(r.tree.open), fail);
  }, []);

  useEffect(() => {
    if (playerId) api(`/tree/${playerId}`).then(setTree, fail);
  }, [playerId]);

  function place(x, y) {
    if (!selected) {
      setError('먼저 아래에서 장식을 고르세요');
      return;
    }
    setError(null);
    api(`/tree/${playerId}/ornaments`, { method: 'POST', body: { itemId: selected, x, y } }).then(setTree, fail);
  }

  if (!playerId) {
    return (
      <section>
        <h1>트리 꾸미기</h1>
        <JoinLine onJoined={setPlayerId} />
      </section>
    );
  }
  if (!tree) return <section><h1>트리 꾸미기</h1>{error ? <p className="error">{error}</p> : <p>트리 불러오는 중…</p>}</section>;

  const available = tree.points.available;
  return (
    <section>
      <h1>트리 꾸미기</h1>
      <p>남은 포인트 <strong data-testid="available">{available}</strong> · 단 장식 {tree.ornaments.length}개</p>
      {!treeOpen && <p style={{ color: 'var(--muted)' }}>트리는 22:00 에 열려요. 지금은 구경만 할 수 있어요.</p>}

      <TreeView ornaments={tree.ornaments} onPlace={treeOpen ? place : undefined} />

      <div role="group" aria-label="장식" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', margin: '12px 0' }}>
        {shop.map((item) => (
          <button
            key={item.itemId}
            type="button"
            disabled={!treeOpen || item.price > available}
            aria-pressed={selected === item.itemId}
            onClick={() => setSelected(item.itemId)}
            style={selected === item.itemId ? { outline: '2px solid var(--accent)' } : undefined}
          >
            {item.name} {item.price}
          </button>
        ))}
      </div>
      <p style={{ color: 'var(--muted)', textAlign: 'center' }}>
        {selected ? '트리에서 달 자리를 누르세요' : '장식을 고르세요'}
      </p>
      {error && <p className="error">{error}</p>}
      <p style={{ textAlign: 'center' }}><a href="#/finale">다 꾸몄어요 → 완성</a></p>
    </section>
  );
}
