// T8·T17 꾸미기: 산 것으로 트리를 꾸민다 (사는 것은 상점 #/shop).
// 나무·꼭대기·아래는 고정 자리라 골라 끼우기만 한다. 장식은 보관함에서 골라 원하는 곳을 눌러 달고,
// 끌어서 옮기고(T16), 누르면 골라져서 뗄 수 있다. 트리 이름은 짓거나 🎲 로 고른다(T23). 디자인 전이라 기능만 둔다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import JoinLine from '../../ui/JoinLine.jsx';
import TreeView from '../../ui/TreeView.jsx';
import { SECTIONS } from '../../ui/tree-items.js';
import { TREE_NAME_MAX_LENGTH, randomTreeName } from '../../ui/tree-names.js';
import ShareButton from '../../ui/ShareButton.jsx';
import Button from '../../components/Button/Button.jsx';
import { shareUrl } from '../../ui/share.js';
import { download, treePng } from '../../ui/tree-image.js';

export const meta = { title: '꾸미기', order: 60 };

const selectedStyle = { outline: '2px solid var(--accent)' };

export default function Tree() {
  const [playerId, setPlayerId] = useState(() => localStorage.getItem('playerId'));
  const [shop, setShop] = useState([]);
  const [tree, setTree] = useState(null);
  const [treeOpen, setTreeOpen] = useState(true);
  const [treeClosed, setTreeClosed] = useState(false); // 12/25 00:00 이 지나면 구경만
  const [selected, setSelected] = useState(null); // 보관함에서 고른 장식 itemId
  const [picked, setPicked] = useState(null); // 트리에 단 장식 중 고른 것의 순번
  const [nameDraft, setNameDraft] = useState('');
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
    api('/schedule').then((r) => {
      setTreeOpen(r.tree.open && !r.tree.closed);
      setTreeClosed(r.tree.closed);
    }, fail);
  }, []);

  useEffect(() => {
    if (playerId) api(`/tree/${playerId}`).then((next) => { setTree(next); setNameDraft(next.name); }, fail);
  }, [playerId]);

  function send(path, method, body) {
    setError(null);
    return api(`/tree/${playerId}${path}`, { method, body }).then(update, fail);
  }

  // 이름은 트리가 열리기 전에도 지을 수 있다(끝난 뒤엔 못 짓는다). 비우고 저장하면 "<닉네임>의 트리"로 돌아간다.
  function rename(event) {
    event.preventDefault();
    setError(null);
    api(`/tree/${playerId}/name`, { method: 'PUT', body: { name: nameDraft } }).then((next) => {
      update(next);
      setNameDraft(next.name);
    }, fail);
  }

  function place(x, y) {
    if (!selected) {
      setError('아래 장식 칸에서 달 장식을 먼저 골라 주세요');
      return;
    }
    send('/ornaments', 'POST', { itemId: selected, x, y });
  }

  if (!playerId) {
    return (
      <section>
        <h1>트리 꾸미기</h1>
        <JoinLine onJoined={setPlayerId} />
      </section>
    );
  }
  if (!tree) return <section><h1>트리 꾸미기</h1>{error ? <p className="error">{error}</p> : <p>트리 불러오는 중...</p>}</section>;

  const nameOf = (itemId) => shop.find((i) => i.itemId === itemId)?.name ?? itemId;
  const ownedOf = (kind) => tree.owned.filter((id) => shop.find((i) => i.itemId === id)?.kind === kind);

  return (
    <section>
      <h1>트리 꾸미기</h1>
      <p style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <span>남은 포인트 <strong data-testid="available">{tree.points.available}</strong></span>
        <span>단 장식 {tree.ornaments.length}개</span>
        <a href="#/shop">상점 가기</a>
      </p>
      {!treeOpen && <p style={{ color: 'var(--muted)' }}>{treeClosed ? '트리 꾸미기가 끝났어요. 이제 구경만 할 수 있어요.' : '트리는 22:00 에 열려요. 지금은 구경만 할 수 있어요.'}</p>}

      <form onSubmit={rename} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '8px 0' }}>
        <label>
          트리 이름{' '}
          <input value={nameDraft} disabled={treeClosed} maxLength={TREE_NAME_MAX_LENGTH} placeholder="비우면 닉네임의 트리" onChange={(e) => setNameDraft(e.target.value)} />
        </label>
        <button type="button" aria-label="랜덤 이름" disabled={treeClosed} onClick={() => setNameDraft(randomTreeName(nameDraft))}>🎲</button>
        <button type="submit" disabled={treeClosed || nameDraft.trim() === tree.name}>이름 저장</button>
      </form>
      <p style={{ textAlign: 'center', fontWeight: 'bold', margin: '8px 0 0' }} data-testid="tree-name">{tree.name}</p>

      <TreeView
        label="내 트리"
        slots={tree.slots}
        ornaments={tree.ornaments}
        onPlace={treeOpen ? place : undefined}
        onMove={treeOpen ? (i, x, y) => send(`/ornaments/${i}`, 'PATCH', { x, y }) : undefined}
        onSelect={treeOpen ? (i) => setPicked(picked === i ? null : i) : undefined}
        selectedIndex={picked}
      />
      {picked !== null && (
        <p style={{ textAlign: 'center' }}>
          <button type="button" onClick={() => send(`/ornaments/${picked}`, 'DELETE')}>떼기</button>{' '}
          <button type="button" onClick={() => setPicked(null)}>그대로 두기</button>
        </p>
      )}

      {SECTIONS.filter((s) => s.kind !== 'ornament').map((section) => (
        <div key={section.kind} role="group" aria-label={section.title} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '8px 0' }}>
          <strong style={{ minWidth: 48 }}>{section.title}</strong>
          {ownedOf(section.kind).map((itemId) => (
            <button key={itemId} type="button" disabled={!treeOpen} aria-pressed={tree.slots[section.kind] === itemId}
              style={tree.slots[section.kind] === itemId ? selectedStyle : undefined}
              onClick={() => send(`/slots/${section.kind}`, 'PUT', { itemId })}>
              {nameOf(itemId)}
            </button>
          ))}
          {section.kind !== 'tree' && tree.slots[section.kind] && (
            <button type="button" disabled={!treeOpen} onClick={() => send(`/slots/${section.kind}`, 'PUT', { itemId: null })}>비우기</button>
          )}
          {section.kind !== 'tree' && ownedOf(section.kind).length === 0 && <span style={{ color: 'var(--muted)' }}>상점에서 사면 여기 생겨요</span>}
        </div>
      ))}

      <div role="group" aria-label="장식" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', margin: '8px 0' }}>
        <strong style={{ minWidth: 48 }}>장식</strong>
        {shop.filter((item) => tree.inventory[item.itemId]).map((item) => (
          <button key={item.itemId} type="button" disabled={!treeOpen} aria-pressed={selected === item.itemId}
            style={selected === item.itemId ? selectedStyle : undefined}
            onClick={() => setSelected(selected === item.itemId ? null : item.itemId)}>
            {item.name} ×{tree.inventory[item.itemId]}
          </button>
        ))}
        {Object.keys(tree.inventory).length === 0 && <span style={{ color: 'var(--muted)' }}>보관함이 비었어요</span>}
      </div>
      <p style={{ color: 'var(--muted)' }}>
        {selected ? `${nameOf(selected)}: 트리에서 달 자리를 눌러 주세요.` : '장식을 고르고 트리를 누르면 달려요.'}
        <br />
        단 장식은 끌어서 옮기고 누르면 뗄 수 있어요.
      </p>
      {error && <p className="error">{error}</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', margin: '16px 0' }}>
        <ShareButton makeData={async () => ({
          title: '솔로 크리스마스',
          text: `${tree.name} 구경하고 좋아요 눌러 주세요.`,
          url: shareUrl(`trees?tree=${playerId}`),
          file: await treePng(tree),
        })}>내 트리 자랑하기</ShareButton>
        <Button variant="secondary" onClick={() => treePng(tree).then(download, (e) => setError(e.message))}>그림으로 저장</Button>
      </div>
      <p style={{ textAlign: 'center' }}><a href="#/finale">다 꾸몄어요</a></p>
    </section>
  );
}
