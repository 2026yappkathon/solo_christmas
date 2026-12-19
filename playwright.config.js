// e2e: 배포 이미지와 같은 Docker 컨테이너(npm run e2e:docker)나 이미 떠 있는 서버(E2E_URL)를 대상으로 돈다.
// 브라우저는 내려받지 않고 설치된 Chrome 을 화면 없이 쓴다. 같은 시나리오를 데스크톱·폰 폭으로 한 번씩 돈다.
import { defineConfig } from '@playwright/test';

const baseURL = process.env.E2E_URL ?? 'http://localhost:8090';
const GAME_IDS = ['couple-catch', 'couple-slice', 'solo-find', 'couple-split', 'santa-map'];
const PHONE_VIEWPORT = { width: 390, height: 844 };

// 게임 설명 창(ui/HowToPlay)은 이미 본 것으로 두고 시작한다. 설명 창 자체는 e2e/howto.spec.js 가 따로 본다.
const howtoSeen = {
  cookies: [],
  origins: [{ origin: new URL(baseURL).origin, localStorage: GAME_IDS.map((id) => ({ name: `howto-seen:${id}`, value: '1' })) }],
};

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    channel: 'chrome',
    headless: true,
    trace: 'retain-on-failure',
    storageState: howtoSeen,
  },
  projects: [
    { name: 'desktop' },
    // isMobile·hasTouch: 실제 폰처럼 넘치는 내용이 화면 폭(layout viewport)을 늘리는 것까지 재현한다 (메뉴 넘침으로 640px 이 됐던 버그).
    { name: 'phone', use: { viewport: PHONE_VIEWPORT, isMobile: true, hasTouch: true } },
  ],
});
