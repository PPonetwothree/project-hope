import type { SaveGame } from '@/types/game';
import { JOURNAL_KIND_LABELS, type JournalEntry, type Notebook } from '@/types/journal';

export interface FullExport {
  app: 'PROJECT HOPE';
  exportFormat: 1;
  exportedAt: string;
  note: string;
  save: SaveGame | null;
  journal: JournalEntry[];
  notebook: Notebook | null;
  settings: unknown;
}

export function buildFullExport(parts: {
  save: SaveGame | null; journal: JournalEntry[]; notebook: Notebook | null; settings: unknown; now?: Date;
}): FullExport {
  return {
    app: 'PROJECT HOPE',
    exportFormat: 1,
    exportedAt: (parts.now ?? new Date()).toISOString(),
    note: 'This file was created on your device at your request. It contains everything the game has stored. It is not encrypted — keep it somewhere you trust.',
    save: parts.save,
    journal: parts.journal,
    notebook: parts.notebook,
    settings: parts.settings,
  };
}

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

export function journalToText(entries: JournalEntry[]): string {
  const lines: string[] = ['MY JOURNAL — PROJECT HOPE', 'Private. Exported from this device at my request.', ''];
  if (entries.length === 0) lines.push('(No entries.)');
  for (const e of [...entries].sort((a, b) => a.createdAt - b.createdAt)) {
    lines.push('----------------------------------------');
    lines.push(`${fmtDate(e.createdAt)} · ${JOURNAL_KIND_LABELS[e.kind]}${e.title ? ' · ' + e.title : ''}`);
    if (e.prompt) lines.push(`Prompt: ${e.prompt}`);
    if (e.emotions.length) lines.push(`Feelings: ${e.emotions.join(', ')}`);
    lines.push('');
    lines.push(e.kind === 'painting' ? '(A painting — included in the full data export.)' : e.text);
    lines.push('');
  }
  return lines.join('\n');
}

export function questionsToText(nb: Notebook, checklistLabels: Record<string, string>): string {
  const lines: string[] = [
    'MY QUESTIONS FOR MY CARE TEAM',
    'Prepared with PROJECT HOPE. These are my own questions — the answers come from my care team.',
    '',
  ];
  const byCat = new Map<string, Notebook['questions']>();
  for (const q of nb.questions) byCat.set(q.category, [...(byCat.get(q.category) ?? []), q]);
  if (nb.questions.length === 0) lines.push('(No questions added yet.)', '');
  for (const [cat, qs] of byCat) {
    lines.push(cat.toUpperCase());
    for (const q of qs) {
      lines.push(`[ ] ${q.text}`);
      lines.push(q.answer ? `    Notes: ${q.answer}` : '    Notes: ______________________________________');
    }
    lines.push('');
  }
  const ticked = Object.entries(nb.checklist).filter(([, v]) => v).map(([k]) => checklistLabels[k]).filter(Boolean);
  const custom = nb.customChecklist.map((c) => `${c.done ? '[x]' : '[ ]'} ${c.text}`);
  if (ticked.length || custom.length) {
    lines.push('THINGS TO BRING OR DO');
    ticked.forEach((t) => lines.push(`[x] ${t}`));
    custom.forEach((c) => lines.push(c));
    lines.push('');
  }
  lines.push('Medical decisions are made together with my treating team.');
  return lines.join('\n');
}

/** Saves a file from memory to the player's device. No network involved. */
export function downloadText(filename: string, text: string, mime = 'text/plain'): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
