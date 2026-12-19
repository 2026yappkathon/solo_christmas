// T8·T17 트리: 위에 내 트리, 아래 [꾸미기 | 상점] 전환. 상점에서 사면 같은 화면의 트리·포인트가 바로 바뀐다.
// #/tree?view=shop 으로 오면 상점 보기로 연다 (#/shop 도 여기로 넘어온다).
// 나무·꼭대기·아래는 고정 자리라 골라 끼우기만 한다. 장식은 보관함에서 골라 원하는 곳을 눌러 달고,
// 끌어서 옮기고(T16), 누르면 골라져서 뗄 수 있다. 트리 이름은 짓거나 🎲 로 고른다(T23). 모양은 DESIGN.md 토큰·공통 버튼 (T42).
import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import NeedEntry from '../../ui/NeedEntry.jsx';
import TreeView from '../../ui/TreeView.jsx';
import { SECTIONS } from '../../ui/tree-items.js';
import { TREE_NAME_MAX_LENGTH, randomTreeName } from '../../ui/tree-names.js';
import ShopPanel from './ShopPanel.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import Button from '../../components/Button/Button.jsx';
import { shareUrl } from '../../ui/share.js';
import { download, treePng } from '../../ui/tree-image.js';
import '../../ui/ui.css';

export const meta = { title: '꾸미기', order: 60 };

const chip = (on) => `button button--secondary u-px-box${on ? ' is-selected' : ''}`;

const VIEWS = [
  { id: 'decorate', label: '꾸미기' },
  { id: 'shop', label: '상점' },
];

