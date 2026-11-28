import { expect, type Page } from '@playwright/test';

/** Wipes everything the game has stored, then starts a new game as "Sparrow". */
export async function freshStart(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main menu' }).waitFor();
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('project-hope');
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
    });
    localStorage.clear();
  });
  await page.reload();
  await page.getByRole('button', { name: 'Begin', exact: true }).click();
  await page.getByRole('button', { name: /I understand/ }).click();
  await page.getByLabel(/A name for your character/).fill('Sparrow');
  await page.getByRole('button', { name: 'Start exploring' }).click();
  await page.locator('.game-canvas canvas').waitFor();
  await expect.poll(() => game(page, 'discovered')).toContain('village');
  // Let the first save reach IndexedDB before a test reloads the page.
  await page.waitForTimeout(400);
}

/** Reads one field of the game store (dev builds expose it as window.__HOPE__). */
export function game<T = unknown>(page: Page, field: string): Promise<T> {
  return page.evaluate((f) => (window as any).__HOPE__.game.getState()[f], field);
}

export function travel(page: Page, to: string, spawn = 'default'): Promise<void> {
  return page.evaluate(([t, s]) => (window as any).__HOPE__.travel(t, s), [to, spawn]);
}

export function openOverlay(page: Page, overlay: Record<string, unknown>): Promise<void> {
  return page.evaluate((o) => (window as any).__HOPE__.ui.getState().push(o), overlay);
}
