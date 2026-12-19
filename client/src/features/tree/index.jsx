// T8 트리 꾸미기: 보관함(T14 상점에서 산 장식)에서 골라 트리를 눌러 단다.
// 단 장식은 끌어서 옮기고(T16), 누르면 골라져서 떼기 버튼이 나온다. 뗀 장식은 보관함으로.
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
  const [picked, setPicked] = useState(null); // 트리에 단 장식 중 고른 것의 순번
  const [error, setError] = useState(null);

  function fail(e) {
    if (forgetIfPlayerGone(e)) {
      setPlayerId(null);
      setTree(null);
      return;
    }
    setError(e.message);
  }

  function update(next) {
    setTree(next);
    setPicked(null);
    if (selected && !next.inventory[selected]) setSelected(null);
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
      setError('먼저 아래 보관함에서 장식을 고르세요');
      return;
    }
    setError(null);
    api(`/tree/${playerId}/ornaments`, { method: 'POST', body: { itemId: selected, x, y } }).then(update, fail);
  }

  function move(index, x, y) {
    setError(null);
    return api(`/tree/${playerId}/ornaments/${index}`, { method: 'PATCH', body: { x, y } }).then(update, fail);
  }

  function remove(index) {
    setError(null);
    api(`/tree/${playerId}/ornaments/${index}`, { method: 'DELETE' }).then(update, fail);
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

  const owned = shop.filter((item) => tree.inventory[item.itemId]);
  return (
    <section>
      <h1>트리 꾸미기</h1>
      <p>남은 포인트 <strong data-testid="available">{tree.points.available}</strong> · 단 장식 {tree.ornaments.length}개</p>
      {!treeOpen && <p style={{ color: 'var(--muted)' }}>트리는 22:00 에 열려요. 지금은 구경만 할 수 있어요.</p>}

      <TreeView
        ornaments={tree.ornaments}
        onPlace={treeOpen ? place : undefined}
        onMove={treeOpen ? move : undefined}
        onSelect={treeOpen ? (i) => setPicked(picked === i ? null : i) : undefined}
        selectedIndex={picked}
      />
      {picked !== null && (
        <p style={{ textAlign: 'center' }}>
          <button type="button" onClick={() => remove(picked)}>떼기</button>{' '}
          <button type="button" onClick={() => setPicked(null)}>그대로 두기</button>
        </p>
      )}

      <div role="group" aria-label="보관함" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', margin: '12px 0' }}>
        {owned.map((item) => (
          <button
            key={item.itemId}
            type="button"
            disabled={!treeOpen}
            aria-pressed={selected === item.itemId}
            onClick={() => setSelected(item.itemId)}
            style={selected === item.itemId ? { outline: '2px solid var(--accent)' } : undefined}
          >
            {item.name} ×{tree.inventory[item.itemId]}
          </button>
        ))}
        {owned.length === 0 && <span style={{ color: 'var(--muted)' }}>보관함이 비었어요. <a href="#/shop">상점에서 사 오기</a></span>}
      </div>
      <p style={{ color: 'var(--muted)', textAlign: 'center' }}>
        {selected ? '트리에서 달 자리를 누르세요' : '보관함에서 장식을 고르세요'} · 단 장식은 끌어서 옮기고, 누르면 뗄 수 있어요
      </p>
      {error && <p className="error">{error}</p>}
      <p style={{ textAlign: 'center' }}><a href="#/shop">상점</a> · <a href="#/finale">다 꾸몄어요 → 완성</a></p>
    </section>
  );
}