function viewFromHash() {
  const view = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('view');
  return VIEWS.some((v) => v.id === view) ? view : 'decorate';
}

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
  const [view, setView] = useState(viewFromHash);

  // 같은 #/tree 화면 안에서 ?view= 만 바뀌면 화면이 다시 만들어지지 않으므로 직접 따라간다.
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  function choose(next) {
    setView(next);
    setPicked(null);
    setError(null);
    history.replaceState(null, '', next === 'shop' ? '#/tree?view=shop' : '#/tree');
  }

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

  // 요청 하나가 끝나기 전에는 다음 요청을 보내지 않는다. 떼기를 두 번 누르면 번호가 당겨진 옆 장식이 떨어졌다 (위험 스캔 F5).
  // state 는 다음 렌더까지 안 바뀌어 빠른 두 번 클릭을 못 막으므로 ref 로 막고, state 는 버튼 표시에만 쓴다.
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  function send(path, method, body) {
    if (sending.current) return Promise.resolve();
    sending.current = true;
    setBusy(true);
    setError(null);
    return api(`/tree/${playerId}${path}`, { method, body }).then(update, fail).finally(() => {
      sending.current = false;
      setBusy(false);
    });
  }

  // 사기는 잠그지 않는다 — 같은 장식을 연달아 사는 것은 정상이다.
  function buy(itemId) {
    setError(null);
    api(`/tree/${playerId}/purchases`, { method: 'POST', body: { itemId } }).then(update, fail);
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
      <section className="stack">
        <h1 className="screen-title">내 트리</h1>
        <NeedEntry next="tree" />
      </section>
    );
  }
  if (!tree) return <section className="stack"><h1 className="screen-title">내 트리</h1>{error ? <p className="error">{error}</p> : <p className="muted">트리 불러오는 중...</p>}</section>;

  const nameOf = (itemId) => shop.find((i) => i.itemId === itemId)?.name ?? itemId;
  const ownedOf = (kind) => tree.owned.filter((id) => shop.find((i) => i.itemId === id)?.kind === kind);

  return (
    <section className="stack">
      <h1 className="screen-title">내 트리</h1>
      <p className="row-wrap">
        <span>남은 포인트 <strong data-testid="available">{tree.points.available}</strong></span>
        <span>단 장식 {tree.ornaments.length}개</span>
      </p>
      {!treeOpen && <p className="muted">{treeClosed ? '트리 꾸미기가 끝났어요. 이제 구경만 할 수 있어요.' : '트리는 22:00 에 열려요. 지금은 구경만 할 수 있어요.'}</p>}
      <p className="text-center" data-testid="tree-name"><strong>{tree.name}</strong></p>

      <TreeView
        label="내 트리"
        slots={tree.slots}
        ornaments={tree.ornaments}
        onPlace={treeOpen && view === 'decorate' ? place : undefined}
        onMove={treeOpen && view === 'decorate' ? (i, x, y) => send(`/ornaments/${i}`, 'PATCH', { x, y }) : undefined}
        onSelect={treeOpen && view === 'decorate' ? (i) => setPicked(picked === i ? null : i) : undefined}
        selectedIndex={view === 'decorate' ? picked : null}
      />
      {view === 'decorate' && picked !== null && (
        <div className="row-wrap row-center">
          <Button disabled={busy} onClick={() => send(`/ornaments/${picked}`, 'DELETE')}>떼기</Button>
          <Button variant="secondary" onClick={() => setPicked(null)}>그대로 두기</Button>
        </div>
      )}

      <div role="tablist" aria-label="트리 메뉴" className="segmented">
        {VIEWS.map((v) => (
          <Button key={v.id} role="tab" id={`tree-tab-${v.id}`} aria-selected={view === v.id} aria-controls="tree-panel"
            className={chip(view === v.id)} onClick={() => choose(v.id)}>
            {v.label}
          </Button>
        ))}
      </div>

      <div role="tabpanel" id="tree-panel" aria-labelledby={`tree-tab-${view}`} className="stack">
      {view === 'shop' ? (
        <ShopPanel items={shop} tree={tree} treeOpen={treeOpen} onBuy={buy} />
      ) : (<>
      <form onSubmit={rename} className="row-wrap">
        <label>
          트리 이름{' '}
          <input className="field u-px-box" value={nameDraft} disabled={treeClosed} maxLength={TREE_NAME_MAX_LENGTH} placeholder="비우면 닉네임의 트리" onChange={(e) => setNameDraft(e.target.value)} />
        </label>
        <Button variant="icon" glyph="🎲" aria-label="랜덤 트리 이름" disabled={treeClosed} onClick={() => setNameDraft(randomTreeName(nameDraft))}>랜덤 트리 이름</Button>
        <Button type="submit" variant="secondary" disabled={treeClosed || nameDraft.trim() === tree.name}>트리 이름 저장</Button>
      </form>
      <p className="muted">트리 이름은 내 닉네임과 따로예요. 닉네임은 내 정보에서 바꿔요.</p>

      {SECTIONS.filter((s) => s.kind !== 'ornament').map((section) => (
        <div key={section.kind} role="group" aria-label={section.title} className="row-wrap">
          <strong className="section-title">{section.title}</strong>
          {ownedOf(section.kind).map((itemId) => (
            <Button key={itemId} disabled={!treeOpen} aria-pressed={tree.slots[section.kind] === itemId}
              className={chip(tree.slots[section.kind] === itemId)}
              onClick={() => send(`/slots/${section.kind}`, 'PUT', { itemId })}>
              {nameOf(itemId)}
            </Button>
          ))}
          {section.kind !== 'tree' && tree.slots[section.kind] && (
            <Button variant="secondary" disabled={!treeOpen} onClick={() => send(`/slots/${section.kind}`, 'PUT', { itemId: null })}>비우기</Button>
          )}
          {section.kind !== 'tree' && ownedOf(section.kind).length === 0 && <span className="muted">상점에서 사면 여기 생겨요</span>}
        </div>
      ))}

      <div role="group" aria-label="장식" className="row-wrap">
        <strong className="section-title">장식</strong>
        {shop.filter((item) => tree.inventory[item.itemId]).map((item) => (
          <Button key={item.itemId} disabled={!treeOpen} aria-pressed={selected === item.itemId}
            className={chip(selected === item.itemId)}
            onClick={() => setSelected(selected === item.itemId ? null : item.itemId)}>
            {item.name} ×{tree.inventory[item.itemId]}
          </Button>
        ))}
        {Object.keys(tree.inventory).length === 0 && <span className="muted">보관함이 비었어요</span>}
      </div>
      <p className="muted">
        {selected ? `${nameOf(selected)}: 트리에서 달 자리를 눌러 주세요.` : '장식을 고르고 트리를 누르면 달려요.'}
        <br />
        단 장식은 끌어서 옮기고 누르면 뗄 수 있어요.
      </p>
      <div className="row-wrap row-center">
        <ShareButton makeData={async () => ({
          title: '솔로 크리스마스',
          text: `${tree.name} 구경하고 좋아요 눌러 주세요.`,
          url: shareUrl(`trees?tree=${playerId}`),
          file: await treePng(tree),
        })}>내 트리 자랑하기</ShareButton>
        <Button variant="secondary" onClick={() => treePng(tree).then(download, (e) => setError(e.message))}>그림으로 저장</Button>
      </div>
      </>)}
      </div>
      {error && <p className="error">{error}</p>}
      <a className="button button--primary button--block u-px-box" href="#/finale">다 꾸몄어요</a>
    </section>
  );
}
