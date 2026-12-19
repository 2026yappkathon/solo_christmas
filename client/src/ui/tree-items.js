// 상점·꾸미기 화면이 품목을 같은 순서·같은 이름으로 묶는다 (T17). kind 는 서버 상점 목록의 값.
export const SECTIONS = [
  { kind: 'tree', title: '나무' },
  { kind: 'topper', title: '꼭대기' },
  { kind: 'base', title: '아래' },
  { kind: 'ornament', title: '장식' },
];

// 한 번 사면 계속 갖는 종류 (장식은 산 개수만큼 단다)
export const isKeepsake = (kind) => kind !== 'ornament';
