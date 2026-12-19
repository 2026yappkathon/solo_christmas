// 하단 탭 목록 — 탭을 더하거나 빼려면 이 배열만 고친다 .
// screens: 이 탭에 속한 화면 이름. 그 화면에 있으면 탭이 켜지고, 첫 번째가 탭을 눌렀을 때 가는 화면이다.
// glyph: 탭 아이콘 SVG(DESIGN.md 8.5)가 오기 전까지 보여 줄 글자.
export const TABS = [
  { label: '게임판', glyph: '🎮', screens: ['board', 'couple-catch', 'couple-slice', 'solo-find', 'couple-split', 'santa-map', 'result'] },
  { label: '트리', glyph: '🎄', screens: ['tree', 'shop', 'finale'] },
  { label: '구경', glyph: '👀', screens: ['trees', 'certificate'] },
  { label: '랭킹', glyph: '🏆', screens: ['rankings', 'friends'] },
  { label: '내 정보', glyph: '👤', screens: ['me'] },
];

// 게임을 하는 동안은 하단 탭을 숨겨 게임이 화면을 다 쓰게 한다. 나가기는 게임 오른쪽 위 × (ui/HowToPlay).
export const NO_TABS_SCREENS = ['couple-catch', 'couple-slice', 'solo-find', 'couple-split', 'santa-map'];

// 화면이 실제로 있는 탭만 남긴다 (탭 목록이 화면보다 먼저 바뀌어도 없는 화면으로 가지 않게).
export function visibleTabs(screenNames) {
  return TABS.filter((tab) => screenNames.includes(tab.screens[0]));
}

export function activeTab(tabs, screenName) {
  return tabs.find((tab) => tab.screens.includes(screenName)) ?? null;
}
