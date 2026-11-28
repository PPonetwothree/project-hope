import { defineConfig } from '@playwright/test';

/**
 * Browser tests. Two servers are used:
 *  - the dev server (5173) for gameplay tests, which use the dev-only window.__HOPE__ handle;
 *  - the built game (4317) for the offline test, because the service worker exists only in builds.
 * The tests run in the Microsoft Edge that ships with Windows, so no browser download is needed.
 * Set HOPE_BROWSER=chrome (or leave it empty to use Playwright's own Chromium) on other systems.
 */
const channel = process.env.HOPE_BROWSER === undefined ? 'msedge' : process.env.HOPE_BROWSER || undefined;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: { channel, viewport: { width: 1280, height: 720 }, trace: 'retain-on-failure' },
  projects: [
    { name: 'game', testIgnore: '**/offline.spec.ts', use: { baseURL: 'http://localhost:5173' } },
    { name: 'offline', testMatch: '**/offline.spec.ts', use: { baseURL: 'http://localhost:4317' } },
  ],
  webServer: [
    { command: 'npm run dev -- --port 5173 --strictPort', url: 'http://localhost:5173', reuseExistingServer: true, timeout: 60_000 },
    { command: 'npm run build && npm run preview', url: 'http://localhost:4317', reuseExistingServer: false, timeout: 180_000 },
  ],
});
