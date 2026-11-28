import { z } from 'zod';

export const LOCATION_IDS = ['village', 'library', 'garden', 'friends', 'horizon'] as const;
export const LocationIdSchema = z.enum(LOCATION_IDS);
export type LocationId = z.infer<typeof LocationIdSchema>;

export const DirectionSchema = z.enum(['down', 'up', 'left', 'right']);
export type Direction = z.infer<typeof DirectionSchema>;

export const HAIR_STYLES = ['short', 'long', 'curly', 'bun', 'none', 'beanie', 'headscarf', 'cap', 'sunhat'] as const;
export const ACCESSORIES = ['none', 'glasses', 'scarf', 'flower', 'star'] as const;

export const AppearanceSchema = z.object({
  skin: z.number().int().min(0).max(5),
  hairStyle: z.enum(HAIR_STYLES),
  hairColor: z.number().int().min(0).max(9),
  top: z.number().int().min(0).max(9),
  bottom: z.number().int().min(0).max(9),
  accessory: z.enum(ACCESSORIES),
});
export type Appearance = z.infer<typeof AppearanceSchema>;

export const QuestStateSchema = z.enum(['available', 'active', 'completed', 'skipped']);
export type QuestState = z.infer<typeof QuestStateSchema>;

export const FlagValueSchema = z.union([z.boolean(), z.number(), z.string()]);
export type FlagValue = z.infer<typeof FlagValueSchema>;

export const GardenPlacementSchema = z.object({
  itemId: z.string(),
  x: z.number().int().min(0),
  y: z.number().int().min(0),
});
export type GardenPlacement = z.infer<typeof GardenPlacementSchema>;

/** Everything the game remembers about a playthrough. No health data, no real identity, no scores. */
export const SaveGameSchema = z.object({
  schemaVersion: z.literal(1),
  started: z.boolean(),
  profile: z.object({
    nickname: z.string().max(24),
    appearance: AppearanceSchema,
  }),
  location: LocationIdSchema,
  x: z.number(),
  y: z.number(),
  facing: DirectionSchema,
  discovered: z.array(LocationIdSchema),
  quests: z.record(QuestStateSchema),
  inventory: z.record(z.number().int().min(0)),
  collected: z.array(z.string()),
  flags: z.record(FlagValueSchema),
  garden: z.array(GardenPlacementSchema),
  activitiesDone: z.record(z.number().int().min(0)),
  lastSavedAt: z.number().nullable(),
});
export type SaveGame = z.infer<typeof SaveGameSchema>;

export const ItemKindSchema = z.enum([
  'flower', 'decoration', 'postcard', 'painting', 'music', 'accessory', 'book', 'keepsake',
]);
export type ItemKind = z.infer<typeof ItemKindSchema>;

export const ItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: ItemKindSchema,
  description: z.string(),
  art: z.string(),
  placeable: z.boolean(),
});
export type ItemDef = z.infer<typeof ItemSchema>;

/* ---------- Dialogue ---------- */

export const ConditionSchema = z.object({
  quest: z.string().optional(),
  is: z.array(QuestStateSchema).optional(),
  flag: z.string().optional(),
  eq: FlagValueSchema.optional(),
  has: z.string().optional(),
  not: z.boolean().optional(),
});
export type Condition = z.infer<typeof ConditionSchema>;

export const PANEL_IDS = [
  'library', 'notebook', 'quiet', 'garden', 'relax', 'settings', 'privacy', 'support', 'profile',
  'quests', 'writing-room', 'about',
] as const;
export const PanelIdSchema = z.enum(PANEL_IDS);
export type PanelId = z.infer<typeof PanelIdSchema>;

export const EffectSchema = z.discriminatedUnion('do', [
  z.object({ do: z.literal('startQuest'), quest: z.string() }),
  z.object({ do: z.literal('completeQuest'), quest: z.string() }),
  z.object({ do: z.literal('activity'), activity: z.string() }),
  z.object({ do: z.literal('panel'), panel: PanelIdSchema, param: z.string().optional() }),
  z.object({ do: z.literal('flag'), key: z.string(), value: FlagValueSchema }),
  z.object({ do: z.literal('give'), item: z.string() }),
  z.object({ do: z.literal('save') }),
]);
export type Effect = z.infer<typeof EffectSchema>;

