// 첫 화면. 입장 전이면 닉네임 입력, 입장 후면 오늘의 게임판을 보여준다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import Asset from '../../ui/Asset.jsx';
import Badge from '../../components/Badge/Badge.jsx';
import Button from '../../components/Button/Button.jsx';
import { clearPlayer, getPlayerId, setPlayer } from '../../ui/player.js';
import '../../ui/ui.css';
import SoloCheck from './SoloCheck.jsx';
import './board.css';
import Name from '../../ui/Name.jsx';

export const meta = { title: '게임판', order: -1 };

function openTime(iso) {
  return new Date(iso).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Seoul',
  });
}

function Entry({ onEnter }) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [isSolo, setIsSolo] = useState(null); // null = 인증 전. 판정은 저장하지 않는다.

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const player = await api('/players', { method: 'POST', body: { nickname: nickname.trim() } });
      setPlayer(player);
      onEnter(player.playerId);
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <section className="stack entry">
      <Asset name="common/logo" fallback="🎄" size={72} alt="솔로마스" />
      <h1>커플이 아님을 증명하세요</h1>
      <p className="muted">커플이 데이트하는 그 시간, 솔로들은 다 같이 게임해요. 미니게임 5판으로 포인트를 모아 오늘의 내 트리를 완성해요.</p>
      {isSolo === null ? (
        <SoloCheck onDone={setIsSolo} />
      ) : (
        <form className="stack" onSubmit={submit}>
          <div className="card u-px-box stack">
            <div>
              <Badge variant={isSolo ? 'success' : 'muted'}>{isSolo ? '솔로 인증 완료 · 입장권' : '커플 의심 · 관람객 이름표'}</Badge>
            </div>
            <span>{isSolo ? '통과! 오늘 밤은 우리끼리예요.' : '막지는 않아요. 손님으로 구경하고 가도 돼요.'}</span>
          </div>
          <input
            className="u-px-box"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="닉네임 (12자까지)"
            maxLength={12}
            aria-label="닉네임"
          />
          {error && <p className="error">{error}</p>}
          <Button type="submit" block disabled={sending || !nickname.trim()}>
            입장하기
          </Button>
        </form>
      )}
    </section>
  );
}

function Board({ playerId, onLeave }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api('/schedule'), api(`/players/${playerId}`)]).then(
      ([schedule, me]) => setData({ schedule, me }),
      (e) => setError(e.message),
    );
  }, [playerId]);

  if (error) {
    return (
      <section className="stack">
        <p className="error">{error}</p>
        <Button block onClick={onLeave}>
          다시 입장하기
        </Button>
      </section>
    );
  }
  if (!data) return <p className="muted">게임판을 불러오는 중...</p>;

  const { schedule, me } = data;
  const played = Object.fromEntries(me.games.map((g) => [g.gameId, g]));

  return (
    <section className="stack">
      <div className="between">
        <strong><Name nickname={me.nickname} tag={me.tag} /></strong>
        <span className="between points">
          <Asset name="common/point" fallback="⭐" size={20} alt="포인트" />
          {me.points.available}
        </span>
      </div>
      <h1 className="board-title">오늘의 솔로 게임 5판</h1>
      {schedule.demoMode && (
        <div>
          <Badge>데모: 전부 열림</Badge>
        </div>
      )}

      {schedule.games.map((game) => {
        const mine = played[game.gameId];
        const body = (
          <div className="between">
            <div>
              <div className="muted">{openTime(game.opensAt)} 오픈</div>
              <strong>{game.title}</strong>
            </div>
            <span className="muted">{mine ? `최고 ${mine.best}점 · ${mine.rank}위` : '아직 안 함'}</span>
          </div>
        );
        return game.open ? (
          <a key={game.gameId} className="card game-card u-px-box u-px-box--raised" data-played={Boolean(mine)} href={`#/${game.gameId}`}>
            {body}
          </a>
        ) : (
          <div key={game.gameId} className="card u-px-box" aria-disabled="true">
            {body}
          </div>
        );
      })}

      {schedule.tree.open ? (
        <a className="button button--primary button--block u-px-box" href="#/tree">
          트리 꾸미러 가기
        </a>
      ) : (
        <p className="muted">{openTime(schedule.tree.opensAt)}에 트리 꾸미기가 열려요.</p>
      )}
    </section>
  );
}

export default function BoardScreen() {
  const [playerId, setPlayerId] = useState(getPlayerId);

  function leave() {
    clearPlayer();
    setPlayerId(null);
  }

  return playerId ? <Board playerId={playerId} onLeave={leave} /> : <Entry onEnter={setPlayerId} />;
}
