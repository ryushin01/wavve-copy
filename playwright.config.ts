import { defineConfig, devices } from '@playwright/test'

// 빌드 결과를 vite preview로 띄워 실제 배포와 같은 파일로 E2E를 돌림
const port = 4173

export default defineConfig({
  testDir: './e2e',
  // CI에서는 실수로 남긴 test.only를 막음
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'on-first-retry',
  },
  // 화면 폭 결정(360px~1440px)에 맞춰 데스크톱·모바일 두 크기로 돌림
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `pnpm run build && pnpm run preview --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
})
