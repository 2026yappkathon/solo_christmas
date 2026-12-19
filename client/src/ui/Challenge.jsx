// T41 도전장 화면 조각. ChallengeBanner 는 HowToPlay 가 모든 게임 위에 깔고,
// ChallengeEnd 는 게임 끝 화면(SaveScoreButton 옆)에 둔다.
import { useState } from 'react';
import ShareButton from './ShareButton.jsx';
import { challengeOutcome, challengeUrl, readChallenge } from './challenge.js';
import './challenge.css';

export function ChallengeBanner() {
  const [challenge] = useState(() => readChallenge());
  if (!challenge) return null;
  return (
    <p className="challenge-banner u-px-box">
      {challenge.nickname} 님의 도전장 · <strong className="challenge-banner__score">{challenge.score}점</strong>을 넘겨 보세요
    </p>
  );
}

function outcomeText(challenge, score) {
  const gap = Math.abs(score - challenge.score);
  switch (challengeOutcome(challenge, score)) {
    case 'won': return `도전 성공. ${challenge.nickname} 님보다 ${gap}점 높아요.`;
    case 'tie': return `${challenge.nickname} 님과 같은 점수예요. 한 번 더 해 볼까요?`;
    default: return `${challenge.nickname} 님까지 ${gap}점 모자라요.`;
  }
}

export function ChallengeEnd({ gameId, title, score }) {
  const [challenge] = useState(() => readChallenge());
  const nickname = localStorage.getItem('nickname') || '솔로';
  return (
    <div className="challenge-end">
      {challenge && (
        <p className={`challenge-end__outcome is-${challengeOutcome(challenge, score)}`} role="status">
          {outcomeText(challenge, score)}
        </p>
      )}
      {score >= 1 && (
        <ShareButton
          block
          makeData={() => ({
            title: `${title} 도전장`,
            text: `${title} ${score}점이에요. 이길 수 있어요?`,
            url: challengeUrl(gameId, nickname, score),
          })}
        >
          도전장 보내기
        </ShareButton>
      )}
    </div>
  );
}
