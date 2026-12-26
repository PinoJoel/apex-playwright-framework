import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const isLocalDemo = env.baseUrl.includes('127.0.0.1') || env.baseUrl.includes('localhost');

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }]
  ],
  use: {
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
    navigationTimeout: 15000
  },
  webServer: isLocalDemo
    ? {
        command: 'npx tsx demo-apex-app/server.ts',
        port: 4173,
        reuseExistingServer: !process.env.CI,
        timeout: 30000
      }
    : undefined,
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
