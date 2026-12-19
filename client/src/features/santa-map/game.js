// 점수·거리·색 규칙. 화면과 떨어진 순수 함수라 node --test 로 검사한다 (test/santa-map.test.js).
export const MAX_ATTEMPTS = 10;

const EARTH_RADIUS_KM = 6371;
// 남한 안에서 가장 먼 시·도 사이가 대략 이 정도라 이 거리부터는 모두 가장 파란색으로 칠한다.
const FARTHEST_KM = 500;
const RED_HUE = 0;
const BLUE_HUE = 240;

export function haversineKm(a, b) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

// 가까울수록 빨강(0), 멀수록 파랑(240).
export function distanceHue(km) {
  const ratio = Math.min(Math.max(km / FARTHEST_KM, 0), 1);
  return Math.round(RED_HUE + (BLUE_HUE - RED_HUE) * ratio);
}

export function distanceColor(km) {
  return `hsl(${distanceHue(km)}, 80%, 55%)`;
}

// attempts = 정답을 맞힌 시도까지 포함한 총 시도 수. 첫 시도 정답 10점 = docs/contract.md santa-map maxScore.
export function scoreFor(attempts, solved) {
  return solved ? 11 - attempts : 0;
}
