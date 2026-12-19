// 랜딩 — 입장 전 첫 화면. 밤하늘(로고·별) + 이정표 그림 + "커플 지옥으로 보내기"(프롤로그 → 입국 심사) + "게임 이어서 하기"(다른 기기 이어 하기).
import Button from '../../components/Button/Button.jsx';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import './landing.css';

// 밤하늘 전체(로고 하늘 + 그림의 투명한 하늘)에 깔리는 도트 별. 매번 같은 자리에 나오도록 고정 씨앗으로 만든다.
// 별마다 반짝이는 빠르기·시작 시점이 달라 하늘 전체가 따로따로 반짝인다. 눈밭(흰 그림) 뒤로 간 별은 가려진다.
function makeStars(count, seed) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: count }, (_, i) => ({
    x: rand() * 100,
    y: rand() * 100,
    big: rand() < 0.2,
    yellow: rand() < 0.3,
    twinkle: i % 6 !== 0, // 여섯 개 중 다섯은 반짝, 하나는 그대로
    delay: Math.round(rand() * 3000),
    duration: 1200 + Math.round(rand() * 2400),
  }));
}
// 로고·소개 글 자리는 비워 글자 사이에 점처럼 끼지 않게 한다
const STARS = makeStars(110, 20261224).filter((st) => !(st.x > 6 && st.x < 94 && st.y > 9 && st.y < 47));

export default function Landing({ onStart }) {
  const art = assetUrl('landing/signpost');
  return (
    <section className="landing" data-testid="landing">
      <div className="landing__night">
        <div className="landing__stars" aria-hidden="true">
          {STARS.map((star, i) => (
            <span
              key={i}
              className={`landing__star${star.big ? ' landing__star--big' : ''}${star.yellow ? ' landing__star--yellow' : ''}${star.twinkle ? ' landing__star--twinkle' : ''}`}
              style={{ left: `${star.x}%`, top: `${star.y}%`, animationDelay: `${star.delay}ms`, animationDuration: `${star.duration}ms` }}
            />
          ))}
        </div>
        <div className="landing__sky">
          <div className="landing__logo">
            <Asset name="common/logo" fallback="🎄" size={72} alt="" />
            <h1 className="landing__title">솔로마스</h1>
            <p className="landing__tagline">이번 크리스마스! 본격적으로<br />커플을 지옥으로 보내는 게임이 시작된다!</p>
          </div>
        </div>
        {art && <img className="landing__art" src={art} alt="솔로 천국과 커플 지옥으로 갈라지는 이정표 앞에 선 솔로냥" draggable={false} />}
      </div>
      <div className="landing__actions">
        <Button block onClick={onStart}>커플 지옥으로 보내기</Button>
        <a className="landing__continue" href="#/me">게임 이어서 하기</a>
      </div>
    </section>
  );
}
