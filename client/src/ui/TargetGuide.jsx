// 시작 전 화면의 "누구를 치고 누구를 피하나" 그림 안내. 긴 문장 대신 그림과 큰 글씨 두 칸으로 보여 준다.
import Asset from './Asset.jsx';
import './target-guide.css';

// hit · avoid = { label, pictures: [{ name, fallback, width }] }
function Side({ kind, label, pictures }) {
  return (
    <div className={`target-guide__side is-${kind}`}>
      <span className="target-guide__pictures">
        {pictures.map(({ name, fallback, width }) => (
          <Asset key={name} name={name} fallback={fallback} size={width} className="is-pixel" style={{ height: 'auto' }} />
        ))}
      </span>
      <strong>{label}</strong>
    </div>
  );
}

export default function TargetGuide({ hit, avoid }) {
  return (
    <div className="target-guide">
      <Side kind="hit" {...hit} />
      <Side kind="avoid" {...avoid} />
    </div>
  );
}
