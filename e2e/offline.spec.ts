import { expect, test } from '@playwright/test';

/** Runs against the built game (npm run build && npm run preview), where the service worker exists. */
test('after one visit, the whole game loads and plays with no network at all', async ({ page, context }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main menu' }).waitFor();

  // Wait until the service worker has cached the game and taken control of the page.
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)), { timeout: 20_000 }).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('navigation', { name: 'Main menu' })).toBeVisible();

  // Start a game offline: this needs the lazily loaded game engine to come from the cache too.
  await page.getByRole('button', { name: 'Begin', exact: true }).click();
  await page.getByRole('button', { name: /I understand/ }).click();
  await page.getByRole('button', { name: 'Start exploring' }).click();
  await page.locator('.game-canvas canvas').waitFor();
  await expect(page.locator('.hud-place')).toHaveText('The Village of Voices');

  // Local saving and the journal work offline.
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /The Quiet Corner/ }).click();
  await page.getByLabel('Your words').fill('Written with no connection.');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'The Quiet Corner' })).toContainText('Written with no connection.');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1000);

  await page.reload();
  await page.getByRole('button', { name: /^Continue/ }).click();
  await page.locator('.game-canvas canvas').waitFor();

  // The support page still opens offline (its local-contacts file is cached too).
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Support and safety/ }).click();
  await expect(page.getByRole('dialog', { name: 'Support and safety' })).toContainText('Local support contacts');
});

test('the preview build says plainly that its educational content is unreviewed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('note')).toContainText('has not been clinically reviewed');
});
