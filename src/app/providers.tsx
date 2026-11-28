import { useEffect, type ReactNode } from 'react';
import { ACTIVITIES } from '@/features/minigames/registry';
import { bridge } from '@/game/bridge';
import { audio } from '@/game/systems/AudioSystem';
import { initAutosave } from '@/services/persistence/autosave';
import { loadGame } from '@/services/persistence/saveService';
import { useGameStore } from '@/state/gameStore';
import { useJournalStore } from '@/state/journalStore';
import { useNotebookStore } from '@/state/notebookStore';
import { applySettingsToDocument, settingsSnapshot, useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import type { LocationId } from '@/types/game';

let booted = false;

/** Loads everything from the device, then shows the main menu. Runs once. */
async function bootstrap(): Promise<void> {
  if (booted) return;
  booted = true;
  applySettingsToDocument(settingsSnapshot());
  const ui = useUiStore.getState();
  try {
    const { save, recovered } = await loadGame();
    if (save) useGameStore.getState().hydrate(save);
    if (recovered) {
      ui.setNotice('A saved game was found on this device but could not be read. It has been kept safely aside, and a new game can be started.');
    }
    await Promise.all([useJournalStore.getState().load(), useNotebookStore.getState().load()]);
  } catch {
    ui.setNotice('This browser is not allowing the game to store anything. You can still play, but progress will not be kept after you close the page.');
  }
  initAutosave();
  ui.setScreen('menu');

  // Offline support: only in built versions, so development is never served stale files.
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined);
  }
  // A handle for automated browser tests. Development builds only.
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__HOPE__ = {
      game: useGameStore,
      ui: useUiStore,
      settings: useSettingsStore,
      activityIds: Object.keys(ACTIVITIES),
      travel: (to: LocationId, spawn = 'default') => bridge.emit('travel', { to, spawn }),
    };
  }
}

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    void bootstrap();

    const offSettings = useSettingsStore.subscribe((s) => {
      applySettingsToDocument(settingsSnapshot(s));
      audio.sync();
    });

    // Sound may only start after the player has touched the page, and only if they turned it on.
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    // Escape pauses the game when nothing else is open. (Dialogs handle their own Escape.)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      const ui = useUiStore.getState();
      if (ui.screen === 'game' && ui.overlays.length === 0 && !ui.safetyOpen) {
        e.preventDefault();
        ui.push({ type: 'pause' });
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      offSettings();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return <>{children}</>;
}
