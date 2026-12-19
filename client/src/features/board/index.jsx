// 첫 화면. 입장 전이면 닉네임 입력, 입장 후면 오늘의 게임판을 보여준다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import Asset from '../../ui/Asset.jsx';
import Badge from '../../components/Badge/Badge.jsx';
import Button from '../../components/Button/Button.jsx';
import Header from '../../components/Header/Header.jsx';
import { clearPlayer, getPendingScore, getPlayerId, nextScreen, setPlayer, submitPendingScore } from '../../ui/player.js';
import '../../ui/ui.css';
import SoloCheck from './SoloCheck.jsx';
import Prologue, { LINES as PROLOGUE_LINES, prologueSeen } from './Prologue.jsx';
import Landing from './Landing.jsx';
import SoloCat from '../../ui/SoloCat.jsx';
import './board.css';
import Name from '../../ui/Name.jsx';
import { acceptPendingInvite, rememberInvite } from '../../ui/invite.js';
import { OperationGauge } from '../../ui/Operation.jsx';

const PLAYER_GONE = 404;

export const meta = { title: '게임판', order: -1 };

function openTime(iso) {
  return new Date(iso).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Seoul',
  });
}

// 게임마다 크리스마스 탈환 작전의 미션 한 줄 (게임판 카드 제목 아래).
const MISSIONS = {
  'couple-catch': '굴뚝에서 튀어나오는 커플을 잡아 지옥으로',
  'couple-slice': '커플템을 박살 내 커플 기운을 꺾어라',
  'solo-find': '커플 거리에 갇힌 솔로 동지 5명을 구출하라',
  'couple-split': '손잡은 커플 사이로 달려가 갈라놓아라',
  'santa-map': '커플 명소에 번개를 떨어뜨려라',
};

