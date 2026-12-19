// 화면은 client/src/features/<이름>/index.jsx 에 하나씩 둔다.
// 폴더를 추가하면 자동으로 #/<이름> 화면이 생기므로 이 파일은 거의 고칠 일이 없다 (충돌 방지).
// 각 index.jsx 는 default 로 컴포넌트를, 선택으로 `export const meta = { title, order }` 를 내보낸다.
// 화면 이동은 하단 탭(ui/tabs.js)과 화면 안 버튼으로 한다. 탭에 없는 화면은 링크로만 들어온다.
import { useEffect, useState } from 'react';
import BottomTabs from './ui/BottomTabs.jsx';
import Breakthrough from './ui/Breakthrough.jsx';
import ErrorBoundary from './ui/ErrorBoundary.jsx';

const modules = import.meta.glob('./features/*/index.jsx', { eager: true });

const screens = Object.entries(modules)
  .map(([file, mod]) => {
    const name = file.split('/')[2];
    return { name, Component: mod.default, title: mod.meta?.title ?? name, order: mod.meta?.order ?? 100 };
  })
  .sort((a, b) => a.order - b.order);

function currentName() {
  // #/trees?tree=p_1 처럼 뒤에 붙은 ?값은 화면이 읽는다 (T31 공유 링크).
  return window.location.hash.replace(/^#\/?/, '').split('?')[0] || screens[0]?.name;
}

export default function App() {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    const onHash = () => setName(currentName());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const screen = screens.find((s) => s.name === name) ?? screens[0];
  if (!screen) return <p>client/src/features/ 에 화면이 없다.</p>;

  return (
    <>
      <main>
        <ErrorBoundary key={screen.name}>
          <screen.Component />
        </ErrorBoundary>
      </main>
      <Breakthrough />
      <BottomTabs screenNames={screens.map((s) => s.name)} current={screen.name} />
    </>
  );
}
