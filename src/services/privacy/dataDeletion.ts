import Dexie from 'dexie';
import { resetDbConnection } from '@/services/persistence/db';

export const LOCAL_STORAGE_PREFIX = 'hope.';

/**
 * Removes everything the player has created: save, journal, notebook and preferences.
 * The offline copy of the game itself (static files, no personal data) is left in place so the game still opens.
 */
export async function deleteAllLocalData(): Promise<void> {
  await resetDbConnection();
  await Dexie.delete('project-hope');
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LOCAL_STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* localStorage may be unavailable (private mode) */
  }
}
