// 판이 끝난 화면에 두는 버튼. 누르면 submitScore 로 점수를 저장하고 결과 화면(#/result)으로 간다.
// 정답 공개 같은 게임 끝 화면을 먼저 보여 주고 싶을 때 쓴다. 바로 넘기려면 submitScore 를 직접 부른다.
import { useState } from 'react';
import Button from '../components/Button/Button.jsx';
import { submitScore } from './player.js';

export default function SaveScoreButton({ gameId, score }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  function save() {
    setBusy(true);
    setError(null);
    submitScore(gameId, score).catch((e) => {
      setError(e.message);
      setBusy(false);
    });
  }

  return (
    <>
      <Button block onClick={save} disabled={busy}>
        {busy ? '저장 중...' : '결과 보기'}
      </Button>
      {/* DESIGN.md 3.2: 16px 빨간 글자 금지 — 오류 문장은 기본 글자색 */}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
