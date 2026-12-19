// e2e: 배포 이미지와 같은 Docker 컨테이너(npm run e2e:docker)나 이미 떠 있는 서버(E2E_URL)를 대상으로 돈다.
// 브라우저는 내려받지 않고 설치된 Chrome 을 화면 없이 쓴다.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  timeout: 30_000,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_URL ?? 'http://localhost:8090',
    channel: 'chrome',
    headless: true,
    trace: 'retain-on-failure',
  },
});
