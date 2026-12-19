// 내 정보: 닉네임 바꾸기 · 이어 하기 비밀번호. 입장 전이면 다른 기기에서 하던 걸 이어 하는 화면이 된다.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { forgetIfPlayerGone } from '../../player.js';
import Button from '../../components/Button/Button.jsx';
import Name from '../../ui/Name.jsx';
import { clearPlayer, getPlayerId, setPlayer } from '../../ui/player.js';
import '../../ui/ui.css';

export const meta = { title: '내 정보', order: 90 };

const PIN_LENGTH = 4;
const onlyDigits = (text) => text.replace(/\D/g, '').slice(0, PIN_LENGTH);

export default function MeScreen() {
  const [playerId, setPlayerId] = useState(getPlayerId());
  return playerId ? <Profile playerId={playerId} onGone={() => setPlayerId(null)} /> : <Resume />;
}

function Profile({ playerId, onGone }) {
  const [me, setMe] = useState(null);
  const [nickname, setNickname] = useState('');
  const [pin, setPin] = useState('');
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  useEffect(() => {
    api(`/players/${playerId}`).then(
      (data) => { setMe(data); setNickname(data.nickname); },
      (e) => (forgetIfPlayerGone(e) ? onGone() : setError(e.message)),
    );
  }, [playerId]);

  async function run(action, done) {
    setError(null);
    setMessage(null);
    try {
      await action();
      setMessage(done);
    } catch (e) {
      if (forgetIfPlayerGone(e)) onGone();
      else setError(e.message);
    }
  }

  const rename = (e) => {
    e.preventDefault();
    run(async () => {
      const renamed = await api(`/players/${playerId}/nickname`, { method: 'PUT', body: { nickname } });
      setPlayer(renamed);
      setMe({ ...me, ...renamed });
    }, '닉네임을 바꿨어요');
  };

  const savePin = (e) => {
    e.preventDefault();
    run(async () => {
      await api(`/players/${playerId}/pin`, { method: 'PUT', body: { pin } });
      setMe({ ...me, hasPin: true });
      setPin('');
    }, '이어 하기 비밀번호를 정했어요');
  };

  if (!me) return error ? <p className="error">{error}</p> : <p className="muted">불러오는 중…</p>;

  return (
    <section className="stack">
      <h1>내 정보</h1>
      <p className="card" data-testid="my-name"><strong><Name nickname={me.nickname} tag={me.tag} /></strong></p>
      <a className="button button--secondary button--block u-px-box" href="#/friends">친구 · 초대 링크</a>

      <form className="stack" onSubmit={rename}>
        <label htmlFor="me-nickname"><strong>닉네임 바꾸기</strong></label>
        <span className="muted">바꾸면 번호도 새로 받아요. 트리 이름은 트리 꾸미기에서 따로 지어요.</span>
        <input id="me-nickname" className="card" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={12} />
        <Button type="submit" disabled={!nickname.trim() || nickname.trim() === me.nickname}>닉네임 저장</Button>
      </form>

      <form className="stack" onSubmit={savePin}>
        <label htmlFor="me-pin"><strong>이어 하기 비밀번호 {me.hasPin ? '바꾸기' : '정하기'}</strong></label>
        <span className="muted">
          다른 기기에서 이어 하려면 <Name nickname={me.nickname} tag={me.tag} /> 와 비밀번호가 필요해요.
          {me.hasPin ? ' 비밀번호를 정해 두었어요.' : ' 아직 정하지 않았어요.'}
        </span>
        <input id="me-pin" className="card" type="password" inputMode="numeric" autoComplete="new-password"
          value={pin} onChange={(e) => setPin(onlyDigits(e.target.value))} placeholder={`숫자 ${PIN_LENGTH}자리`} />
        <Button type="submit" disabled={pin.length !== PIN_LENGTH}>비밀번호 저장</Button>
      </form>

      {message && <p role="status">{message}</p>}
      {error && <p className="error">{error}</p>}

      {/* 다른 기기에서 먼저 새로 입장한 사람이 이어 하기로 원래 기록에 돌아올 수 있게 (위험 스캔 #3) */}
      {confirmLeave ? (
        <div className="card stack" role="group" aria-label="이 기기에서 나가기 확인">
          <p>
            이 기기에서 나가면 다시 들어올 때 <Name nickname={me.nickname} tag={me.tag} /> 와 비밀번호가 필요해요.
            {!me.hasPin && ' 아직 비밀번호를 정하지 않아서 이 기록으로는 돌아올 수 없어요.'}
          </p>
          <Button variant="secondary" onClick={() => { clearPlayer(); onGone(); }}>나가기</Button>
          <Button onClick={() => setConfirmLeave(false)}>그대로 있기</Button>
        </div>
      ) : (
        <Button variant="secondary" onClick={() => setConfirmLeave(true)}>이 기기에서 나가기</Button>
      )}
    </section>
  );
}

// "닉네임#1234" 를 닉네임과 번호로 나눈다. 닉네임에 #이 들어 있어도 마지막 # 뒤만 번호로 본다.
function splitNameTag(text) {
  const at = text.lastIndexOf('#');
  return at < 0 ? { nickname: text.trim(), tag: '' } : { nickname: text.slice(0, at).trim(), tag: text.slice(at + 1).trim() };
}

function Resume() {
  const [nameTag, setNameTag] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const player = await api('/players/resume', { method: 'POST', body: { ...splitNameTag(nameTag), pin } });
      setPlayer(player);
      window.location.hash = '#/board';
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1>다른 기기에서 이어 하기</h1>
      <p className="muted">처음 기기의 내 정보에서 정한 비밀번호가 있어야 이어 할 수 있어요.</p>
      <input className="card" aria-label="닉네임#번호" placeholder="닉네임#1234" value={nameTag} onChange={(e) => setNameTag(e.target.value)} />
      <input className="card" aria-label="이어 하기 비밀번호" type="password" inputMode="numeric" autoComplete="current-password"
        placeholder={`비밀번호 숫자 ${PIN_LENGTH}자리`} value={pin} onChange={(e) => setPin(onlyDigits(e.target.value))} />
      {error && <p className="error">{error}</p>}
      <Button type="submit" disabled={sending || !nameTag.includes('#') || pin.length !== PIN_LENGTH}>이어 하기</Button>
      <a href="#/board">처음이면 새로 입장하기</a>
    </form>
  );
}
