// T31 트리 한 그루를 PNG 로 그린다 (공유·저장용). 화면의 TreeView 와 같은 자리·크기 규칙을 쓴다.
// 그림 파일이 없는 장식(이모지 자리표시)은 그리지 않는다.
import { assetUrl } from './Asset.jsx';
import { BASE_AT, BASE_SIZE, FULL_WIDTH, ORNAMENT_SIZE, TOPPER_AT, TOPPER_SIZE } from './tree-layout.js';

const BACKGROUND = '#181818'; // DESIGN.md --px-black-900 (밤하늘)

function load(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`그림을 못 불러왔어요: ${url}`));
    image.src = url;
  });
}

export async function treePng(tree, width = FULL_WIDTH * 2) {
  const height = (width * 4) / 3;
  const scale = width / FULL_WIDTH;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, width, height);

  async function draw(itemId, at, size, fullBox = false) {
    const url = assetUrl(`tree/${itemId}`);
    if (!url) return;
    const image = await load(url);
    if (fullBox) {
      ctx.drawImage(image, 0, 0, width, height);
      return;
    }
    const s = size * scale;
    ctx.drawImage(image, Math.round(at.x * width - s / 2), Math.round(at.y * height - s / 2), s, s);
  }

  // 화면과 같은 순서로 겹친다: 나무 → 아래 → 장식 → 꼭대기
  await draw(tree.slots.tree, null, 0, true);
  if (tree.slots.base) await draw(tree.slots.base, BASE_AT, BASE_SIZE);
  for (const o of tree.ornaments) await draw(o.itemId, o, ORNAMENT_SIZE);
  if (tree.slots.topper) await draw(tree.slots.topper, TOPPER_AT, TOPPER_SIZE);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('트리 그림을 만들지 못했어요');
  return new File([blob], 'my_tree.png', { type: 'image/png' });
}

// PC 처럼 공유 시트가 없을 때 그림을 내려받는다.
export function download(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}
