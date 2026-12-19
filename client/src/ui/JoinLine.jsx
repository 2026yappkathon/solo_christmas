// 입장 한 줄. 닉네임으로 POST /api/players 후 localStorage `playerId` 에 저장한다 (docs/contract.md).
import { useState } from 'react';
import { api } from '../api.js';

export default function JoinLine({ onJoined, label = '먼저 입장하세요' }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState(null);

  function join(event) {
    event.preventDefault();
    setError(null);
    api('/players', { method: 'POST', body: { nickname } }).then((player) => {
      localStorage.setItem('playerId', player.playerId);
      onJoined(player.playerId);
    }, (e) => setError(e.message));
  }

  return (
    <form onSubmit={join} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ color: 'var(--muted)' }}>{label}</span>
      <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" maxLength={12} required />
      <button type="submit">입장</button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}
