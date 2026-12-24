import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.js',
  // One test at a time, because all tests share one database
  workers: 1,
  use: {
    // Use the installed Chrome instead of downloading a browser
    channel: 'chrome',
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:3001',
    // Save a screenshot when a website test fails
    screenshot: 'only-on-failure',
  },
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
  ],
});