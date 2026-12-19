// 공용 부품 미리보기 — 개발 서버에서만 쓰는 디자이너용 화면 (http://localhost:5173/playground.html).
// 고른 값은 브라우저에 저장되고 window.__playground 로 읽을 수 있다 (Claude 가 읽어 코드에 확정한다).
import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/tokens.css';
import '../styles/base.css';
import './playground.css';
import { COMPONENTS } from './config.js';
import Header from '../components/Header/Header.jsx';
import Button from '../components/Button/Button.jsx';
import Card from '../components/Card/Card.jsx';
import StatusMessage from '../components/StatusMessage/StatusMessage.jsx';
import Point from '../components/Point/Point.jsx';
import RankRow, { RankList } from '../components/RankRow/RankRow.jsx';

const KEY = 'playground-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };

function defaults(id) {
  const c = COMPONENTS[id];
  return {
    props: Object.fromEntries(c.props.map(([k, , , d]) => [k, d])),
    styles: Object.fromEntries(c.styles.map(([k, , , d]) => [k, d])),
  };
}

const RANKERS = [['눈사람', '0412', 980], ['루돌프', '1203', 940], ['트리장인', '0077', 905], ['솔로왕', '3321', 870], ['메리', '5150', 820], ['산타아님', '2412', 790]];

function Preview({ id, p }) {
  if (id === 'header') return (
    <Header title={p.title} onBack={p.back ? () => {} : undefined} right={p.right === 'point' ? <Point value={1250} /> : null} />
  );
  if (id === 'button') return (
    <div className="pg-stack pg-stack--start">
      <Button block={p.block}>{p.label}</Button>
      <Button variant="secondary" block={p.block}>{p.label}</Button>
      <Button block={p.block} disabled>{p.label} (못 누름)</Button>
      <div className="pg-row"><Button variant="icon" glyph="<">뒤로</Button><Button variant="icon" glyph="?">도움말</Button><span className="pg-note">아이콘 버튼</span></div>
    </div>
  );
  if (id === 'card') return (
    <div className="pg-stack">
      <Card title={p.title} raised={p.raised}>
        <p className="pg-p">커플 잡기 최고 점수 <b>24점</b></p>
        <Point value={320} label="이번 판" delta />
      </Card>
      <Card title="진초록 카드" tone="surface" raised={p.raised}><p className="pg-p">면 색만 다른 두 번째 모양</p></Card>
    </div>
  );
  if (id === 'status') return (
    <div className="pg-stack">
      <StatusMessage kind="loading">{p.loadingText}</StatusMessage>
      <StatusMessage kind="empty">{p.emptyText}</StatusMessage>
      <StatusMessage kind="error" action={p.action ? { label: '다시 시도', onClick: () => {} } : undefined}>{p.errorText}</StatusMessage>
    </div>
  );
  if (id === 'point') return (
    <div className="pg-stack">
      <div className="pg-row"><span className="pg-note">작게</span><Point value={p.value} label={p.label} delta={p.delta} /></div>
      <div className="pg-row"><span className="pg-note">크게</span><Point value={p.value} label={p.label} delta={p.delta} size="m" /></div>
    </div>
  );
  if (id === 'rank') {
    const me = Math.max(1, Math.min(RANKERS.length, Number(p.myRank) || 1));
    return (
      <RankList label="커플 잡기 순위">
        {RANKERS.map(([n, t, s], i) => <RankRow key={t} rank={i + 1} nickname={n} tag={t} score={s} unit={p.unit} me={i + 1 === me} />)}
      </RankList>
    );
  }
  return null;
}

