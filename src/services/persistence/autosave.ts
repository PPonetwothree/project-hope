import { bridge } from '@/game/bridge';
import { toSave, useGameStore } from '@/state/gameStore';
import { useUiStore } from '@/state/uiStore';
import { saveGame } from './saveService';

let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;

async function write(): Promise<boolean> {
  const state = useGameStore.getState();
  if (!state.started) return false;
  try {
    await saveGame({ ...toSave(state), lastSavedAt: Date.now() });
    return true;
  } catch {
    return false;
  }
}

/** Saves immediately. `announce` shows a gentle confirmation (used by lanterns and the pause menu). */
export async function saveNow(announce = false): Promise<void> {
  bridge.emit('flush');
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  const ok = await write();
  if (announce) {
    useUiStore.getState().toast(
      ok
        ? 'Saved. You can stop whenever you like — the game also saves by itself.'
        : 'The game could not save to this device. Your browser may be blocking storage.',
    );
  }
}

/**
 * Saves a moment after anything changes, and again whenever the page is hidden or closed,
 * so an interrupted session (a call, a nurse, a nap) never costs the player anything.
 */
export function initAutosave(): void {
  if (started) return;
  started = true;
  useGameStore.subscribe((state, prev) => {
    if (!state.started || state === prev) return;
    if (timer) clearTimeout(timer);
    // A brand-new game is written straight away, so closing the page a moment later loses nothing.
    if (!prev.started) {
      timer = null;
      void write();
      return;
    }
    timer = setTimeout(() => {
      timer = null;
      void write();
    }, 600);
  });
  const flushNow = () => {
    bridge.emit('flush');
    void write();
  };
  window.addEventListener('pagehide', flushNow);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushNow();
  });
}
