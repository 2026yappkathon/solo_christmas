// G4 크리스마스 단어 맞추기 — 한글 자모 워들. 6번 안에 단어를 자모로 맞힌다.
// 입력은 화면 자모 키보드가 주. 실제 키보드는 Enter·Backspace 와 IME 를 끈 영문 키(두벌식 자리)만 받는다.
import { useEffect, useState } from 'react';
import Asset from '../../ui/Asset.jsx';
import { KEY_ROWS, splitJamo } from './jamo.js';
import { MAX_TRIES, judge, keyStates, scoreFor } from './judge.js';
import { WORDS } from './words.js';
import SaveScoreButton from '../../ui/SaveScoreButton.jsx';
import './xmas-word.css';
import HowToPlay from '../../ui/HowToPlay.jsx';
import { HOWTO } from './howto.js';

export const meta = { title: '단어 맞추기', order: 40 };

const LATIN_TO_JAMO = Object.fromEntries(
  ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].flatMap((letters, row) => [...letters].map((letter, i) => [letter, KEY_ROWS[row][i]])),
);
const JAMO_KEYS = new Set(KEY_ROWS.flat());

function newGame() {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  return { word, answer: splitJamo(word), rows: [], current: [] };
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
  const { word, answer, rows, current } = game;
  const won = rows.length > 0 && rows.at(-1).marks.every((m) => m === 'correct');
  const finished = won || rows.length === MAX_TRIES;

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
      setNotice(`자모 ${answer.length}칸을 모두 채워야 한다`);
      return;
    }
    setGame((g) => ({ ...g, rows: [...g.rows, { guess: g.current, marks: judge(g.answer, g.current) }], current: [] }));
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
  const blankRows = Math.max(0, MAX_TRIES - rows.length - (finished ? 0 : 1));

  return (
    <section className="xw">
      <header className="xw-head">
        <Asset name="xmas-word/title" fallback="🎄" size={48} alt="" />
        <div>
          <h1>크리스마스 단어 맞추기</h1>
          <p className="xw-hint">{word.length}글자 · 자모 {answer.length}칸 · {MAX_TRIES}번 안에</p>
        </div>
      </header>

      <div className="xw-board" style={{ '--xw-cols': answer.length }}>
        {rows.map((row, r) => (
          <div className="xw-row" key={r}>
            {row.guess.map((jamo, i) => (
              <span className={`xw-tile xw-${row.marks[i]}`} key={i}>{jamo}</span>
            ))}
          </div>
        ))}
        {!finished && (
          <div className="xw-row">
            {answer.map((_, i) => (
              <span className={`xw-tile${current[i] ? ' xw-filled' : ''}`} key={i}>{current[i] ?? ''}</span>
            ))}
          </div>
        )}
        {Array.from({ length: blankRows }, (_, r) => (
          <div className="xw-row" key={`blank-${r}`}>
            {answer.map((_, i) => <span className="xw-tile" key={i} />)}
          </div>
        ))}
      </div>

      {notice && <p className="error">{notice}</p>}

      {finished ? (
        <div className="xw-end">
          <Asset name={won ? 'xmas-word/win' : 'xmas-word/lose'} fallback={won ? '🎁' : '☃️'} size={96} alt="" />
          <p>{won ? `${rows.length}번 만에 맞혔다!` : '아쉽다, 다음 기회에'} 정답은 <strong>{word}</strong></p>
          <SaveScoreButton gameId="xmas-word" score={scoreFor(won, rows.length)} />
        </div>
      ) : (
        <div className="xw-keyboard">
          {KEY_ROWS.map((row, r) => (
            <div className="xw-keyrow" key={r}>
              {r === KEY_ROWS.length - 1 && <button type="button" className="xw-key xw-wide" onClick={enter}>입력</button>}
              {row.map((jamo) => (
                <button type="button" className={`xw-key${keys[jamo] ? ` xw-${keys[jamo]}` : ''}`} key={jamo} onClick={() => type(jamo)}>
                  {jamo}
                </button>
              ))}
              {r === KEY_ROWS.length - 1 && <button type="button" className="xw-key xw-wide" onClick={erase}>지우기</button>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
