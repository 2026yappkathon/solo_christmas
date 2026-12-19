// T41 도전장. 게임 끝 화면에서 "내 N점 이겨 봐" 링크를 보내고, 받은 사람은 게임 위에서 목표 점수를 본다.
// 링크: #/<gameId>?vs=<닉네임>&score=<점수>. 서버를 거치지 않는 놀이용이라 점수는 링크에 적힌 그대로 믿는다.
import { shareUrl } from './share.js';

export const MAX_NAME = 12;

export function challengePath(gameId, nickname, score) {
  const params = new URLSearchParams({ vs: String(nickname).trim().slice(0, MAX_NAME), score: String(score) });
  return `${gameId}?${params}`;
}

export function challengeUrl(gameId, nickname, score, where) {
  return shareUrl(challengePath(gameId, nickname, score), where);
}

// 주소의 도전장. 닉네임이 비었거나 점수가 1~100 정수가 아니면 도전장이 없는 것으로 본다.
export function readChallenge(hash = globalThis.location?.hash ?? '') {
  const query = hash.split('?')[1];
  if (!query) return null;
  const params = new URLSearchParams(query);
  const nickname = (params.get('vs') ?? '').trim().slice(0, MAX_NAME);
  const score = Number(params.get('score'));
  if (!nickname || !Number.isInteger(score) || score < 1 || score > 100) return null;
  return { nickname, score };
}

// 'won' 넘음 · 'tie' 같음 · 'lost' 모자람. 도전장이 없으면 null.
export function challengeOutcome(challenge, score) {
  if (!challenge) return null;
  if (score > challenge.score) return 'won';
  return score === challenge.score ? 'tie' : 'lost';
}
