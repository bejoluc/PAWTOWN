import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  use: {
    channel: process.env.PW_CHANNEL || 'chrome',
    baseURL: 'http://127.0.0.1:4173',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  globalSetup: './tests/preview.ts',
})
