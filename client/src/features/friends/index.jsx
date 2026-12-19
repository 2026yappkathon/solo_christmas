// T48 친구: 친구 목록(점수·등수·트리) + 닉네임#번호로 추가 + 초대 링크 공유. 하단 탭 대신 랭킹·내 정보에서 들어온다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import Button from '../../components/Button/Button.jsx';
import Name from '../../ui/Name.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';
import { inviteLink } from '../../ui/invite.js';
import { getPlayerId } from '../../ui/player.js';
import '../../ui/ui.css';
import './friends.css';

export const meta = { title: '친구', order: 85 };

// "닉네임#1234" 를 닉네임과 번호로 나눈다. 마지막 # 뒤만 번호로 본다.
function splitNameTag(text) {
  const at = text.lastIndexOf('#');
  return at < 0 ? { nickname: text.trim(), tag: '' } : { nickname: text.slice(0, at).trim(), tag: text.slice(at + 1).trim() };
}

export default function FriendsScreen() {
  const playerId = getPlayerId();
  if (!playerId) {
    return (
      <section className="stack">
        <h1 className="screen-title">친구</h1>
        <p className="muted">입장하면 친구를 맺을 수 있어요.</p>
        <a className="button button--primary button--block u-px-box" href="#/board">입장하러 가기</a>
      </section>
    );
  }
  return <Friends playerId={playerId} />;
}

function Friends({ playerId }) {
  const [friends, setFriends] = useState(null);
  const [nameTag, setNameTag] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api(`/friends/${playerId}`).then((r) => setFriends(r.friends), (e) => setError(e.message));
  }, [playerId]);

  async function add(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    setMessage(null);
    try {
      const r = await api('/friends', { method: 'POST', body: { playerId, ...splitNameTag(nameTag) } });
      setFriends(r.friends);
      setMessage(`${nameTag.trim()} 님과 친구가 됐어요`);
      setNameTag('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="stack">
      <h1 className="screen-title">친구</h1>

      <ShareButton variant="primary" block makeData={() => ({
        title: '솔로 크리스마스',
        text: '솔로 크리스마스에서 친구 해요. 링크로 들어오면 바로 친구가 돼요.',
        url: inviteLink(playerId, shareUrl),
      })}>친구 초대 링크 보내기</ShareButton>

      <form className="stack" onSubmit={add}>
        <label htmlFor="friend-name-tag"><strong>닉네임#번호로 추가</strong></label>
        <input id="friend-name-tag" className="u-px-box" placeholder="닉네임#1234" value={nameTag} onChange={(e) => setNameTag(e.target.value)} />
        <Button type="submit" variant="secondary" disabled={sending || !nameTag.includes('#')}>친구 추가</Button>
      </form>
      {message && <p role="status">{message}</p>}
      {error && <p className="error">{error}</p>}

      {!friends && !error && <p className="muted">불러오는 중...</p>}
      {friends?.length === 0 && <p className="muted">아직 친구가 없어요. 초대 링크를 보내 보세요.</p>}
      {friends?.length > 0 && (
        <ul className="stack friend-list" aria-label="친구 목록">
          {friends.map((f) => <FriendCard key={f.playerId} friend={f} />)}
        </ul>
      )}
      <a href="#/rankings">랭킹에서 친구끼리 순위 보기</a>
    </section>
  );
}

function FriendCard({ friend }) {
  return (
    <li>
      <a className="card friend-card u-px-box u-px-box--raised stack" href={`#/trees?tree=${encodeURIComponent(friend.playerId)}`}>
        <span className="between">
          <strong><Name nickname={friend.nickname} tag={friend.tag} /></strong>
          <span>{friend.totalPoints}점</span>
        </span>
        <span className="muted">{friend.treeName} · 장식 {friend.decorations}개</span>
        <span className="muted">
          {friend.games.length === 0 ? '아직 게임 기록이 없어요' : friend.games.map((g) => `${g.title} ${g.rank}위`).join(' · ')}
        </span>
      </a>
    </li>
  );
}
