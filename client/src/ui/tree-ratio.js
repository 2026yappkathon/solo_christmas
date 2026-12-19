// 클릭 위치를 트리 상자 안 비율(0~1)로 바꾼다. 상자 밖이면 끝에 붙인다. (test/tree.test.js)
export function toRatio(clientX, clientY, rect) {
  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  return { x: clamp((clientX - rect.left) / rect.width), y: clamp((clientY - rect.top) / rect.height) };
}
