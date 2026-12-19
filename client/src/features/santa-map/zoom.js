// 지도 확대·이동 계산. 화면 좌표 = translate(x, y) + k × 지도 좌표. d3-zoom 없이 <g transform> 하나로 처리한다.
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 8;
export const INITIAL_VIEW = { k: MIN_ZOOM, x: 0, y: 0 };

// 지도가 화면 밖으로 빠져나가 빈 곳만 보이는 일이 없게 이동 범위를 막는다.
export function clampView({ k, x, y }, width, height) {
  const scale = Math.min(Math.max(k, MIN_ZOOM), MAX_ZOOM);
  return {
    k: scale,
    x: Math.min(0, Math.max(width - scale * width, x)),
    y: Math.min(0, Math.max(height - scale * height, y)),
  };
}

// (cx, cy) 지점을 고정한 채 factor 배 확대한다.
export function zoomAt(view, factor, cx, cy, width, height) {
  const k = Math.min(Math.max(view.k * factor, MIN_ZOOM), MAX_ZOOM);
  const ratio = k / view.k;
  return clampView({ k, x: cx - (cx - view.x) * ratio, y: cy - (cy - view.y) * ratio }, width, height);
}
