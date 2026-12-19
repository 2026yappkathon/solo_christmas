// 서버(Render 무료)는 재시작하면 메모리에 있던 플레이어를 잃는다.
// 점수 전송이 404 면 저장된 playerId 를 지우고 다시 입장시킨다. 판 결과는 화면이 들고 있다가 입장 직후 다시 보낸다.
const PLAYER_NOT_FOUND = 404;

export const REJOIN_MESSAGE = '서버가 다시 시작돼 입장이 풀렸어요. 다시 입장하면 이 점수가 저장돼요.';

export function forgetIfPlayerGone(error) {
  if (error.status !== PLAYER_NOT_FOUND) return false;
  localStorage.removeItem('playerId');
  return true;
}
