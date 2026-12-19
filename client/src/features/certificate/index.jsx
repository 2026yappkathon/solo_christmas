// T34 기록증 공유 화면: #/certificate?player=<playerId>. 입장하지 않은 사람도 남의 기록증을 읽기만 한다.
// 완성 화면의 "기록증 공유하기" 링크가 여기로 온다. 아래 "나도 하러 가기" 가 새 사람이 들어오는 길이다.
// 칭호는 GET /api/awards — AI 칭호는 서버가 같은 기록이면 저장해 둔 것을 돌려줘 Claude 를 다시 부르지 않는다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import Certificate from '../../ui/Certificate.jsx';

// nav 에는 안 보인다 — 링크로만 들어오는 화면.
export const meta = { title: '기록증', order: 75, hidden: true };

function sharedPlayerId() {
  return new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('player');
}

export default function SharedCertificate() {
  const [playerId] = useState(sharedPlayerId);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!playerId) return;
    Promise.all([api(`/awards/${playerId}`), api(`/tree/${playerId}`), api('/schedule')]).then(
      ([awards, tree, schedule]) => setData({ awards, tree, games: schedule.games }),
      (e) => setError(e.status === 404 ? '기록증을 찾을 수 없어요. 서버가 다시 시작되면 기록이 사라질 수 있어요.' : e.message),
    );
  }, [playerId]);

  const join = (
    <p style={{ textAlign: 'center', margin: '24px 0' }}>
      <a className="button button--primary u-px-box" href="#/board">나도 하러 가기</a>
    </p>
  );

  if (!playerId || error) {
    return (
      <section>
        <h1>기록증</h1>
        <p className="error">{error ?? '링크에 기록증 주인이 없어요.'}</p>
        {join}
      </section>
    );
  }
  if (!data) return <section><h1>기록증</h1><p>기록증을 펼치는 중…</p></section>;

  return (
    <section>
      <h1>{data.awards.record.nickname} 님의 솔로 크리스마스</h1>
      <Certificate awards={data.awards} tree={data.tree} games={data.games} treeLabel={`${data.awards.record.nickname} 님의 트리`} />
      <p style={{ textAlign: 'center' }}>커플이 데이트하는 그 시간, 솔로들은 다 같이 게임한다.</p>
      {join}
    </section>
  );
}
