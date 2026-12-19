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

// 시도 바로 가기(T43): 범위 [[x0,y0],[x1,y1]] 가 화면에 꽉 차게(여백 10%) 보이는 view. 서울처럼 작으면 MAX_ZOOM 에서 멈춘다.
const FIT_MARGIN = 0.9;
export function fitBounds([[x0, y0], [x1, y1]], width, height) {
  const k = Math.min(MAX_ZOOM, FIT_MARGIN / Math.max((x1 - x0) / width, (y1 - y0) / height));
  return clampView({ k, x: width / 2 - (k * (x0 + x1)) / 2, y: height / 2 - (k * (y0 + y1)) / 2 }, width, height);
}

// 핀치(T43): 시작할 때 두 손가락 [a0, b0] 와 view(from), 지금 두 손가락 [a1, b1] (모두 viewBox 단위).
// 손가락 사이 거리 비율만큼 확대하고, 시작 때 손가락 가운데 아래 있던 땅이 지금 가운데로 따라온다.
export function pinchView(from, [a0, b0], [a1, b1], width, height) {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const k = Math.min(Math.max((from.k * dist(a1, b1)) / dist(a0, b0), MIN_ZOOM), MAX_ZOOM);
  const [m0x, m0y] = mid(a0, b0);
  const [m1x, m1y] = mid(a1, b1);
  const mapX = (m0x - from.x) / from.k;
  const mapY = (m0y - from.y) / from.k;
  return clampView({ k, x: m1x - k * mapX, y: m1y - k * mapY }, width, height);
}
