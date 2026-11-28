import { z } from 'zod';

export const ReviewStatusSchema = z.enum(['draft', 'awaiting_clinical_review', 'approved']);
export type ReviewStatus = z.infer<typeof ReviewStatusSchema>;

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  draft: 'Draft',
  awaiting_clinical_review: 'Awaiting clinical review',
  approved: 'Approved for publication',
};

export const MODULE_IDS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
export const ModuleIdSchema = z.enum(MODULE_IDS);
export type ModuleId = z.infer<typeof ModuleIdSchema>;

export const AudienceSchema = z.enum(['children', 'adolescents', 'adults']);
export type Audience = z.infer<typeof AudienceSchema>;

export const SourceSchema = z.object({
  organisation: z.string(),
  title: z.string(),
  /** Shown as text only. The game never opens external links. */
  url: z.string().nullable(),
  /** True only once a clinical reviewer has opened the source and confirmed the lesson reflects it. */
  verifiedByReviewer: z.boolean(),
});
export type Source = z.infer<typeof SourceSchema>;

/** Review metadata shared by every piece of clinical content. */
export const ReviewMetaSchema = z.object({
  reviewStatus: ReviewStatusSchema,
  reviewerRole: z.string().nullable(),
  approvalDate: z.string().nullable(),
  evidenceDate: z.string().nullable(),
  nextReviewDate: z.string().nullable(),
  version: z.number().int().min(1),
});
export type ReviewMeta = z.infer<typeof ReviewMetaSchema>;

export const KnowledgeCheckSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2).max(4),
  answer: z.number().int().min(0),
  explanation: z.string(),
});
export type KnowledgeCheck = z.infer<typeof KnowledgeCheckSchema>;

export const LessonSchema = ReviewMetaSchema.extend({
  id: z.string().regex(/^education_\d{3}$/),
  module: ModuleIdSchema,
  topic: z.string(),
  title: z.string(),
  learningObjective: z.string(),
  audience: z.array(AudienceSchema).min(1),
  difficulty: z.enum(['beginner', 'intermediate']),
  shortExplanation: z.string().min(1),
  detailedExplanation: z.string().min(1),
  advancedExplanation: z.string().min(1),
  check: KnowledgeCheckSchema,
  sources: z.array(SourceSchema).min(1),
});
export type Lesson = z.infer<typeof LessonSchema>;

export const GlossaryTermSchema = ReviewMetaSchema.extend({
  id: z.string(),
  term: z.string(),
  definition: z.string(),
  simple: z.string(),
});
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;

export const MythFactSchema = ReviewMetaSchema.extend({
  id: z.string(),
  statement: z.string(),
  isFact: z.boolean(),
  explanation: z.string(),
});
export type MythFact = z.infer<typeof MythFactSchema>;

export const DiagramSchema = ReviewMetaSchema.extend({
  id: z.string(),
  title: z.string(),
  intro: z.string(),
  parts: z.array(z.object({
    id: z.string(),
    label: z.string(),
    detail: z.string(),
    /** Position and colour of the part in a 100×60 drawing. */
    x: z.number(), y: z.number(), w: z.number(), h: z.number(),
    shape: z.enum(['round', 'box', 'blob']),
    color: z.string(),
  })).min(2),
});
export type Diagram = z.infer<typeof DiagramSchema>;

export type ContentChannel = 'preview' | 'production';

export const MODULE_TITLES: Record<ModuleId, { title: string; blurb: string }> = {
  A: { title: 'Understanding Cancer', blurb: 'What cancer is, and the words people use.' },
  B: { title: 'Understanding Diagnosis', blurb: 'Biopsies, scans, grade and stage.' },
  C: { title: 'Understanding Treatment', blurb: 'The main kinds of treatment and the team behind them.' },
  D: { title: 'Understanding Supportive Care', blurb: 'Care for the whole person, not only the cancer.' },
  E: { title: 'Life During Treatment', blurb: 'Appointments, schedules and asking questions.' },
  F: { title: 'Life After Treatment', blurb: 'Follow-up, adjusting, and ongoing support.' },
};
