import { create } from 'zustand';
import type { PanelId } from '@/types/game';
import type { Screen } from '@/app/routes';

export type Overlay =
  | { type: 'dialogue'; scriptId: string; nodeId: string }
  | { type: 'activity'; activityId: string }
  | { type: 'panel'; panel: PanelId; param?: string }
  | { type: 'sign'; title: string; text: string }
  | { type: 'pause' };

export interface Toast {
  id: number;
  text: string;
}

interface UiState {
  screen: Screen;
  /** A stack: the last overlay is the one on screen. Closing it reveals the one beneath. */
  overlays: Overlay[];
  prompt: string | null;
  toasts: Toast[];
  caption: string | null;
  safetyOpen: boolean;
  /** Text handed to the print view. */
  printText: string | null;
  notice: string | null;

  setScreen: (screen: Screen) => void;
  push: (overlay: Overlay) => void;
  pop: () => void;
  replaceTop: (overlay: Overlay) => void;
  closeAll: () => void;
  setPrompt: (prompt: string | null) => void;
  toast: (text: string) => void;
  dismissToast: (id: number) => void;
  setCaption: (caption: string | null) => void;
  showSafety: (open: boolean) => void;
  setPrintText: (text: string | null) => void;
  setNotice: (notice: string | null) => void;
}

let toastId = 0;

/** Transient interface state only. Nothing here is saved, and nothing here is game progress. */
export const useUiStore = create<UiState>()((set) => ({
  screen: 'loading',
  overlays: [],
  prompt: null,
  toasts: [],
  caption: null,
  safetyOpen: false,
  printText: null,
  notice: null,

  setScreen: (screen) => set({ screen, overlays: [], prompt: null }),
  push: (overlay) => set((s) => ({ overlays: [...s.overlays, overlay] })),
  pop: () => set((s) => ({ overlays: s.overlays.slice(0, -1) })),
  replaceTop: (overlay) => set((s) => ({ overlays: [...s.overlays.slice(0, -1), overlay] })),
  closeAll: () => set({ overlays: [] }),
  setPrompt: (prompt) => set((s) => (s.prompt === prompt ? s : { prompt })),
  toast: (text) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-1), { id, text }] }));
    if (typeof window !== 'undefined') {
      window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 6000);
    }
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  setCaption: (caption) => set({ caption }),
  showSafety: (safetyOpen) => set({ safetyOpen }),
  setPrintText: (printText) => set({ printText }),
  setNotice: (notice) => set({ notice }),
}));

export function topOverlay(): Overlay | null {
  const { overlays } = useUiStore.getState();
  return overlays.length ? overlays[overlays.length - 1] : null;
}

/** True when the world should stop listening to movement keys. */
export function worldIsBlocked(): boolean {
  const s = useUiStore.getState();
  return s.screen !== 'game' || s.overlays.length > 0 || s.safetyOpen;
}