function Entry({ onEnter, onReplay, onBack }) {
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
      <Header onBack={onBack} />
      <Asset name="common/logo" fallback="🎄" size={72} alt="솔로마스" />
      <h1>솔로 천국 입국 심사</h1>
      <p className="muted">커플은 지옥으로, 솔로는 천국으로. 미션 5개로 커플을 지옥에 보내고, 모은 포인트로 솔로 천국의 트리를 완성해요.</p>
      <button type="button" className="link-button" onClick={onReplay}>솔로냥 이야기 다시 보기</button>
      <a href="#/me">다른 기기에서 하던 거 이어 하기</a>
      {getPendingScore() && (
        <p className="card" role="status" data-testid="pending-score">방금 한 판 {getPendingScore().score}점 — 입장하면 이 점수가 기록돼요.</p>
      )}
      {isSolo === null ? (
        <SoloCheck onDone={setIsSolo} />
      ) : (
        <form className="stack" onSubmit={submit}>
          <div className="card u-px-box stack">
            <div>
              <Badge variant={isSolo ? 'success' : 'muted'}>{isSolo ? '솔로 인증 완료 · 입장권' : '커플 의심 · 관람객 이름표'}</Badge>
            </div>
            <span>{isSolo ? '통과! 오늘 밤 커플 지옥행 요원으로 임명한다냥.' : '수상하다냥… 그래도 관람객으로는 들어와도 된다냥.'}</span>
          </div>
          <input
            className="u-px-box"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="요원 닉네임 (12자까지)"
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
  const [attempt, setAttempt] = useState(0); // "다시 시도"를 누를 때마다 올려 다시 불러온다

  // 입장 전에 끝낸 판이 있으면 먼저 기록하고 결과 화면으로 간다 (공유 링크로 게임부터 온 사람).
  useEffect(() => {
    submitPendingScore().catch((e) => setError(e));
  }, [playerId]);

  // 친구 초대 링크(#/board?invite=)로 왔으면 친구를 맺는다 (T48). 실패해도 게임판은 그대로 보여 준다.
  const [invited, setInvited] = useState(null);
  useEffect(() => {
    acceptPendingInvite().then(
      (r) => r && setInvited('초대한 친구와 친구가 됐어요.'),
      (e) => setInvited(`친구를 맺지 못했어요. ${e.message}`),
    );
  }, [playerId]);

  useEffect(() => {
    setError(null);
    Promise.all([api('/schedule'), api(`/players/${playerId}`), api(`/tree/${playerId}`)]).then(
      ([schedule, me, tree]) => setData({ schedule, me, tree }),
      setError,
    );
  }, [playerId, attempt]);

  // 404(서버가 플레이어를 잃음)일 때만 입장 정보를 지운다. 깨어나는 중(502)·네트워크 오류는 다시 불러오기만 한다.
  if (error && error.status === PLAYER_GONE) {
    return (
      <section className="stack">
        <p className="error">서버에서 내 기록을 찾지 못했어요. 다시 입장해 주세요.</p>
        <Button block onClick={onLeave}>
          다시 입장하기
        </Button>
      </section>
    );
  }
  if (error) {
    return (
      <section className="stack">
        <p className="error">게임판을 불러오지 못했어요. 서버가 깨어나는 중일 수 있어요. ({error.message})</p>
        <Button block onClick={() => setAttempt((n) => n + 1)}>
          다시 시도
        </Button>
      </section>
    );
  }
  if (!data) return <p className="muted">게임판을 불러오는 중...</p>;

  const { schedule, me, tree } = data;
  const played = Object.fromEntries(me.games.map((g) => [g.gameId, g]));
  // 완성 화면과 같은 기준: 자유 장식 + 꼭대기 + 아래 중 하나라도 있으면 완성할 수 있다.
  const decorations = tree.ornaments.length + (tree.slots?.topper ? 1 : 0) + (tree.slots?.base ? 1 : 0);

  return (
    <section className="stack">
      <div className="between">
        <strong><Name nickname={me.nickname} tag={me.tag} /></strong>
        <span className="between points">
          <Asset name="common/point" fallback="⭐" size={20} alt="포인트" />
          {me.points.available}
        </span>
      </div>
      {invited && <p className="card u-px-box" role="status" data-testid="invite-status">{invited} <a href="#/friends">친구 보기</a></p>}
      <OperationGauge />
      <h1 className="board-title">커플 지옥행 미션 5개</h1>
      <div className="board-cat">
        <SoloCat size={3} bob={false} />
        <p className="card u-px-box board-cat__line">미션을 깰 때마다 커플이 지옥으로 간다냥. 포인트로 우리 트리도 꾸미자냥!</p>
      </div>
      <Progress games={schedule.games} played={played} decorations={decorations} />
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
              {MISSIONS[game.gameId] && <div className="muted mission-line">{MISSIONS[game.gameId]}</div>}
            </div>
            <span className="muted game-status">{mine ? `최고 ${mine.best}점 · ${mine.rank}위` : '아직 안 함'}</span>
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

// 듀오링고식 진행 막대 (T38): 몇 판 했는지와 트리 완성까지 남은 것.
function Progress({ games, played, decorations }) {
  const done = games.filter((g) => played[g.gameId]).length;
  return (
    <div className="progress" data-testid="board-progress">
      <div className="between">
        <strong>{done}/{games.length}판</strong>
        <span className="muted">{decorations > 0 ? `트리 장식 ${decorations}개 · 완성할 수 있어요` : '장식 1개 달면 트리 완성'}</span>
      </div>
      <div className="progress__bar" role="progressbar" aria-label="오늘 한 게임" aria-valuemin={0} aria-valuemax={games.length} aria-valuenow={done}>
        {games.map((g) => (
          <span key={g.gameId} className="u-px-box" data-done={Boolean(played[g.gameId])} />
        ))}
      </div>
    </div>
  );
}

export default function BoardScreen() {
  useState(() => rememberInvite()); // 첫 렌더 때 한 번만: 초대 링크의 ?invite= 를 맡겨 둔다
  const [playerId, setPlayerId] = useState(getPlayerId);
  // 입장 전 흐름: 랜딩 → (처음이면) 프롤로그 → 입국 심사.
  // 다른 화면에서 입장하러 왔거나(?next=) 입장 전에 끝낸 판이 있으면 바로 입국 심사로.
  const [step, setStep] = useState(() =>
    window.location.hash.includes('next=') || getPendingScore() ? 'entry' : 'landing',
  );
  const [cameFrom, setCameFrom] = useState(null); // 입국 심사 바로 전 화면: 'landing' | 'story' | null(다른 화면에서 옴)
  function go(next) {
    setCameFrom(step);
    setStep(next);
  }
  // 입국 심사의 뒤로: 바로 전 화면으로. 다른 화면에서 왔으면 브라우저 뒤로.
  function backFromEntry() {
    if (cameFrom === 'story') return setStep('story-end');
    if (cameFrom === 'landing') return setStep('landing');
    window.history.back();
  }

  function leave() {
    clearPlayer();
    setPlayerId(null);
  }

  // 다른 화면에서 입장하러 왔으면(#/board?next=tree) 입장 뒤 그 화면으로 돌아간다.
  // 입장 전에 끝낸 판 점수가 있으면 게임판이 그 점수를 먼저 기록하고 결과 화면으로 간다.
  function enter(id) {
    setPlayerId(id);
    const next = nextScreen();
    if (next && !getPendingScore()) window.location.hash = `#/${next}`;
  }

  if (playerId) return <Board playerId={playerId} onLeave={leave} />;
  if (step === 'landing') return <Landing onStart={() => go(prologueSeen() ? 'entry' : 'story')} />;
  if (step === 'story' || step === 'story-end') {
    return (
      <Prologue
        key={step}
        startAt={step === 'story-end' ? PROLOGUE_LINES.length - 1 : 0}
        onDone={() => go('entry')}
        onBack={() => setStep('landing')}
      />
    );
  }
  return <Entry onEnter={enter} onReplay={() => go('story')} onBack={backFromEntry} />;
}
