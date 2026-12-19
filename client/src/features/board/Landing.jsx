// 랜딩 — 입장 전 첫 화면. 이정표 그림 + "커플 지옥으로 보내기"(프롤로그 → 입국 심사) + "게임 이어서 하기"(다른 기기 이어 하기).
import Button from '../../components/Button/Button.jsx';
import Asset, { assetUrl } from '../../ui/Asset.jsx';
import './landing.css';

export default function Landing({ onStart }) {
  const art = assetUrl('landing/signpost');
  return (
    <section className="landing" data-testid="landing">
      <div className="landing__art">
        {art ? (
          <img src={art} alt="솔로 천국과 커플 지옥으로 갈라지는 이정표 앞에 선 솔로" draggable={false} />
        ) : (
          <Asset name="common/logo" fallback="🎄" size={96} alt="솔로마스" />
        )}
      </div>
      <div className="landing__actions">
        <Button block onClick={onStart}>커플 지옥으로 보내기</Button>
        <a className="landing__continue" href="#/me">게임 이어서 하기</a>
      </div>
    </section>
  );
}
