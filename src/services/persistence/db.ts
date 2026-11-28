import Dexie, { type Table } from 'dexie';
import type { JournalEntry } from '@/types/journal';

export interface KvRow {
  key: string;
  value: unknown;
  updatedAt: number;
}

/** Local-only database. Nothing in here is ever sent anywhere. It is NOT encrypted. */
export class HopeDB extends Dexie {
  kv!: Table<KvRow, string>;
  journal!: Table<JournalEntry, string>;

  constructor() {
    super('project-hope');
    this.version(1).stores({
      kv: 'key',
      journal: 'id, createdAt, kind',
    });
  }
}

let instance: HopeDB | null = null;

export function db(): HopeDB {
  if (!instance) instance = new HopeDB();
  return instance;
}

/** Closes and forgets the connection (used after deleting everything, and by tests). */
export async function resetDbConnection(): Promise<void> {
  if (instance) {
    instance.close();
    instance = null;
  }
}

export async function kvGet(key: string): Promise<unknown | undefined> {
  return (await db().kv.get(key))?.value;
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  await db().kv.put({ key, value, updatedAt: Date.now() });
}
