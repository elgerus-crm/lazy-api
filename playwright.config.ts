import { defineConfig, devices } from '@playwright/test';

const PORT = 3200;
const isCi = process.env.CI !== undefined;

/** Tests of the built application in a real browser. `npm run test:e2e` runs them. */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  workers: 2,
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: '**/phone.e2e.ts' },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: '**/phone.e2e.ts' },
  ],
  webServer: {
    // WHY a folder of its own: `npm run dev` keeps writing to `dist-web`.
    command: 'npm run build:e2e && tsx src/testing/e2e-server.ts',
    url: `http://localhost:${PORT}/index.html`,
    env: { PORT: String(PORT) },
    timeout: 60_000,
    reuseExistingServer: false,
  },
});
