// 실행: node scripts/couple-split-sprites.mjs  → client/src/assets/couple-split/ 에 PNG 를 다시 만든다
// G4 커플 갈라놓기 도트 에셋. 규칙은 sprite-kit.mjs (1도트 = 1px 원본, 화면에서 2배)
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Grid, writePng } from './sprite-kit.mjs';

const OUT = process.argv[2] ?? fileURLToPath(new URL('../client/src/assets/couple-split/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const png = (g, file, options) => writePng(g, `${OUT}/${file}`, options);

const eyes = (g, xs, y) => xs.forEach((x) => g.rect(x, y, x, y + 1, 'K'));
const shout = (g, x, y) => g.art(x, y, ['.KK.', 'KRRK', 'KRRK', '.KK.']);

// ── 커플 ── 20×32 두 장이 나란히 붙는다. 손을 안쪽으로 내민다. hit 면 놀라 팔을 벌린다
function man(hit) {
  const g = new Grid(20, 32);
  g.rect(5, 26, 8, 31, 'e'); g.rect(11, 26, 14, 31, 'e');      // 다리
  g.rect(4, 15, 15, 25, 'B');                                  // 파란 스웨터
  g.rect(4, 19, 15, 20, 'L');
  if (hit) { g.line(3, 16, 0, 10, 'B', 2); g.line(15, 16, 18, 10, 'B', 2); g.rect(0, 8, 1, 9, 'T'); g.rect(18, 8, 19, 9, 'T'); }
  else { g.rect(2, 16, 4, 23, 'B'); g.rect(2, 24, 4, 25, 'T'); g.rect(15, 18, 18, 20, 'B'); g.rect(18, 18, 19, 20, 'T'); }
  g.disc(10, 8.5, 6, 'T');
  g.art(4, 1, ['..MMMMMMMM..', '.MMMMMMMMMM.', 'MMMMMMMMMMMM', 'MMMMMMMMMMMM', 'MM.......MMM', 'M..........M']);
  eyes(g, [7, 12], 8);
  if (hit) shout(g, 8, 11); else g.art(8, 11, ['M..M', '.MM.']);
  return g;
}
function woman(hit) {
  const g = new Grid(20, 32);
  g.rect(3, 3, 16, 18, 'M');                                   // 긴 머리
  g.rect(6, 27, 8, 31, 'T'); g.rect(11, 27, 13, 31, 'T');
  g.rect(5, 15, 14, 21, 'R'); g.art(3, 22, ['..RRRRRRRRRR..', '.RRRRRRRRRRRR.', '.RRRRRRRRRRRR.', 'RRRRRRRRRRRRRR', 'WWWWWWWWWWWWWW']); // 빨간 원피스
  if (hit) { g.line(4, 16, 1, 10, 'R', 2); g.line(15, 16, 18, 10, 'R', 2); g.rect(0, 8, 1, 9, 'T'); g.rect(18, 8, 19, 9, 'T'); }
  else { g.rect(15, 16, 17, 22, 'R'); g.rect(15, 23, 17, 24, 'T'); g.rect(1, 18, 4, 20, 'R'); g.rect(0, 18, 1, 20, 'T'); }
  g.disc(10, 9, 5.5, 'T');
  g.art(4, 1, ['..MMMMMMMM..', '.MMMMMMMMMM.', 'MMMMMMMMMMMM', 'MMMMMMMMMMMM', 'MMM......MMM']);
  eyes(g, [7, 12], 8);
  if (hit) shout(g, 8, 11); else { g.set(6, 11, 'R'); g.set(13, 11, 'R'); g.art(8, 11, ['M..M', '.MM.']); }
  return g;
}
for (const hit of [false, true]) { png(man(hit), hit ? 'man_hit.png' : 'man.png'); png(woman(hit), hit ? 'woman_hit.png' : 'woman.png'); }

// ── 하트 16×14 ── 쪼개진 반쪽 두 장은 8×14
const HEART = [
  '..RRRR....RRRR..', '.RRRRRR..RRRRRR.', 'RRWWRRRRRRRRRRRR', 'RRWRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRRR', 'RRRRRRRRRRRRRRRR', '.RRRRRRRRRRRRRR.',
  '..RRRRRRRRRRRR..', '...RRRRRRRRRR...', '....RRRRRRRR....', '.....RRRRRR.....', '......RRRR......', '.......RR.......',
];
for (const [file, from, w] of [['heart.png', 0, 16], ['heart_left.png', 0, 8], ['heart_right.png', 8, 8]]) {
  const g = new Grid(w, 13);
  g.art(0, 0, HEART.map((row) => row.slice(from, from + w)));
  png(g, file);
}

// ── 솔로 24×32 ── 초록 스웨터와 노란 목도리, 혼자 걷는다
{
  const g = new Grid(24, 32);
  g.rect(7, 26, 10, 31, 'e'); g.rect(13, 26, 16, 31, 'e');
  g.rect(6, 16, 17, 26, 'G'); g.rect(6, 21, 17, 22, 'g');
  g.rect(3, 17, 5, 24, 'G'); g.rect(18, 17, 20, 24, 'G');
  g.rect(3, 25, 5, 26, 'T'); g.rect(18, 25, 20, 26, 'T');
  g.disc(12, 8.5, 6.5, 'T');
  g.art(5, 1, ['...MMMMMMMM...', '..MMMMMMMMMM..', '.MMMMMMMMMMMM.', 'MMMMMMMMMMMMMM', 'MM....MMMMMMMM', 'M...........MM']);
  g.rect(6, 15, 17, 17, 'Y'); g.rect(14, 17, 16, 22, 'Y');
  eyes(g, [9, 14], 8);
  g.rect(10, 12, 13, 12, 'M');
  png(g, 'solo.png');
}

// ── 주저앉은 솔로 40×30 ── 인어공주 자세: 한 팔로 바닥을 짚고 다리를 한쪽으로 모아 뻗는다. 눈물이 고인다
{
  const g = new Grid(40, 30);
  g.rect(0, 28, 39, 29, 'B'); g.rect(4, 28, 9, 28, 'L'); g.rect(27, 28, 33, 28, 'L'); // 눈물 웅덩이
  // 모아 접은 다리: 골반에서 무릎(앞)으로 나갔다가 발끝이 오른쪽 뒤로 빠진다
  g.art(12, 20, [
    '.eeeeeeeee..................',
    'eeeeeeeeeeeeee..............',
    'eeeeeeeeeeeeeeeeee..........',
    'eeeeeeeeeeeeeeeeeeeee.......',
    'eeeeeddddddeeeeeeeeeeee..MM.',
    '.eeeeeeeeeeddddddeeeeeeeMMMM',
    '..eeeeeeeeeeeeeeeeeeeeeeMMMM',
    '....eeeeeeeeeeeeeeeeeeeeMMM.',
  ]);
  g.art(11, 13, ['.GGGGGGGGGG.', 'GGGGGGGGGGGG', 'GGGGGGGGGGGG', 'GGGGGGGGGGGG', 'gggggggggggg', 'GGGGGGGGGGGG', '.GGGGGGGGGGG', '.GGGGGGGGGGG']); // 몸통
  g.line(10, 14, 4, 24, 'G', 3); g.rect(3, 25, 6, 27, 'T');    // 바닥을 짚은 팔
  g.line(21, 15, 22, 11, 'G', 3); g.rect(20, 9, 23, 11, 'T'); // 눈물을 훔치는 손
  g.disc(16, 7.5, 6.5, 'T');                                  // 살짝 숙인 얼굴
  g.art(9, 0, ['...MMMMMMMM...', '..MMMMMMMMMM..', '.MMMMMMMMMMMM.', 'MMMMMMMMMMMMMM', 'MM....MMMMMMMM', 'M...........MM']);
  g.art(11, 6, ['K.K', '.K.']); g.art(17, 6, ['K.K', '.K.']);
  g.art(14, 11, ['.KK.', 'K..K']);
  g.rect(11, 8, 12, 14, 'B'); g.rect(18, 8, 19, 14, 'B'); g.set(11, 9, 'L'); g.set(18, 9, 'L'); // 눈물 줄기
  g.rect(8, 11, 8, 12, 'B'); g.rect(7, 16, 7, 17, 'B'); g.rect(26, 13, 26, 14, 'B');       // 튀는 눈물
  g.rect(11, 14, 22, 15, 'Y');                                // 목도리
  png(g, 'solo_hit.png');
}

// ── 달리는 캐릭터 24×32, 뒷모습 ── 산타 모자에 빨간 망토. 2장이 번갈아 나와 달린다
for (const step of [1, 2]) {
  const g = new Grid(24, 32);
  const flip = step === 2;
  const X = (x) => (flip ? 23 - x : x);
  const box = (x0, y0, x1, y1, c) => g.rect(Math.min(X(x0), X(x1)), y0, Math.max(X(x0), X(x1)), y1, c);
  box(7, 24, 10, 31, 'e'); box(7, 30, 10, 31, 'M');            // 디딘 다리
  box(13, 24, 16, 27, 'e'); box(13, 26, 16, 28, 'M');          // 든 다리
  box(2, 14, 5, 18, 'Y'); box(2, 11, 4, 13, 'T');              // 앞으로 든 팔
  box(18, 16, 21, 22, 'Y'); box(19, 23, 21, 24, 'T');          // 뒤로 뺀 팔
  g.rect(5, 13, 18, 24, 'Y');                                  // 노란 외투 (커플·솔로와 구분)
  g.rect(11, 14, 12, 24, 'N'); g.rect(5, 22, 18, 22, 'N');
  g.disc(12, 8.5, 6, 'M');                                     // 뒤통수
  g.art(5, 0, ['......RR......', '....RRRRRR....', '...RRRRRRRR...', '..RRRRRRRRRR..', '.RRRRRRRRRRRR.', 'WWWWWWWWWWWWWW', 'WWWWWWWWWWWWWW']);
  box(16, 1, 19, 3, 'W');                                      // 모자 방울이 걸음마다 흔들린다
  png(g, `runner_${step}.png`);
}
console.log('done');
