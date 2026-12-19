// T15 트리 구경: 다른 사람 트리를 보고 좋아요를 누른다. 좋아요 최다는 "트리 인기상".
// 디자인 전이라 기능만 둔다. 트리 그림은 ui/TreeView.jsx 공용.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { getPlayerId } from '../../ui/player.js';
import TreeView from '../../ui/TreeView.jsx';
import Name from '../../ui/Name.jsx';
import Button from '../../components/Button/Button.jsx';

export const meta = { title: '트리 구경', order: 65 };

// 공유 링크(#/trees?tree=p_1)로 들어오면 그 트리를 맨 위에 둔다 (T31).
function sharedTreeId() {
  return new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tree');
}

export default function Trees() {
  const [trees, setTrees] = useState(null);
  const [error, setError] = useState(null);
  const playerId = getPlayerId();
  const focusId = sharedTreeId();

  useEffect(() => {
    const query = playerId ? `?playerId=${playerId}` : '';
    api(`/trees${query}`).then((r) => setTrees(r.trees), (e) => setError(e.message));
  }, [playerId]);

  function toggle(tree) {
    setError(null);
    const request = tree.likedByMe
      ? api(`/trees/${tree.playerId}/likes?playerId=${playerId}`, { method: 'DELETE' })
      : api(`/trees/${tree.playerId}/likes`, { method: 'POST', body: { playerId } });
    request.then(
      (r) => setTrees((list) => list.map((t) => (t.playerId === tree.playerId ? { ...t, ...r } : t))),
      (e) => setError(e.message),
    );
  }

  return (
    <section>
      <h1>트리 구경</h1>
      {!playerId && <p style={{ color: 'var(--muted)' }}>입장하면 좋아요를 누를 수 있어요.</p>}
      {error && <p className="error">{error}</p>}
      {!trees && !error && <p>불러오는 중...</p>}
      {trees?.length === 0 && <p style={{ color: 'var(--muted)' }}>아직 꾸민 트리가 없어요.</p>}
      {focusId && trees && !trees.some((t) => t.playerId === focusId) && <p style={{ color: 'var(--muted)' }}>공유받은 트리는 아직 장식이 없어서 목록에 없어요.</p>}
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
        {trees && [...trees].sort((a, b) => (b.playerId === focusId) - (a.playerId === focusId)).map((tree) => {
          const mine = tree.playerId === playerId;
          const shared = tree.playerId === focusId;
          return (
            <li key={tree.playerId} aria-label={tree.name} aria-current={shared || undefined} style={shared ? { outline: '4px solid var(--color-accent)', outlineOffset: 4 } : undefined}>
              <TreeView slots={tree.slots} ornaments={tree.ornaments} maxWidth={180} />
              <div style={{ display: 'grid', gap: 8, marginTop: 4 }}>
                <span><strong>{tree.name}</strong><br /><small style={{ color: 'var(--muted)' }}><Name nickname={tree.nickname} tag={tree.tag} />{mine ? ' (나)' : ''}</small></span>
                <Button variant={tree.likedByMe ? 'primary' : 'secondary'} block disabled={!playerId || mine} aria-pressed={tree.likedByMe} onClick={() => toggle(tree)}>
                  좋아요 {tree.likes}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
