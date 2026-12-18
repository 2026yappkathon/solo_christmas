// 예시 화면. 새 화면은 이 폴더를 복사해 client/src/features/<이름>/ 로 만든다 → #/<이름>
import { useEffect, useState } from 'react';
import { api } from '../../api.js';

export const meta = { title: '홈', order: 0 };

export default function Hello() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/health').then(setHealth, (e) => setError(e.message));
  }, []);

  return (
    <section>
      <h1>해커톤 스타터</h1>
      {error && <p className="error">{error}</p>}
      {health && <p>서버 연결됨 · {health.time}</p>}
      {!health && !error && <p>서버 확인 중…</p>}
    </section>
  );
}
