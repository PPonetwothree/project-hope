// Visual smoke tool: walks through the game in a headless browser and saves screenshots.
// Usage: start `npm run dev`, then `node e2e/shots.mjs [outDir]`.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = process.argv[2] ?? 'test-results/shots';
const base = process.env.HOPE_URL ?? 'http://localhost:5173';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: process.env.HOPE_BROWSER ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

const shot = async (name) => { await page.screenshot({ path: join(out, `${name}.png`) }); console.log('shot', name); };
const hope = (fn, arg) => page.evaluate(fn, arg);

await page.goto(base);
await page.getByRole('button', { name: /Begin|Start a new world/ }).waitFor();
await shot('01-menu');

// A fresh game every run.
await hope(async () => {
  const dbs = await indexedDB.databases();
  await Promise.all(dbs.map((d) => new Promise((r) => { const q = indexedDB.deleteDatabase(d.name); q.onsuccess = q.onerror = q.onblocked = r; })));
  localStorage.clear();
});
await page.reload();
await page.getByRole('button', { name: 'Begin' }).click();
await shot('02-welcome');
await page.getByRole('button', { name: /I understand/ }).click();
await page.getByLabel(/A name for your character/).fill('Sparrow');
await shot('03-creator');
await page.getByRole('button', { name: 'Start exploring' }).click();
await page.waitForSelector('.game-canvas canvas');
await page.waitForTimeout(1500);
await shot('04-village-start');

const places = [
  ['village', 'default'], ['village', 'from_library'], ['village', 'from_garden'], ['library', 'default'],
  ['garden', 'default'], ['friends', 'default'], ['horizon', 'default'],
];
let n = 5;
for (const [to, spawn] of places) {
  await hope(([t, s]) => window.__HOPE__.travel(t, s), [to, spawn]);
  await page.waitForTimeout(900);
  await shot(`${String(n++).padStart(2, '0')}-${to}-${spawn}`);
}

// Panels and activities.
const open = async (overlay, name) => {
  await hope((o) => { const ui = window.__HOPE__.ui.getState(); ui.closeAll(); ui.push(o); }, overlay);
  await page.waitForTimeout(350);
  await shot(name);
};
await open({ type: 'pause' }, '20-pause');
await open({ type: 'panel', panel: 'library', param: 'module:A' }, '21-library');
await open({ type: 'panel', panel: 'quiet' }, '22-quiet');
await open({ type: 'panel', panel: 'garden' }, '23-garden');
await open({ type: 'panel', panel: 'notebook' }, '24-notebook');
await open({ type: 'panel', panel: 'relax' }, '25-relax');
await open({ type: 'panel', panel: 'quests' }, '26-quests');
await open({ type: 'panel', panel: 'settings' }, '27-settings');
await open({ type: 'activity', activityId: 'flower_match' }, '28-activity-intro');
await page.getByRole('button', { name: 'Begin' }).click();
await page.waitForTimeout(300);
await shot('29-flower-match');
await hope(() => window.__HOPE__.ui.getState().closeAll());

// A closer look at particular spots.
const walk = async (key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); await page.waitForTimeout(250); };
await hope(() => window.__HOPE__.travel('horizon', 'default'));
await page.waitForTimeout(900);
await walk('ArrowUp', 3200);
await shot('30-horizon-shore');
await walk('ArrowRight', 3600);
await shot('31-horizon-lighthouse');
await hope(() => window.__HOPE__.travel('garden', 'default'));
await page.waitForTimeout(900);
await walk('ArrowRight', 4200);
await shot('32-garden-middle');
await hope(() => window.__HOPE__.travel('friends', 'default'));
await page.waitForTimeout(900);
await walk('ArrowDown', 3600);
await shot('33-friends-fire');
await hope(() => window.__HOPE__.travel('village', 'from_garden'));
await page.waitForTimeout(900);
await walk('ArrowLeft', 2600);
await shot('34-village-bridge');
await open({ type: 'dialogue', scriptId: 'rowan', nodeId: 'intro' }, '35-dialogue');
await hope(() => window.__HOPE__.ui.getState().closeAll());
await hope(() => window.__HOPE__.settings.getState().update({ highContrast: true }));
await open({ type: 'panel', panel: 'quests' }, '36-high-contrast');
await hope(() => { window.__HOPE__.ui.getState().closeAll(); window.__HOPE__.settings.getState().update({ highContrast: false, touchControls: 'on' }); });
await page.setViewportSize({ width: 390, height: 780 });
await page.waitForTimeout(700);
await shot('37-phone');
await open({ type: 'panel', panel: 'library', param: 'module:B' }, '38-phone-library');

console.log(errors.length ? `CONSOLE ERRORS:\n${errors.join('\n')}` : 'no console errors');
await browser.close();
