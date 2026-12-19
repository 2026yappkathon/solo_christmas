// 점수·거리·색·지역 이름 규칙. 화면과 떨어진 순수 함수라 node --test 로 검사한다 (test/santa-map.test.js).
// 0초·첫 시도에 맞히면 받는 점수 = docs/contract.md santa-map maxScore.
export const MAX_SCORE = 100;
const MIN_SOLVED_SCORE = 10;
const POINTS_PER_EXTRA_ATTEMPT = 5;
const SECONDS_PER_POINT = 3;

const EARTH_RADIUS_KM = 6371;
// 남한 안에서 가장 먼 시군구 사이가 대략 이 정도라 이 거리부터는 모두 가장 파란색으로 칠한다.
const FARTHEST_KM = 500;
const RED_HUE = 0;
const BLUE_HUE = 240;

// 시군구 code 앞 2자리 → 시·도 이름. 지도 데이터(통계청 SGIS 2018)와 같은 시점의 이름을 쓴다.
export const PROVINCE_NAMES = {
  11: '서울특별시',
  21: '부산광역시',
  22: '대구광역시',
  23: '인천광역시',
  24: '광주광역시',
  25: '대전광역시',
  26: '울산광역시',
  29: '세종특별자치시',
  31: '경기도',
  32: '강원도',
  33: '충청북도',
  34: '충청남도',
  35: '전라북도',
  36: '전라남도',
  37: '경상북도',
  38: '경상남도',
  39: '제주특별자치도',
};
const SEJONG_CODE = '29';

export function provinceCode(code) {
  return code.slice(0, 2);
}

// "부산광역시 해운대구". 중구·동구·고성군처럼 이름이 겹치는 곳이 많아 시·도 이름을 꼭 붙인다.
// 데이터의 "수원시장안구" 는 "수원시 장안구" 로 띄운다. 세종은 시·도 하나가 곧 시군구라 시·도 이름만 쓴다.
export function regionLabel({ code, name }) {
  const province = PROVINCE_NAMES[provinceCode(code)];
  if (provinceCode(code) === SEJONG_CODE) return province;
  return `${province} ${name.replace(/^(.+시)(.+구)$/, '$1 $2')}`;
}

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

// attempts = 정답을 맞힌 시도까지 포함한 총 시도 수, seconds = 지도가 뜬 뒤 맞힐 때까지 걸린 초.
// 시도 하나에 5점, 3초에 1점씩 빠지고 맞히면 최소 10점. 포기하면 0점.
export function scoreFor(attempts, seconds, solved) {
  if (!solved) return 0;
  const penalty = POINTS_PER_EXTRA_ATTEMPT * (attempts - 1) + Math.floor(seconds / SECONDS_PER_POINT);
  return Math.max(MIN_SOLVED_SCORE, MAX_SCORE - penalty);
}

// 경과 시간 표시 "1:05"
export function formatElapsed(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

// 시도 기록 목록은 정답에 가까운 순으로 보여 준다.
export function byDistance(guesses) {
  return [...guesses].sort((a, b) => a.km - b.km);
}
