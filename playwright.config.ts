
import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  fullyParallel: false,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: 1,

  timeout: 60000,

  reporter: 'list',

  use: {
    trace: 'on-first-retry',

    // Run in visible browser
    headless: false,

    // Slow down browser actions slightly
    launchOptions: {
      slowMo: 500,
    },
  },

  // Run only in Chromium
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
