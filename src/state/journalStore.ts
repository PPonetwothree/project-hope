import { create } from 'zustand';
import type { JournalEntry, JournalKind } from '@/types/journal';
import { deleteJournal, listJournal, putJournal } from '@/services/persistence/saveService';
import { mentionsImmediateDanger } from '@/services/privacy/safeguarding';
import { useSettingsStore } from './settingsStore';
import { useUiStore } from './uiStore';

export interface EntryDraft {
  id?: string;
  kind: JournalKind;
  title?: string;
  text?: string;
  emotions?: string[];
  prompt?: string | null;
  pixels?: number[];
}

interface JournalState {
  entries: JournalEntry[];
  loaded: boolean;
  load: () => Promise<void>;
  /** Creates or updates an entry. Returns the saved entry. */
  save: (draft: EntryDraft) => Promise<JournalEntry>;
  remove: (id: string) => Promise<void>;
  clearMemory: () => void;
}

function newId(): string {
  return `j_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useJournalStore = create<JournalState>()((set, get) => ({
  entries: [],
  loaded: false,
  load: async () => {
    const entries = await listJournal();
    set({ entries, loaded: true });
  },
  save: async (draft) => {
    const now = Date.now();
    const existing = draft.id ? get().entries.find((e) => e.id === draft.id) : undefined;
    const entry: JournalEntry = {
      id: existing?.id ?? newId(),
      kind: draft.kind,
      title: (draft.title ?? existing?.title ?? '').slice(0, 120),
      text: (draft.text ?? existing?.text ?? '').slice(0, 20000),
      emotions: draft.emotions ?? existing?.emotions ?? [],
      prompt: draft.prompt ?? existing?.prompt ?? null,
      pixels: draft.pixels ?? existing?.pixels,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    set((s) => ({
      entries: [entry, ...s.entries.filter((e) => e.id !== entry.id)].sort((a, b) => b.createdAt - a.createdAt),
    }));
    // On a shared device the player can choose to keep the journal in memory only.
    if (!useSettingsStore.getState().sessionOnlyJournal) {
      try {
        await putJournal(entry);
      } catch {
        useUiStore.getState().toast('This entry could not be saved to the device. It will stay until you close the game.');
      }
    }
    // See services/privacy/safeguarding.ts — opens the support message, stores nothing.
    if (mentionsImmediateDanger(`${entry.title} ${entry.text}`)) useUiStore.getState().showSafety(true);
    return entry;
  },
  remove: async (id) => {
    set((s) => ({ entries: s.entries.filter((e) => e.id !== id) }));
    try {
      await deleteJournal(id);
    } catch {
      /* already gone, or storage unavailable */
    }
  },
  clearMemory: () => set({ entries: [], loaded: true }),
}));
