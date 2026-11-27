import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

/**
 * Test E2E sulla build di produzione (vite preview), così service worker e manifest sono quelli reali.
 * WebKit non è disponibile nel container: il progetto "iphone" emula viewport, touch e user agent di iPhone
 * su Chromium. Il comportamento di Safari va confermato su dispositivo reale (vedi docs/ROADMAP.md, Fase 7).
 */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone', use: { ...devices['iPhone 14'], browserName: 'chromium' } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
