// T50 맞혔을 때 연출: 지도가 두 번 번쩍이고(Flash), 정답 지역에 번개가 꽂히고(Bolt),
// 흩어진 커플 수가 0 에서 올라간다(Scattered). 동작 줄이기면 번쩍임·번개 없이 숫자만 바로 보여 준다.
import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../../ui/cheer.js';
import { coupleRemark } from './spots.js';
import { BOLT_SWAY, boltPoints } from './thunder.js';

const COUNT_UP_MS = 900;
const BRANCH_AT = 3; // 곁가지가 갈라져 나오는 마디

export function Flash() {
  if (prefersReducedMotion()) return null;
  return <div className="sm-flash" aria-hidden="true" />;
}

// 지도 <g> 안에 그린다. 번개가 화면에 보이는 지도 위쪽 끝에서 정답 지역 가운데로 꽂히고, 맞은 지역(shape)이 노랗게 번쩍인다.
export function Bolt({ svgRef, label, shape, top }) {
  const [target, setTarget] = useState(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const region = svgRef.current?.querySelector(`path[aria-label="${label}"]`);
    if (!region) return;
    const box = region.getBBox();
    setTarget({ x: box.x + box.width / 2, y: box.y + box.height / 2, top });
    // top 은 맞힌 순간의 값만 쓴다 (그 뒤에 지도를 옮겨도 번개를 다시 그리지 않는다).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgRef, label]);

  if (!target) return null;
  const points = boltPoints(target.x, target.y, target.top);
  const line = points.map((point) => point.join(',')).join(' ');
  const [bx, by] = points[BRANCH_AT];
  const branch = `${bx},${by} ${bx + BOLT_SWAY * 2},${by + BOLT_SWAY} ${bx + BOLT_SWAY * 1.5},${by + BOLT_SWAY * 2.5}`;
  return (
    <g className="sm-strike" aria-hidden="true">
      <path d={shape} className="sm-struck" />
      <polyline className="sm-bolt sm-bolt-glow" points={line} />
      <polyline className="sm-bolt sm-bolt-glow sm-bolt-branch" points={branch} />
      <polyline className="sm-bolt sm-bolt-core" points={line} />
    </g>
  );
}

function useCountUp(target) {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let frame;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / COUNT_UP_MS);
      setValue(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export function Scattered({ spotName, couples }) {
  const shown = useCountUp(couples);
  return (
    <div className="sm-scattered">
      <p aria-label={`${spotName}의 커플 ${couples}쌍이 놀라서 뿔뿔이 흩어졌어요.`}>
        {spotName}의 커플 <strong className="sm-couples">{shown}</strong>쌍이
        <br />
        놀라서 뿔뿔이 흩어졌어요.
      </p>
      <p>{coupleRemark(couples)}</p>
    </div>
  );
}
