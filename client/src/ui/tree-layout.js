// 트리 위 장식 자리와 크기. 화면(TreeView)과 공유 그림(tree-image)이 같이 쓴다.
export const ORNAMENT_SIZE = 32; // 16도트 그림의 2배
export const TOPPER_SIZE = 48; // 16도트 그림의 3배
export const BASE_SIZE = 64; // 16도트 그림의 4배
// 고정 자리 위치 (트리 상자 안 비율)
export const TOPPER_AT = { x: 0.5, y: 0.07 };
export const BASE_AT = { x: 0.5, y: 0.88 }; // 그림 아래 끝이 밑동(92%) 근처에 오게
// 장식 크기는 이 폭의 트리 기준. 트리 구경 카드처럼 작게 그리면 같은 비율로 줄인다.
export const FULL_WIDTH = 360;
