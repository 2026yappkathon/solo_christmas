// 게임 한 판이 끝난 뒤의 결과 화면. submitScore() (client/src/ui/player.js) 가 저장한 응답을 보여준다.
import { useEffect, useRef, useState } from 'react';
import { api } from '../../api.js';
import { getLastResult, getPlayerId } from '../../ui/player.js';
import Badge from '../../components/Badge/Badge.jsx';
import '../../components/Button/Button.css';
import '../../ui/ui.css';
import './result.css';
import Name from '../../ui/Name.jsx';
import ShareButton from '../../ui/ShareButton.jsx';
import { shareUrl } from '../../ui/share.js';
import { challengeUrl } from '../../ui/challenge.js';
import { playCheer, prefersReducedMotion, setSoundOn, soundOn } from '../../ui/cheer.js';
import Celebration from './Celebration.jsx';

const COUNT_UP_MS = 800;

// 0 에서 target 까지 숫자를 올린다. 동작 줄이기면 바로 target.
function useCountUp(target) {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  useEffect(() => {
    if (prefersReducedMotion()) return setValue(target);
    let frame;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / COUNT_UP_MS);
      setValue(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export const meta = { title: '결과', order: 90 };

export default function Result() {
  const [result] = useState(getLastResult);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [sound, setSound] = useState(soundOn);
  const cheered = useRef(false);
  // 0점(포기·실패)이면 축하 대신 위로한다. 최고 기록 배지도 점수가 있을 때만.
  const success = (result?.score ?? 0) > 0;
  const points = useCountUp(result?.gamePoints ?? 0);

  useEffect(() => {
    if (!result || cheered.current) return;
    cheered.current = true;
    playCheer(success);
  }, [result, success]);

  function toggleSound() {
    setSoundOn(!sound);
    setSound(!sound);
  }

  useEffect(() => {
    if (!result) return;
    Promise.all([api(`/rankings/${result.gameId}?playerId=${getPlayerId()}`), api('/schedule')]).then(
      ([ranking, schedule]) => setData({ ranking, schedule }),
      (e) => setError(e.message),
    );
  }, [result]);

  if (!result) {
    return (
      <section className="stack">
        <p className="muted">아직 끝낸 게임이 없어요.</p>
        <a className="button button--primary button--block u-px-box" href="#/board">
          게임판으로
        </a>
      </section>
    );
  }

  const title = data?.schedule.games.find((g) => g.gameId === result.gameId)?.title ?? result.gameId;
  const me = data?.ranking.me;

  return (
    <section className="stack">
      <Celebration mood={success ? 'cheer' : 'console'} />
      <div className="between">
        <h1 className="result-title">{title}</h1>
        {success && result.isNewBest && <Badge>최고 기록</Badge>}
      </div>
      <p className={`result-cheer result-cheer--${success ? (result.isNewBest ? 'best' : 'cheer') : 'console'}`} data-testid="result-cheer">
        {success ? (result.isNewBest ? '최고 기록 경신!' : '잘했어요! 한 판 더 가 볼까요?') : '괜찮아요, 솔로의 밤은 길어요.'}
      </p>

      <div className="card u-px-box u-px-box--raised result-score">
        <div className="muted">이번 점수</div>
        <strong>{result.score}</strong>
      </div>

      <div className="result-stats">
        <div className="card u-px-box">
          <div className="muted">내 최고</div>
          <strong>{result.best}</strong>
        </div>
        <div className="card u-px-box">
          <div className="muted">순위</div>
          <strong>{result.rank}위</strong>
        </div>
        <div className="card u-px-box">
          <div className="muted">포인트</div>
          <strong data-testid="result-points">{points}</strong>
        </div>
      </div>
      <p className="muted">지금 쓸 수 있는 포인트 {result.points.available}</p>
      {me && (
        <p className="result-next" data-testid="result-next">
          {data.ranking.above
            ? <>{data.ranking.above.best - me.best + 1}점 더 받으면 <Name nickname={data.ranking.above.nickname} tag={data.ranking.above.tag} /> 님을 넘어 {data.ranking.above.rank}위예요.</>
            : '지금 1위예요. 자리를 지켜 보세요.'}
        </p>
      )}

      {error && <p className="error">{error}</p>}
      {data && (
        <ol className="card u-px-box ranking">
          {data.ranking.top.map((row) => (
            <li key={row.rank} className="between" aria-current={me?.rank === row.rank}>
              <span>
                {row.rank}. <Name nickname={row.nickname} tag={row.tag} />
              </span>
              <span>{row.best}</span>
            </li>
          ))}
          {me && me.rank > data.ranking.top.length && (
            <li className="between" aria-current="true">
              <span>
                {me.rank}. <Name nickname={me.nickname} tag={me.tag} />
              </span>
              <span>{me.best}</span>
            </li>
          )}
        </ol>
      )}

      <a className="button button--primary button--block u-px-box" href={`#/${result.gameId}`}>
        한 판 더
      </a>
      {data?.schedule.tree.open && (
        <a className="button button--secondary button--block u-px-box" href="#/tree">
          트리 꾸미러 가기
        </a>
      )}
      <ShareButton block makeData={() => ({
        title: '솔로 크리스마스',
        text: `${title} ${result.score}점, ${result.rank}위예요. 한 판 같이 해요.`,
        url: result.best >= 1 ? challengeUrl(result.gameId, localStorage.getItem('nickname') || '솔로', result.best) : shareUrl(result.gameId),
      })}>결과 공유하기</ShareButton>
      <a className="button button--secondary button--block u-px-box" href="#/board">
        게임판으로
      </a>
      <button type="button" className="result-sound" aria-pressed={sound} onClick={toggleSound}>
        {sound ? '🔊 효과음 켜짐' : '🔇 효과음 꺼짐'}
      </button>
    </section>
  );
}
