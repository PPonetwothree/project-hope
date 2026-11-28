import { SaveGameSchema, type SaveGame } from '@/types/game';
import { NotebookSchema, JournalEntrySchema, type JournalEntry, type Notebook } from '@/types/journal';
import { db, kvGet, kvSet } from './db';

const SAVE_KEY = 'save';
const BACKUP_KEY = 'save-backup';
const NOTEBOOK_KEY = 'notebook';

export interface LoadResult {
  save: SaveGame | null;
  /** True when a save existed but could not be read. The raw data is kept under `save-backup`. */
  recovered: boolean;
}

export async function loadGame(): Promise<LoadResult> {
  let raw: unknown;
  try {
    raw = await kvGet(SAVE_KEY);
  } catch {
    return { save: null, recovered: false };
  }
  if (raw === undefined) return { save: null, recovered: false };
  const parsed = SaveGameSchema.safeParse(raw);
  if (parsed.success) return { save: parsed.data, recovered: false };
  // Never silently destroy a save we cannot read: keep a copy and tell the player.
  try {
    await kvSet(BACKUP_KEY, raw);
  } catch {
    /* storage unavailable — nothing more we can do */
  }
  return { save: null, recovered: true };
}

export async function saveGame(save: SaveGame): Promise<void> {
  await kvSet(SAVE_KEY, SaveGameSchema.parse(save));
}

export async function loadNotebook(): Promise<Notebook | null> {
  try {
    const parsed = NotebookSchema.safeParse(await kvGet(NOTEBOOK_KEY));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function saveNotebook(nb: Notebook): Promise<void> {
  await kvSet(NOTEBOOK_KEY, NotebookSchema.parse(nb));
}

export async function listJournal(): Promise<JournalEntry[]> {
  try {
    const rows = await db().journal.orderBy('createdAt').reverse().toArray();
    return rows.filter((r) => JournalEntrySchema.safeParse(r).success);
  } catch {
    return [];
  }
}

export async function putJournal(entry: JournalEntry): Promise<void> {
  await db().journal.put(JournalEntrySchema.parse(entry));
}

export async function deleteJournal(id: string): Promise<void> {
  await db().journal.delete(id);
}
