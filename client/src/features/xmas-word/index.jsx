// G4 크리스마스 단어 맞추기 — 한글 자모 워들. 횟수 제한 없이 맞힐 때까지 하고, 걸린 시간과 시도 수로 점수를 매긴다.
// 입력은 화면 자모 키보드가 주. 실제 키보드는 Enter·Backspace 와 IME 를 끈 영문 키(두벌식 자리)만 받는다.
import { useEffect, useRef, useState } from 'react';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import Badge from '../../components/Badge/Badge.jsx';
import Button from '../../components/Button/Button.jsx';
import Hud, { mmss } from '../../components/Hud/Hud.jsx';
import { KEY_ROWS, splitJamo } from './jamo.js';
import { judge, keyStates, scoreFor } from './judge.js';
import { WORDS } from './words.js';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import { ChallengeEnd } from '../../ui/Challenge.jsx';
import './xmas-word.css';
import HowToPlay from '../../ui/HowToPlay.jsx';
import { HOWTO } from './howto.js';

export const meta = { title: '단어 맞추기', order: 40 };

const LATIN_TO_JAMO = Object.fromEntries(
  ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].flatMap((letters, row) => [...letters].map((letter, i) => [letter, KEY_ROWS[row][i]])),
);
const JAMO_KEYS = new Set(KEY_ROWS.flat());
const TICK_MS = 1000;
// 색만으로 구분하지 않도록(DESIGN.md 12장) 칸·키에 숨겨 읽히는 판정 문장.
const MARK_TEXT = { correct: '자리까지 맞음', present: '자리가 다름', absent: '없음' };
const WIN_IMAGE = 'xmas-word/win';
const LOSE_IMAGE = 'xmas-word/lose';

// 게임 화면이 뜬 때(설명 창 "시작하기" 뒤)부터 시간을 잰다. endedAt 은 맞히거나 포기한 시각.
function newGame() {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  return { word, answer: splitJamo(word), rows: [], current: [], startedAt: Date.now(), endedAt: null, gaveUp: false };
}

function MarkText({ mark }) {
  return mark ? <span className="u-visually-hidden">{` ${MARK_TEXT[mark]}`}</span> : null;
}

export default function XmasWord() {
  return (
    <HowToPlay {...HOWTO}>
      <XmasWordGame />
    </HowToPlay>
  );
}

function XmasWordGame() {
  const [game, setGame] = useState(newGame);
  const [notice, setNotice] = useState('');
  const [now, setNow] = useState(Date.now);
  const board = useRef(null);
  const { word, answer, rows, current, startedAt, endedAt, gaveUp } = game;
  const finished = endedAt !== null;
  const won = finished && !gaveUp;
  const seconds = Math.floor(((endedAt ?? now) - startedAt) / 1000);

  useEffect(() => {
    if (finished) return;
    const tick = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(tick);
  }, [finished]);

  // 줄이 계속 늘어나므로 판을 맨 아래(입력 중인 줄)로 내린다.
  useEffect(() => {
    board.current.scrollTop = board.current.scrollHeight;
  }, [rows.length]);

  function type(jamo) {
    if (finished || current.length >= answer.length) return;
    setNotice('');
    setGame((g) => ({ ...g, current: [...g.current, jamo] }));
  }

  function erase() {
    if (finished) return;
    setGame((g) => ({ ...g, current: g.current.slice(0, -1) }));
  }

  function enter() {
    if (finished) return;
    if (current.length < answer.length) {
      setNotice(`자모 ${answer.length}칸을 모두 채워 주세요.`);
      return;
    }
    setGame((g) => {
      const marks = judge(g.answer, g.current);
      const solved = marks.every((m) => m === 'correct');
      return { ...g, rows: [...g.rows, { guess: g.current, marks }], current: [], endedAt: solved ? Date.now() : null };
    });
  }

  function giveUp() {
    if (finished) return;
    setNotice('');
    setGame((g) => ({ ...g, gaveUp: true, endedAt: Date.now() }));
  }

  useEffect(() => {
    function onKey(e) {
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') enter();
      else if (e.key === 'Backspace') erase();
      else if (JAMO_KEYS.has(e.key)) type(e.key);
      else if (LATIN_TO_JAMO[e.key]) type(LATIN_TO_JAMO[e.key]);
      else return;
      e.preventDefault();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const keys = keyStates(rows);
  const score = scoreFor(won, rows.length, seconds);
  // HUD 의 SCORE 는 다음 입력에서 맞히면 받을 점수다. 시간이 지나면 줄어든다.
  const hudScore = finished ? score : scoreFor(true, rows.length + 1, seconds);
  const endImage = won ? WIN_IMAGE : LOSE_IMAGE;

  return (
    <section className="xw">
      <h1 className="u-visually-hidden">크리스마스 단어 맞추기</h1>
      <Hud score={hudScore} seconds={seconds} timeKind="elapsed" hide={{ solo: true }} />

      <div className="xw-stats">
        <p>
          <span>{word.length}글자 · 자모 {answer.length}칸</span>
          <br />
          <span>시도 {rows.length}번</span>
        </p>
        {!finished && <Button variant="secondary" onClick={giveUp}>포기하기</Button>}
      </div>

      <div className="xw-board" ref={board} style={{ '--xw-cols': answer.length }}>
        {rows.map((row, r) => (
          <div className="xw-row" key={r}>
            {row.guess.map((jamo, i) => (
              <span className={`xw-tile u-px-box xw-${row.marks[i]}`} key={i}>
                {jamo}
                <MarkText mark={row.marks[i]} />
              </span>
            ))}
          </div>
        ))}
        {!finished && (
          <div className="xw-row">
            {answer.map((_, i) => (
              <span className={`xw-tile u-px-box${current[i] ? ' xw-filled' : ''}`} key={i}>{current[i] ?? ''}</span>
            ))}
          </div>
        )}
      </div>

      {notice && <p className="xw-notice u-px-box" role="alert">{notice}</p>}

      {finished ? (
        <div className="xw-end">
          {assetUrl(endImage) && <Asset name={endImage} size={96} alt="" />}
          {won ? <Badge size="m" variant="accent">CLEAR!</Badge> : <Badge size="m" variant="muted">아깝다</Badge>}
          <p>{won ? '산타보다 손이 빨라요.' : '눈사람도 한 번에는 못 쌓아요.'}</p>
          <p>
            {won && <>{rows.length}번 만에 <span className="xw-num">{mmss(seconds)}</span> 걸렸어요.<br /></>}
            정답 <strong>{word}</strong> · 받은 점수 <strong className="xw-num">{score}점</strong>
          </p>
          <SaveScoreButton gameId="xmas-word" score={score} />
          <ChallengeEnd gameId="xmas-word" title={HOWTO.title} score={score} />
        </div>
      ) : (
        <div className="xw-keyboard">
          {KEY_ROWS.map((row, r) => (
            <div className="xw-keyrow" key={r}>
              {row.map((jamo) => (
                <button type="button" className={`xw-key u-px-box${keys[jamo] ? ` xw-${keys[jamo]}` : ''}`} key={jamo} onClick={() => type(jamo)}>
                  {jamo}
                  <MarkText mark={keys[jamo]} />
                </button>
              ))}
            </div>
          ))}
          <div className="xw-actions">
            <Button variant="secondary" onClick={erase}>지우기</Button>
            <Button onClick={enter}>입력</Button>
          </div>
        </div>
      )}
    </section>
  );
}
