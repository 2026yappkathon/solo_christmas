// 입장 전에 입장이 필요한 화면에 왔을 때 보여 준다. 닉네임은 게임판의 첫 입장 화면에서만 받는다 (decisions.md 입장 흐름 통일).
// 입장하면 next 화면으로 돌아온다.
import Button from '../components/Button/Button.jsx';
import { entryHref } from './player.js';
import './ui.css';

export default function NeedEntry({ next, children = '먼저 입장해 주세요. 닉네임은 처음 한 번만 정해요.' }) {
  return (
    <div className="row-wrap">
      <span className="muted">{children}</span>
      <Button onClick={() => { window.location.hash = entryHref(next); }}>입장하러 가기</Button>
    </div>
  );
}
