import { z } from 'zod';

export const JOURNAL_KINDS = ['journal', 'feelings', 'story', 'letter', 'list', 'note', 'painting'] as const;
export const JournalKindSchema = z.enum(JOURNAL_KINDS);
export type JournalKind = z.infer<typeof JournalKindSchema>;

export const JOURNAL_KIND_LABELS: Record<JournalKind, string> = {
  journal: 'Journal',
  feelings: 'Feelings',
  story: 'Story',
  letter: 'Letter',
  list: 'List',
  note: 'Note',
  painting: 'Painting',
};

/** A private entry. Stored only on this device. Never analysed, scored or transmitted. */
export const JournalEntrySchema = z.object({
  id: z.string(),
  kind: JournalKindSchema,
  title: z.string().max(120),
  text: z.string().max(20000),
  emotions: z.array(z.string()),
  prompt: z.string().nullable(),
  /** For paintings: 16×16 palette indexes, -1 for empty. */
  pixels: z.array(z.number().int()).optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;

export const NotebookSchema = z.object({
  schemaVersion: z.literal(1),
  checklist: z.record(z.boolean()),
  customChecklist: z.array(z.object({ id: z.string(), text: z.string().max(200), done: z.boolean() })),
  questions: z.array(z.object({
    id: z.string(),
    category: z.string(),
    text: z.string().max(400),
    asked: z.boolean(),
    /** Space for the player to note what the care team said. */
    answer: z.string().max(4000),
  })),
  notes: z.array(z.object({ id: z.string(), text: z.string().max(8000), createdAt: z.number() })),
  support: z.record(z.boolean()),
});
export type Notebook = z.infer<typeof NotebookSchema>;

export const SupportResourcesSchema = z.object({
  region: z.string().nullable(),
  emergencyGuidance: z.string().nullable(),
  resources: z.array(z.object({
    name: z.string(),
    description: z.string(),
    contact: z.string(),
    hours: z.string().optional(),
    verifiedBy: z.string(),
    verifiedOn: z.string(),
  })),
});
export type SupportResources = z.infer<typeof SupportResourcesSchema>;
