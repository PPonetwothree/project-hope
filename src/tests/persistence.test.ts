import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { kvGet, kvSet, resetDbConnection } from '@/services/persistence/db';
import { deleteJournal, listJournal, loadGame, loadNotebook, putJournal, saveGame, saveNotebook } from '@/services/persistence/saveService';
import { LOCAL_STORAGE_PREFIX, deleteAllLocalData } from '@/services/privacy/dataDeletion';
import { DEFAULT_APPEARANCE, newSave } from '@/state/gameStore';
import { emptyNotebook } from '@/state/notebookStore';
import type { JournalEntry } from '@/types/journal';

// A tiny localStorage stand-in for the deletion test.
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  get length() { return store.size; },
  key: (i: number) => Array.from(store.keys())[i] ?? null,
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => store.clear(),
} as Storage;

const entry = (id: string, createdAt: number): JournalEntry => ({
  id, kind: 'journal', title: '', text: `entry ${id}`, emotions: [], prompt: null, createdAt, updatedAt: createdAt,
});

beforeEach(async () => {
  await deleteAllLocalData();
  store.clear();
});

describe('local save', () => {
  it('returns nothing on a fresh device', async () => {
    expect(await loadGame()).toEqual({ save: null, recovered: false });
  });

  it('round-trips a save through IndexedDB', async () => {
    const save = { ...newSave(), started: true, profile: { nickname: 'Wren', appearance: DEFAULT_APPEARANCE }, x: 120, y: 88, inventory: { tulip: 2 } };
    await saveGame(save);
    await resetDbConnection(); // as if the page had been closed and reopened
    const loaded = await loadGame();
    expect(loaded.recovered).toBe(false);
    expect(loaded.save).toMatchObject({ started: true, x: 120, y: 88, inventory: { tulip: 2 } });
    expect(loaded.save?.profile.nickname).toBe('Wren');
  });

  it('refuses to write a malformed save', async () => {
    await expect(saveGame({ ...newSave(), location: 'moon' } as never)).rejects.toThrow();
  });

  it('keeps an unreadable save aside instead of crashing or wiping it', async () => {
    await kvSet('save', { schemaVersion: 99, nonsense: true });
    const loaded = await loadGame();
    expect(loaded).toEqual({ save: null, recovered: true });
    expect(await kvGet('save-backup')).toEqual({ schemaVersion: 99, nonsense: true });
  });
});

describe('journal and notebook storage', () => {
  it('saves, lists newest first, and deletes entries', async () => {
    await putJournal(entry('a', 1000));
    await putJournal(entry('b', 2000));
    expect((await listJournal()).map((e) => e.id)).toEqual(['b', 'a']);
    await deleteJournal('b');
    expect((await listJournal()).map((e) => e.id)).toEqual(['a']);
  });

  it('round-trips the care notebook', async () => {
    const nb = emptyNotebook();
    nb.questions.push({ id: 'q', category: 'Follow-up arrangements', text: 'When is my next appointment?', asked: false, answer: '' });
    await saveNotebook(nb);
    expect((await loadNotebook())?.questions[0].text).toBe('When is my next appointment?');
  });
});

describe('delete all local data', () => {
  it('removes the save, journal, notebook and settings, and leaves other sites’ data alone', async () => {
    await saveGame({ ...newSave(), started: true });
    await putJournal(entry('a', 1));
    await saveNotebook(emptyNotebook());
    localStorage.setItem(`${LOCAL_STORAGE_PREFIX}settings`, '{"muted":false}');
    localStorage.setItem('unrelated', 'keep');

    await deleteAllLocalData();

    expect(await loadGame()).toEqual({ save: null, recovered: false });
    expect(await listJournal()).toEqual([]);
    expect(await loadNotebook()).toBeNull();
    expect(localStorage.getItem(`${LOCAL_STORAGE_PREFIX}settings`)).toBeNull();
    expect(localStorage.getItem('unrelated')).toBe('keep');
  });
});
