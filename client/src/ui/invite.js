// T48 친구 초대 링크: #/board?invite=<보낸 사람 playerId>.
// 게임판이 열릴 때 rememberInvite() 로 맡겨 두고, 입장돼 있으면(또는 입장하고 나면) acceptPendingInvite() 가 친구를 맺는다.
import { api } from '../api.js';
import { getPlayerId } from './player.js';

const PENDING_INVITE_KEY = 'pendingInvite';

export function inviteLink(playerId, makeUrl) {
  return makeUrl(`board?invite=${encodeURIComponent(playerId)}`);
}

export function rememberInvite(hash = window.location.hash) {
  const inviterId = new URLSearchParams(hash.split('?')[1] ?? '').get('invite');
  if (inviterId) sessionStorage.setItem(PENDING_INVITE_KEY, inviterId);
}

// 맡겨 둔 초대가 있으면 친구를 맺고 보낸 사람 정보(친구 목록)를 돌려준다. 없거나 자기 링크면 null.
export async function acceptPendingInvite() {
  const inviterId = sessionStorage.getItem(PENDING_INVITE_KEY);
  const playerId = getPlayerId();
  if (!inviterId || !playerId) return null;
  sessionStorage.removeItem(PENDING_INVITE_KEY);
  if (inviterId === playerId) return null;
  return api('/friends/invite', { method: 'POST', body: { playerId, inviterId } });
}
