import { z } from 'zod';
import { LocationIdSchema } from './game';

export const QUEST_CATEGORIES = [
  'exploration', 'education', 'emotional_expression', 'cognitive_skills', 'communication', 'relaxation', 'creativity',
] as const;
export const QuestCategorySchema = z.enum(QUEST_CATEGORIES);
export type QuestCategory = z.infer<typeof QuestCategorySchema>;

export const CATEGORY_LABELS: Record<QuestCategory, string> = {
  exploration: 'Exploration',
  education: 'Learning',
  emotional_expression: 'Feelings',
  cognitive_skills: 'Everyday skills',
  communication: 'Communication',
  relaxation: 'Rest',
  creativity: 'Creativity',
};

/** How the game knows a quest is finished. Every quest can also simply be skipped. */
export const ObjectiveSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('activity'), activity: z.string() }),
  z.object({ type: z.literal('flags'), keys: z.array(z.string()).min(1), noun: z.string() }),
  z.object({ type: z.literal('talk') }),
]);
export type Objective = z.infer<typeof ObjectiveSchema>;

export const QuestSchema = z.object({
  id: z.string().regex(/^[a-z]+_\d{3}$/),
  title: z.string(),
  location: LocationIdSchema,
  giver: z.string().nullable(),
  category: QuestCategorySchema,
  story: z.string(),
  objectiveText: z.string(),
  objective: ObjectiveSchema,
  learningObjective: z.string().nullable(),
  estimatedMinutes: z.number().int().min(1).max(10),
  /** Describes how much effort the quest asks for — never a judgement of the player. */
  difficulty: z.enum(['gentle', 'standard']),
  optional: z.literal(true),
  reflection: z.string().nullable(),
  reward: z.string(),
});
export type QuestDef = z.infer<typeof QuestSchema>;

export const DIFFICULTIES = ['gentle', 'standard', 'fuller'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  gentle: 'Gentle',
  standard: 'Standard',
  fuller: 'A little more',
};