function Control({ def, value, onChange }) {
  const [key, label, kind, , options] = def;
  if (kind === 'bool') return (
    <label className="pg-field pg-field--inline"><input type="checkbox" checked={!!value} onChange={(e) => onChange(key, e.target.checked)} /> {label}</label>
  );
  if (kind === 'select') return (
    <label className="pg-field"><span>{label}</span>
      <select value={value} onChange={(e) => onChange(key, e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  );
  return (
    <label className="pg-field"><span>{label}</span>
      <input type={kind === 'number' ? 'number' : 'text'} value={value} onChange={(e) => onChange(key, kind === 'number' ? Number(e.target.value) : e.target.value)} />
    </label>
  );
}

function StyleControl({ def, value, onChange }) {
  const [key, label, options, dflt] = def;
  const changed = value !== dflt;
  return (
    <label className={`pg-field${changed ? ' is-changed' : ''}`}>
      <span>{label}{changed && <em> · 바꿈</em>}</span>
      <div className="pg-select">
        <i className="pg-swatch" style={{ background: options.find((o) => o.value === value)?.swatch ?? 'transparent', display: options[0]?.swatch === undefined && !options.some((o) => o.swatch) ? 'none' : undefined }} />
        <select value={value} onChange={(e) => onChange(key, e.target.value)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}{o.value === dflt ? ' (처음 값)' : ''}</option>)}
        </select>
      </div>
    </label>
  );
}

function App() {
  const [saved, setSaved] = useState(load);
  const [id, setId] = useState(saved.__tab ?? 'header');
  const [width, setWidth] = useState(saved.__width ?? 390);
  const cur = useMemo(() => {
    const d = defaults(id);
    return { props: { ...d.props, ...saved[id]?.props }, styles: { ...d.styles, ...saved[id]?.styles } };
  }, [id, saved]);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved));
    // 확정용: 기본값과 다른 스타일만 모은다
    const changes = {};
    for (const cid of Object.keys(COMPONENTS)) {
      const d = defaults(cid).styles;
      const diff = Object.entries(saved[cid]?.styles ?? {}).filter(([k, v]) => d[k] !== v);
      if (diff.length) changes[cid] = Object.fromEntries(diff);
    }
    window.__playground = { saved, changes };
  }, [saved]);

  const set = (part) => (key, value) =>
    setSaved((s) => ({ ...s, [id]: { ...s[id], [part]: { ...s[id]?.[part], [key]: value } } }));
  const reset = () => setSaved((s) => { const n = { ...s }; delete n[id]; return n; });
  const pick = (next) => { setId(next); setSaved((s) => ({ ...s, __tab: next })); };
  const pickWidth = (w) => { setWidth(w); setSaved((s) => ({ ...s, __width: w })); };

  const c = COMPONENTS[id];
  const changedCount = c.styles.filter(([k, , , d]) => cur.styles[k] !== d).length;

  return (
    <div className="pg">
      <nav className="pg-tabs" aria-label="부품">
        {Object.entries(COMPONENTS).map(([k, v]) => {
          const n = Object.entries(saved[k]?.styles ?? {}).filter(([sk, sv]) => defaults(k).styles[sk] !== sv).length;
          return <button key={k} type="button" aria-pressed={k === id} onClick={() => pick(k)}>{v.name}{n > 0 && <b>{n}</b>}</button>;
        })}
      </nav>
      <div className="pg-body">
        <section className="pg-stage">
          <div className="pg-widths">
            {[360, 390, 480].map((w) => <button key={w} type="button" aria-pressed={w === width} onClick={() => pickWidth(w)}>{w}</button>)}
            <span>폰 폭</span>
          </div>
          <div className="pg-frame" style={{ width, ...cur.styles }}>
            <Preview id={id} p={cur.props} />
          </div>
        </section>
        <aside className="pg-panel">
          <h2>{c.name} · 모양</h2>
          {c.styles.map((def) => <StyleControl key={def[0]} def={def} value={cur.styles[def[0]]} onChange={set('styles')} />)}
          <h2>{c.name} · 내용 (확인용)</h2>
          {c.props.map((def) => <Control key={def[0]} def={def} value={cur.props[def[0]]} onChange={set('props')} />)}
          <button type="button" className="pg-reset" onClick={reset} disabled={!saved[id]}>
            {c.name} 처음 값으로 {changedCount > 0 ? `(${changedCount}개 바꿈)` : ''}
          </button>
          <p className="pg-hint">다 고르셨으면 대화창에 "확정"이라고 말씀해 주세요. 바꾼 값을 그대로 코드에 넣을게요.</p>
        </aside>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
