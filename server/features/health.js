// 예시 기능. 새 기능은 이 파일을 복사해 server/features/<이름>.js 로 만든다 → /api/<이름>
// 실제 구현 전에는 docs/contract.md 의 응답 예시를 그대로 돌려주는 목(mock)부터 둔다.
// 그러면 화면 담당이 서버를 기다리지 않고 바로 붙일 수 있다.
import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

export default router;
