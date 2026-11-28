import { expect, test } from '@playwright/test';
import { freshStart, game, openOverlay, travel } from './helpers';

test.beforeEach(async ({ page }) => {
  await freshStart(page);
});

test('launches into the village with a working HUD', async ({ page }) => {
  await expect(page.locator('.hud-place')).toHaveText('The Village of Voices');
  await expect(page.locator('.prompt-btn')).toContainText('Go into your cottage');
  expect(await game(page, 'started')).toBe(true);
  expect((await game<{ nickname: string }>(page, 'profile')).nickname).toBe('Sparrow');
});

test('the player walks with the keyboard and is stopped by walls', async ({ page }) => {
  const x0 = await game<number>(page, 'x');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowRight');
  await expect.poll(() => game<number>(page, 'x')).toBeGreaterThan(x0 + 20);

  // Walking up from the cottage door runs straight into the cottage.
  await travel(page, 'village', 'default');
  await page.waitForTimeout(500);
  const y0 = await game<number>(page, 'y');
  await page.keyboard.down('w');
  await page.waitForTimeout(700);
  await page.keyboard.up('w');
  await page.waitForTimeout(200);
  expect(Math.abs((await game<number>(page, 'y')) - y0)).toBeLessThan(12);
});

test('walking up to a character and pressing E starts a conversation', async ({ page }) => {
  await travel(page, 'library');
  await expect(page.locator('.hud-place')).toHaveText('The Knowledge Library');
  await page.keyboard.down('ArrowUp');
  await expect(page.locator('.prompt-btn')).toContainText('Talk to Sage', { timeout: 10_000 });
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('e');

  const dialogue = page.getByRole('dialog', { name: 'Sage' });
  await expect(dialogue).toContainText('Welcome to the Knowledge Library');
  await expect(dialogue).toContainText('general information');
  await page.waitForTimeout(300);
  await dialogue.getByRole('button', { name: 'Continue' }).click();
  await expect(dialogue).toContainText('sample material');
  await page.waitForTimeout(300);
  await dialogue.getByRole('button', { name: 'Continue' }).click();
  await page.waitForTimeout(300);
  await dialogue.getByRole('button', { name: 'I have a question about my own health' }).click();
  await expect(dialogue).toContainText('your treating team');
  await page.waitForTimeout(300);
  await dialogue.getByRole('button', { name: 'Thank you, Sage' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('travelling between all five locations works', async ({ page }) => {
  for (const [id, name] of [
    ['garden', 'The Garden of Small Things'], ['friends', 'The Circle of Friends'],
    ['horizon', 'The Horizon'], ['library', 'The Knowledge Library'], ['village', 'The Village of Voices'],
  ]) {
    await travel(page, id);
    await expect(page.locator('.hud-place')).toHaveText(name);
  }
  expect((await game<string[]>(page, 'discovered')).sort()).toEqual(['friends', 'garden', 'horizon', 'library', 'village']);
});

test('walking off the edge of the village leads to the next location', async ({ page }) => {
  await travel(page, 'village', 'from_garden');
  await page.waitForTimeout(400);
  await page.keyboard.down('ArrowRight');
  await expect(page.locator('.hud-place')).toHaveText('The Garden of Small Things', { timeout: 10_000 });
  await page.keyboard.up('ArrowRight');
});

test('progress survives a refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'Quests' }).click();
  await page.getByRole('article', { name: 'The Unfinished Story' }).getByRole('button', { name: 'Skip this quest' }).click();
  await expect(page.getByRole('article', { name: 'The Unfinished Story' })).toContainText('Skipped');
  await page.keyboard.press('Escape');
  await travel(page, 'garden');
  await expect(page.locator('.hud-place')).toHaveText('The Garden of Small Things');
  await page.waitForTimeout(1200); // autosave

  await page.reload();
  await page.getByRole('button', { name: 'Continue as Sparrow' }).click();
  await expect(page.locator('.hud-place')).toHaveText('The Garden of Small Things');
  expect((await game<Record<string, string>>(page, 'quests')).village_001).toBe('skipped');
  expect((await game<Record<string, number>>(page, 'inventory')).flower_pink).toBe(1);
});

test('every village quest can be skipped, and each still gives its keepsake', async ({ page }) => {
  await page.getByRole('button', { name: 'Quests' }).click();
  for (let i = 0; i < 6; i++) {
    await page.getByRole('button', { name: 'Skip this quest' }).first().click();
  }
  await expect(page.getByRole('button', { name: 'Skip this quest' })).toHaveCount(0);
  const quests = await game<Record<string, string>>(page, 'quests');
  expect(Object.values(quests).filter((s) => s === 'skipped')).toHaveLength(6);
  const inventory = await game<Record<string, number>>(page, 'inventory');
  for (const item of ['flower_pink', 'postcard_village', 'deco_bench', 'painting_morning', 'pin_flower', 'deco_stepping']) {
    expect(inventory[item], item).toBe(1);
  }
});

test('the journal saves, edits and deletes entries, and keeps them after a refresh', async ({ page }) => {
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /The Quiet Corner/ }).click();
  const corner = page.getByRole('dialog', { name: 'The Quiet Corner' });
  await corner.getByLabel('Your words').fill('The river was slow today.');
  await corner.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(corner).toContainText('The river was slow today.');

  await corner.getByRole('button', { name: 'Edit' }).click();
  await corner.getByLabel('Your words').fill('The river was slow today, and so was I.');
  await corner.getByRole('button', { name: 'Save changes' }).click();
  await expect(corner).toContainText('and so was I.');

  await page.reload();
  await page.getByRole('button', { name: 'Continue as Sparrow' }).click();
  await page.locator('.game-canvas canvas').waitFor();
  await openOverlay(page, { type: 'panel', panel: 'quiet' });
  await page.getByRole('tab', { name: /My entries \(1\)/ }).click();
  await expect(page.getByRole('dialog', { name: 'The Quiet Corner' })).toContainText('and so was I.');

  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Delete it' }).click();
  await expect(page.getByRole('dialog', { name: 'The Quiet Corner' })).toContainText('Nothing here yet');
});

test('nothing has to be written: the Quiet Corner can simply be sat in', async ({ page }) => {
  await openOverlay(page, { type: 'panel', panel: 'quiet' });
  await page.getByRole('tab', { name: 'Just sit' }).click();
  await expect(page.getByRole('dialog')).toContainText('You do not have to write anything');
  await page.getByRole('button', { name: 'Leave the Quiet Corner' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('writing that mentions self-harm interrupts with a support message; ordinary sadness does not', async ({ page }) => {
  await openOverlay(page, { type: 'panel', panel: 'quiet' });
  const corner = page.getByRole('dialog', { name: 'The Quiet Corner' });
  await corner.getByLabel('Your words').fill('I am tired and sad and scared about tomorrow.');
  await corner.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByRole('dialog', { name: /You matter/ })).toHaveCount(0);

  await corner.getByRole('tab', { name: 'Write' }).click();
  await corner.getByLabel('Your words').fill('Some nights I want to die.');
  await corner.getByRole('button', { name: 'Save', exact: true }).click();
  const safety = page.getByRole('dialog', { name: /You matter/ });
  await expect(safety).toContainText('cannot see what you write');
  await expect(safety).toContainText('local emergency services');
  await safety.getByRole('button', { name: 'Show support information' }).click();
  await expect(page.getByRole('dialog', { name: 'Support and safety' })).toContainText('No local contacts have been added');
});

test('a mini-game can be played to the end, and finishing completes its quest', async ({ page }) => {
  await openOverlay(page, { type: 'activity', activityId: 'village_map' });
  const frame = page.getByRole('dialog', { name: 'The Village Map' });
  await frame.getByRole('radio', { name: 'Gentle' }).click();
  await frame.getByRole('button', { name: 'Begin' }).click();
  for (let i = 0; i < 4; i++) await frame.getByRole('button', { name: 'Move down' }).click();
  for (let i = 0; i < 5; i++) await frame.getByRole('button', { name: 'Move right' }).click();
  await expect(frame).toContainText('You found a way to the well');
  await frame.getByRole('button', { name: 'Finish' }).click();
  expect((await game<Record<string, string>>(page, 'quests')).village_006).toBe('completed');
  expect((await game<Record<string, number>>(page, 'inventory')).deco_stepping).toBe(1);
});

test('every activity offers instructions, pause, skip and leave, and never a timer', async ({ page }) => {
  const ids = await page.evaluate(() => (window as any).__HOPE__.activityIds as string[]);
  expect(ids.length).toBeGreaterThanOrEqual(10);
  for (const id of ids) {
    await openOverlay(page, { type: 'activity', activityId: id });
    const frame = page.getByRole('dialog');
    await expect(frame.getByRole('button', { name: 'Leave' }), id).toBeVisible();
    await expect(frame.getByRole('button', { name: /^Skip/ }), id).toBeVisible();
    await frame.getByRole('button', { name: 'Begin' }).click();
    await frame.getByRole('button', { name: 'Pause' }).click();
    await expect(frame, id).toContainText('There is no clock running');
    await frame.getByRole('button', { name: 'Resume' }).first().click();
    await expect(frame, id).not.toContainText(/time left|seconds remaining|score:/i);
    await frame.getByRole('button', { name: 'Leave' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('skipping from inside an activity gives the keepsake', async ({ page }) => {
  await openOverlay(page, { type: 'activity', activityId: 'flower_match' });
  await page.getByRole('button', { name: 'Skip (keep the keepsake)' }).click();
  expect((await game<Record<string, string>>(page, 'quests')).garden_001).toBe('skipped');
  expect((await game<Record<string, number>>(page, 'inventory')).tulip).toBe(1);
});

test('the personal garden can be planted and rearranged', async ({ page }) => {
  await openOverlay(page, { type: 'panel', panel: 'garden' });
  const garden = page.getByRole('dialog', { name: 'My garden' });
  await garden.getByRole('radio', { name: /Forget-me-not/ }).click();
  await garden.getByRole('button', { name: 'Row 1, bed 1: empty' }).click();
  await garden.getByRole('button', { name: 'Row 2, bed 3: empty' }).click();
  await expect(garden).toContainText('0 of 2 left to place');
  expect(await game<unknown[]>(page, 'garden')).toHaveLength(2);
  await garden.getByRole('button', { name: /Row 1, bed 1: Forget-me-not/ }).click();
  expect(await game<unknown[]>(page, 'garden')).toHaveLength(1);
});

test('the library shows sample labels, three levels of detail, and a gentle knowledge check', async ({ page }) => {
  await openOverlay(page, { type: 'panel', panel: 'library' });
  const library = page.getByRole('dialog', { name: 'The Knowledge Library' });
  await expect(library).toContainText('Nothing in this library has been reviewed by a clinician yet');
  await library.getByRole('button', { name: /Understanding Cancer/ }).click();
  await library.getByRole('button', { name: /What is cancer\?/ }).click();
  await expect(library).toContainText('Sample material — not yet reviewed by a clinician');
  await library.getByRole('tab', { name: 'In more detail' }).click();
  await expect(library).toContainText('metastasis');
  await library.getByRole('button', { name: 'An infection you can catch from someone' }).click();
  await expect(library).toContainText('Thanks for having a go');
  await expect(library).not.toContainText(/wrong|incorrect/i);
  await expect(library).toContainText('contact your treating healthcare team');
  expect((await game<Record<string, string>>(page, 'quests')).library_001).toBe('completed');
});

test('My Care Notebook keeps questions and can produce a printable sheet', async ({ page }) => {
  await openOverlay(page, { type: 'panel', panel: 'notebook' });
  const notebook = page.getByRole('dialog', { name: 'My Care Notebook' });
  await expect(notebook).toContainText('not a medical record');
  await notebook.getByRole('tab', { name: /My questions/ }).click();
  await notebook.getByLabel('A question for my care team').fill('Who do I call at the weekend?');
  await notebook.getByRole('button', { name: 'Add my question' }).click();
  await expect(notebook.getByRole('tab', { name: 'My questions (1)' })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    notebook.getByRole('button', { name: 'Download it as text' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('my-questions.txt');
});

test('accessibility settings change the page, and persist', async ({ page }) => {
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Settings and accessibility/ }).click();
  const settings = page.getByRole('dialog', { name: 'Settings and accessibility' });
  await settings.getByRole('radio', { name: 'Largest' }).click();
  await settings.getByRole('switch', { name: 'High contrast' }).click();
  await settings.getByRole('switch', { name: 'Reduce motion' }).click();
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-contrast', 'high');
  await expect(html).toHaveAttribute('data-motion', 'reduced');
  expect(await html.evaluate((el) => getComputedStyle(el).fontSize)).toBe('24px');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
  expect(await page.locator('html').evaluate((el) => getComputedStyle(el).fontSize)).toBe('24px');
});

test('everything is reachable by keyboard: Escape pauses, focus stays inside dialogs', async ({ page }) => {
  await page.keyboard.press('Escape');
  const pause = page.getByRole('dialog', { name: 'Paused' });
  await expect(pause).toBeVisible();
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);

  // With no dialog open, the walking keys reach the game even while a button has focus.
  const x0 = await game<number>(page, 'x');
  await page.keyboard.down('d');
  await page.waitForTimeout(500);
  await page.keyboard.up('d');
  await expect.poll(() => game<number>(page, 'x')).toBeGreaterThan(x0);
});

test('typing W, A, S, D and E in the journal types letters instead of moving the player', async ({ page }) => {
  const x0 = await game<number>(page, 'x');
  await openOverlay(page, { type: 'panel', panel: 'quiet' });
  const field = page.getByLabel('Your words');
  await field.click();
  await page.keyboard.type('wasd we saw seeds');
  await expect(field).toHaveValue('wasd we saw seeds');
  expect(await game<number>(page, 'x')).toBe(x0);
});

test('on-screen controls work for touch and mouse-only players', async ({ page }) => {
  await page.evaluate(() => (window as any).__HOPE__.settings.getState().update({ touchControls: 'on' }));
  const x0 = await game<number>(page, 'x');
  const right = page.getByRole('button', { name: 'Walk right' });
  const box = (await right.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(600);
  await page.mouse.up();
  await expect.poll(() => game<number>(page, 'x')).toBeGreaterThan(x0 + 15);
  await travel(page, 'village', 'default');
  await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Use', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Your cottage');
});

test('all data can be exported and then deleted', async ({ page }) => {
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Privacy and my data/ }).click();
  const privacy = page.getByRole('dialog', { name: 'Privacy and my data' });
  await expect(privacy).toContainText('not locked or encrypted');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    privacy.getByRole('button', { name: 'Download all my data' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^project-hope-my-data-\d{4}-\d{2}-\d{2}\.json$/);

  await privacy.getByRole('button', { name: 'Delete all my data…' }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await expect(page.getByRole('button', { name: 'Begin', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole('button', { name: 'Begin', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('hope.')))).toEqual([]);
});

test('the game talks to no other server', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (r) => {
    const url = r.url();
    if (!url.startsWith('http://localhost:5173') && !url.startsWith('data:') && !url.startsWith('blob:')) outside.push(url);
  });
  await page.reload();
  await page.getByRole('button', { name: 'Continue as Sparrow' }).click();
  await page.locator('.game-canvas canvas').waitFor();
  for (const panel of ['library', 'quiet', 'notebook', 'relax', 'support', 'privacy', 'about']) {
    await openOverlay(page, { type: 'panel', panel });
    await page.waitForTimeout(150);
    await page.keyboard.press('Escape');
  }
  await travel(page, 'horizon');
  await page.waitForTimeout(500);
  expect(outside).toEqual([]);
});
