// 하단 탭: 폰 앱처럼 화면 아래에 붙는 4칸 이동 막대. 탭 목록은 ui/tabs.js 한 곳에 있다.
import { activeTab, visibleTabs, NO_TABS_SCREENS } from './tabs.js';
import './bottom-tabs.css';

export default function BottomTabs({ screenNames, current }) {
  const tabs = visibleTabs(screenNames);
  const active = activeTab(tabs, current);
  if (tabs.length === 0 || NO_TABS_SCREENS.includes(current)) return null;
  return (
    <nav className="bottom-tabs" aria-label="화면 이동">
      {tabs.map((tab) => (
        <a key={tab.label} href={`#/${tab.screens[0]}`} aria-current={tab === active ? 'page' : undefined}>
          <span className="bottom-tabs__glyph" aria-hidden="true">{tab.glyph}</span>
          <span className="bottom-tabs__label">{tab.label}</span>
        </a>
      ))}
    </nav>
  );
}
