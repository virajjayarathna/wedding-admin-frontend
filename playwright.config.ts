import { defineConfig, devices } from '@playwright/test';

// Must match MOCK_JWT_SECRET in e2e/mock-backend.mts.
const MOCK_JWT_SECRET = 'e2e-test-secret-do-not-use-elsewhere';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // No Postgres/Docker in this environment — a tiny in-process stand-in
      // for wedding-backend covers the handful of endpoints these specs
      // need, so the real BFF routes (login/logout/me/proxy) still run
      // end to end rather than being mocked away.
      command: 'node e2e/mock-backend.mts',
      url: 'http://localhost:4100',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'npm run build && npm run start -- -p 3100',
      url: 'http://localhost:3100',
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        API_BASE_URL: 'http://localhost:4100/v1',
        JWT_SECRET: MOCK_JWT_SECRET,
        NEXT_PUBLIC_GUEST_BASE_URL: 'http://localhost:3101',
      },
    },
  ],
});
