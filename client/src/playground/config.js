// 미리보기에서 고를 수 있는 값은 전부 DESIGN.md 토큰이다. 토큰 밖 값은 고를 수 없다.
const C = [
  ['color-bg', '배경 검정'], ['color-surface', '진초록 면'], ['color-primary', '초록 (주 버튼)'],
  ['color-accent', '노랑 (강조)'], ['color-success', '연두'], ['color-text', '흰색'],
  ['color-text-muted', '밝은 회색 (보조 글자)'], ['color-danger', '빨강'], ['color-disabled', '회색 (비활성)'],
  ['px-blue-500', '파랑'], ['px-tan-300', '살구'], ['px-brown-500', '갈색'], ['px-gray-200', '밝은 회색'],
  ['px-gray-600', '중간 회색'], ['px-gray-800', '진한 회색'], ['px-gray-900', '아주 진한 회색'],
];
export const COLORS = C.map(([k, label]) => ({ value: `var(--${k})`, label, swatch: `var(--${k})` }));
export const COLORS_NONE = [{ value: 'transparent', label: '없음', swatch: 'transparent' }, ...COLORS];
export const SPACES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
  const px = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64][n - 1];
  return { value: `var(--space-${n})`, label: `${n}단계 · ${px}px` };
});
export const FONTS = [
  { value: 'var(--font-title-xs)', label: '아주 작게 · 12px (장식 전용)' },
  { value: 'var(--font-body)', label: '본문 · 16px' },
  { value: 'var(--font-title-s)', label: '제목 작게 · 24px' },
  { value: 'var(--font-title-m)', label: '제목 중간 · 36px' },
];
// DESIGN.md 6.5.1 — 테두리를 면 색 위에 진한 회색 60%를 덮은 색(그 면 색의 어두운 버전)으로
export const CARD_LINE_MODE = [{ value: '0', label: '고른 테두리 색 그대로' }, { value: '1', label: '아웃라인 (메인 카드: 면 + 검은색 60% · 진초록 카드: 면 + 진한 회색 60%)' }];
export const LINE_MODE = [{ value: '0', label: '고른 테두리 색 그대로' }, { value: '1', label: '그래픽 아웃라인 (면 색 + 진한 회색 60%)' }];
export const ALIGN = [{ value: 'center', label: '가운데' }, { value: 'start', label: '왼쪽' }];

// styles: [CSS 변수, 사람 이름, 고를 수 있는 값 목록, 기본값]
export const COMPONENTS = {
  header: {
    name: '헤더',
    props: [
      ['title', '제목', 'text', '오늘의 게임판'],
      ['back', '뒤로 버튼', 'bool', true],
      ['right', '오른쪽 자리', 'select', 'point', [['none', '비움'], ['point', '포인트 표시']]],
    ],
    styles: [
      ['--header-bg', '배경색', COLORS, 'var(--color-bg)'],
      ['--header-fg', '제목 색', COLORS, 'var(--color-text)'],
      ['--header-size', '제목 크기', FONTS, 'var(--font-body)'],
      ['--header-align', '제목 정렬', ALIGN, 'center'],
      ['--header-line', '아래 구분선', COLORS_NONE, 'transparent'],
      ['--header-gap', '아래 여백', SPACES, 'var(--space-4)'],
    ],
  },
  button: {
    name: '버튼',
    props: [
      ['label', '글자', 'text', '게임 시작'],
      ['block', '가로 꽉 채우기', 'bool', false],
    ],
    styles: [
      ['--btn-primary-bg', '주 버튼 면', COLORS, 'var(--color-primary)'],
      ['--btn-primary-fg', '주 버튼 글자', COLORS, 'var(--color-text)'],
      ['--btn-secondary-bg', '보조 버튼 면', COLORS, 'var(--color-surface)'],
      ['--btn-secondary-fg', '보조 버튼 글자', COLORS, 'var(--color-text)'],
      ['--btn-line', '테두리 색', COLORS_NONE, 'var(--color-text)'],
      ['--btn-outline', '테두리 방식', LINE_MODE, '1'],
    ],
  },
  card: {
    name: '카드',
    props: [
      ['title', '제목', 'text', '내 기록'],
      ['raised', '그림자', 'bool', false],
    ],
    styles: [
      ['--card-bg-alt', '면 (메인 카드 · 기본)', COLORS, 'var(--px-gray-900)'],
      ['--card-bg', '면 (진초록 카드)', COLORS, 'var(--color-surface)'],
      ['--card-line', '테두리 색', COLORS_NONE, 'var(--color-text)'],
      ['--card-outline', '테두리 방식', CARD_LINE_MODE, '1'],
      ['--card-pad', '안쪽 여백', SPACES, 'var(--space-4)'],
      ['--card-gap', '안쪽 줄 간격', SPACES, 'var(--space-3)'],
      ['--card-title-fg', '제목 색', COLORS, 'var(--color-accent)'],
      ['--card-title-size', '제목 크기', FONTS, 'var(--font-body)'],
    ],
  },
  status: {
    name: '상태 문장',
    props: [
      ['loadingText', '불러오는 중 문구', 'text', '불러오는 중'],
      ['emptyText', '비어 있음 문구', 'text', '아직 아무도 안 했어요'],
      ['errorText', '오류 문구', 'text', '연결이 끊겼어요. 다시 시도해 주세요'],
      ['action', '오류에 다시 시도 버튼', 'bool', true],
    ],
    styles: [
      ['--status-fg', '글자 색 (불러오는 중·비어 있음)', COLORS, 'var(--color-text-muted)'],
      ['--status-align', '정렬', ALIGN, 'center'],
      ['--status-pad', '위아래 여백', SPACES, 'var(--space-7)'],
      ['--status-mark-bg', '비어 있음 표시 면', COLORS, 'var(--color-surface)'],
      ['--status-error-mark', '오류 표시 면', COLORS, 'var(--color-danger)'],
    ],
  },
  point: {
    name: '포인트',
    props: [
      ['value', '숫자', 'number', 1250],
      ['label', '앞 라벨', 'text', '내 포인트'],
      ['delta', '+ 붙이기 (받은 포인트)', 'bool', false],
    ],
    styles: [
      ['--point-fg', '숫자 색', COLORS, 'var(--color-accent)'],
      ['--point-label-fg', '라벨 색', COLORS, 'var(--color-text-muted)'],
      ['--point-gap', '아이콘-숫자 간격', SPACES, 'var(--space-1)'],
      ['--point-m-size', '큰 포인트 크기', FONTS, 'var(--font-title-s)'],
    ],
  },
  rank: {
    name: '순위 줄',
    props: [
      ['unit', '점수 단위', 'text', '점'],
      ['myRank', '내 등수', 'number', 4],
    ],
    styles: [
      ['--rank-top1', '1등 숫자 색', COLORS, 'var(--color-accent)'],
      ['--rank-top2', '2등 숫자 색', COLORS, 'var(--px-gray-200)'],
      ['--rank-top3', '3등 숫자 색', COLORS, 'var(--px-tan-300)'],
      ['--rank-me-bg', '내 줄 면', COLORS_NONE, 'var(--color-surface)'],
      ['--rank-me-badge', '"나" 표시 면', COLORS, 'var(--color-accent)'],
      ['--rank-bg', '다른 줄 면', COLORS_NONE, 'transparent'],
      ['--rank-line', '줄 사이 선', COLORS_NONE, 'var(--px-gray-900)'],
      ['--rank-gap', '줄 간격', SPACES, 'var(--space-1)'],
    ],
  },
};
