// 상점은 트리 화면 안의 [상점] 보기로 옮겼다. 예전 링크 #/shop 은 그쪽으로 넘긴다.
import { useEffect } from 'react';

export const meta = { title: '상점', order: 55 };

export default function Shop() {
  useEffect(() => {
    window.location.replace('#/tree?view=shop');
  }, []);
  return null;
}
