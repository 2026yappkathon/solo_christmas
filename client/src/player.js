// 서버(Render 무료)는 재시작하면 메모리에 있던 플레이어를 잃는다.
// 요청이 404(없는 플레이어)면 저장된 playerId 를 지운다. 다시 입장시키는 쪽은 부른 화면이 정한다 (ui/player.js 는 #/board 로).
import { TOKEN_KEY } from './api.js';

const PLAYER_NOT_FOUND = 404;

export function forgetIfPlayerGone(error) {
  if (error.status !== PLAYER_NOT_FOUND) return false;
  localStorage.removeItem('playerId');
  localStorage.removeItem(TOKEN_KEY);
  return true;
}
