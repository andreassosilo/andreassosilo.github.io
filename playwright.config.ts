import { defineConfig, devices } from '@playwright/test'
const offline = process.env.PW_OFFLINE === '1'
const local = 'http://127.0.0.1:4391'
const chromiumOptions = {
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: ['--enable-unsafe-swiftshader'],
}
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30000,
  expect: { timeout: 6000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: offline ? 'https://portfolio.test' : local,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], launchOptions: chromiumOptions } },
    { name: 'firefox', testIgnore: /webgl\.spec\.ts$/, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: /webgl\.spec\.ts$/, use: { ...devices['Desktop Safari'] } },
    {
      name: 'android',
      testIgnore: /webgl\.spec\.ts$/,
      use: { ...devices['Pixel 7'], launchOptions: chromiumOptions },
    },
    { name: 'ios', testIgnore: /webgl\.spec\.ts$/, use: { ...devices['iPhone 14'] } },
  ],
  webServer: offline
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4391 --strictPort',
        url: local,
        reuseExistingServer: false,
      },
})
