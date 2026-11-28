import { create } from 'zustand';
import type { Notebook } from '@/types/journal';
import { loadNotebook, saveNotebook } from '@/services/persistence/saveService';

export function emptyNotebook(): Notebook {
  return { schemaVersion: 1, checklist: {}, customChecklist: [], questions: [], notes: [], support: {} };
}

interface NotebookState {
  notebook: Notebook;
  loaded: boolean;
  load: () => Promise<void>;
  update: (fn: (nb: Notebook) => Notebook) => void;
  addQuestion: (category: string, text: string) => void;
  clearMemory: () => void;
}

export function nbId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** My Care Notebook. Patient-controlled, local only. It is not a medical record. */
export const useNotebookStore = create<NotebookState>()((set, get) => ({
  notebook: emptyNotebook(),
  loaded: false,
  load: async () => {
    const nb = await loadNotebook();
    set({ notebook: nb ?? emptyNotebook(), loaded: true });
  },
  update: (fn) => {
    const next = fn(get().notebook);
    set({ notebook: next });
    void saveNotebook(next).catch(() => undefined);
  },
  addQuestion: (category, text) => {
    const clean = text.trim().slice(0, 400);
    if (!clean) return;
    get().update((nb) =>
      nb.questions.some((q) => q.text === clean)
        ? nb
        : { ...nb, questions: [...nb.questions, { id: nbId('q'), category, text: clean, asked: false, answer: '' }] },
    );
  },
  clearMemory: () => set({ notebook: emptyNotebook(), loaded: true }),
}));
