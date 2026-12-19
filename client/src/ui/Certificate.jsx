// 기록증 한 장 — 완성 화면(내 것)과 공유 화면(#/certificate?id=, 남의 것, 읽기 전용)이 같이 쓴다 (T34).
// awards = GET /api/awards/{id}, tree = GET /api/tree/{id}, games = GET /api/schedule 의 games.
import TreeView from './TreeView.jsx';
import Emblem, { glyphFor } from './Emblem.jsx';
import Name from './Name.jsx';

const EVENT_DATE = '2026년 12월 24일';

// 큰 메달은 AI 가 지은 나만의 칭호. AI 가 실패하면 받은 칭호 첫 번째를 쓴다.
export function heroOf({ aiTitle, titles }) {
  if (aiTitle) return { name: aiTitle.name, glyph: '★' };
  return titles[0] && { name: titles[0].name, glyph: glyphFor(titles[0].id) };
}

export default function Certificate({ awards, tree, games, treeLabel = '내 트리' }) {
  const { record, titles, aiTitle } = awards;
  const hero = heroOf(awards);
  const gameTitle = (gameId) => games.find((g) => g.gameId === gameId)?.title ?? gameId;
  const rows = [
    ['지옥 보낸 커플', `${record.couplesSent ?? 0}쌍`],
    ['한 게임', `${record.gamesPlayed} / ${games.length || 5}개`],
    ['판 수', `${record.plays}판`],
    ['모은 포인트', `${record.totalPoints}`],
    ['최고 등수', record.bestRank ? `${gameTitle(record.bestRank.gameId)} ${record.bestRank.rank}위` : '—'],
    ['단 장식', `${record.ornaments}개`],
  ];

  return (
    <article aria-label="기록증" className="certificate">
      <h2>커플 헌터 자격증</h2>

      {hero && (
        <div aria-label={aiTitle ? '나만의 칭호' : undefined}>
          <Emblem name={hero.name} glyph={hero.glyph} size="large" shine />
          {aiTitle && <p className="certificate__line">{aiTitle.line}</p>}
        </div>
      )}

      <p className="certificate__name"><Name nickname={record.nickname} tag={record.tag} /></p>
      <p className="certificate__text">위 사람은 2026년 크리스마스 밤 커플을 지옥으로 보내 크리스마스 탈환에 앞장섰기에 커플 헌터 자격을 드립니다.</p>

      <ul aria-label="받은 칭호" className="certificate__titles">
        {titles.map((t) => (
          <li key={t.id}>
            <Emblem glyph={glyphFor(t.id)} metal={t.id.startsWith('champion-') ? 'gold' : 'silver'} />
            <strong>{t.name}</strong>
            <small>{t.reason}</small>
          </li>
        ))}
      </ul>

      <dl>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: 'contents' }}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <div className="certificate__tree">
        <p className="certificate__tree-name" data-testid="tree-name">{tree.name}</p>
        <TreeView slots={tree.slots} ornaments={tree.ornaments} maxWidth={240} label={treeLabel} />
      </div>

      <div className="certificate__footer">
        <p className="certificate__date">{EVENT_DATE}</p>
        <span className="certificate__stamp" aria-label="솔로 인증 도장">솔로<br />인증</span>
      </div>
    </article>
  );
}
