// 플레이어 보관과 게임 끝 처리. 게임 화면은 한 판이 끝나면 submitScore(gameId, score) 만 부르면 된다.
//   await submitScore('couple-catch', 28);
// POST /api/scores 응답을 저장하고 결과 화면(#/result)으로 이동한다. 입장 전이면 게임판(#/board)으로 보낸다.
import { api } from '../api.js';
import { forgetIfPlayerGone } from '../player.js';
import { primeSound } from './cheer.js';

export function getPlayerId() {
  return localStorage.getItem('playerId');
}

export function setPlayer({ playerId, nickname }) {
  localStorage.setItem('playerId', playerId);
  localStorage.setItem('nickname', nickname);
}

export function clearPlayer() {
  localStorage.removeItem('playerId');
  localStorage.removeItem('nickname');
}

export async function submitScore(gameId, score) {
  primeSound(); // 결과 화면 효과음용 — 클릭 처리 안(첫 await 전)이어야 소리가 허용된다.
  const playerId = getPlayerId();
  if (!playerId) {
    window.location.hash = '#/board';
    return;
  }
  let result;
  try {
    result = await api('/scores', { method: 'POST', body: { playerId, gameId, score } });
  } catch (error) {
    // 서버가 재시작돼 플레이어가 사라졌으면 다시 입장시킨다 (client/src/player.js).
    if (forgetIfPlayerGone(error)) window.location.hash = '#/board';
    throw error;
  }
  sessionStorage.setItem('lastResult', JSON.stringify({ gameId, score, ...result }));
  window.location.hash = '#/result';
}

export function getLastResult() {
  const saved = sessionStorage.getItem('lastResult');
  return saved ? JSON.parse(saved) : null;
}