export const DialogueChoiceSchema = z.object({
  label: z.string(),
  /** One node, or several the character rotates through each time the choice is picked. */
  next: z.union([z.string(), z.array(z.string()).min(1)]).optional(),
  effects: z.array(EffectSchema).optional(),
  when: ConditionSchema.optional(),
});
export type DialogueChoice = z.infer<typeof DialogueChoiceSchema>;

export const DialogueNodeSchema = z.object({
  speaker: z.string().optional(),
  text: z.string(),
  /** Shorter wording used when Simple language mode is on. */
  simple: z.string().optional(),
  next: z.string().optional(),
  choices: z.array(DialogueChoiceSchema).optional(),
  effects: z.array(EffectSchema).optional(),
});
export type DialogueNode = z.infer<typeof DialogueNodeSchema>;

export const DialogueEntrySchema = z.object({
  when: ConditionSchema.optional(),
  /** One node, or several that the character rotates through so they do not repeat themselves. */
  node: z.union([z.string(), z.array(z.string()).min(1)]),
});

export const DialogueScriptSchema = z.object({
  id: z.string(),
  /** Default speaker name. Leave out for narration. */
  speaker: z.string().optional(),
  entries: z.array(DialogueEntrySchema).min(1),
  nodes: z.record(DialogueNodeSchema),
});
export type DialogueScript = z.infer<typeof DialogueScriptSchema>;

export const NpcSchema = z.object({
  id: z.string(),
  name: z.string(),
  about: z.string(),
  appearance: AppearanceSchema,
  script: z.string(),
});
export type NpcDef = z.infer<typeof NpcSchema>;

/* ---------- World ---------- */

export const InteractionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('dialogue'), script: z.string() }),
  z.object({ type: z.literal('sign'), title: z.string(), text: z.string(), flag: z.string().optional() }),
  z.object({ type: z.literal('travel'), to: LocationIdSchema, spawn: z.string() }),
  z.object({ type: z.literal('activity'), activity: z.string() }),
  z.object({ type: z.literal('panel'), panel: PanelIdSchema, param: z.string().optional() }),
  z.object({ type: z.literal('collect'), item: z.string().optional(), flag: z.string().optional(), message: z.string() }),
  z.object({ type: z.literal('checkpoint') }),
]);
export type Interaction = z.infer<typeof InteractionSchema>;

export const MapObjectSchema = z.object({
  id: z.string(),
  art: z.string().optional(),
  npc: z.string().optional(),
  /** Tile coordinates of the bottom-left tile the object stands on. */
  x: z.number().int(),
  y: z.number().int(),
  /** What the on-screen prompt says, e.g. "Read the sign". */
  label: z.string().optional(),
  interaction: InteractionSchema.optional(),
  /** Overrides the art's default footprint. [0,0] means you can walk through it. */
  solid: z.tuple([z.number().int(), z.number().int()]).optional(),
  facing: DirectionSchema.optional(),
});
export type MapObject = z.infer<typeof MapObjectSchema>;

export const MapSchema = z.object({
  id: LocationIdSchema,
  name: z.string(),
  tagline: z.string(),
  width: z.number().int(),
  height: z.number().int(),
  ground: z.array(z.string()),
  objects: z.array(MapObjectSchema),
  spawns: z.record(z.object({ x: z.number().int(), y: z.number().int(), facing: DirectionSchema })),
  exits: z.array(z.object({
    x: z.number().int(), y: z.number().int(), w: z.number().int(), h: z.number().int(),
    to: LocationIdSchema, spawn: z.string(),
  })),
  ambience: z.enum(['village', 'library', 'garden', 'fire', 'ocean']),
  dusk: z.boolean().optional(),
});
export type MapDef = z.infer<typeof MapSchema>;

export const TILE = 16;
