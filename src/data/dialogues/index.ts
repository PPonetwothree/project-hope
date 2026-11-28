import type { DialogueScript } from '@/types/game';
import { VILLAGE_DIALOGUES } from './village';
import { WORLD_DIALOGUES } from './world';

export const DIALOGUES: DialogueScript[] = [...VILLAGE_DIALOGUES, ...WORLD_DIALOGUES];

export const DIALOGUE_BY_ID: Record<string, DialogueScript> = Object.fromEntries(DIALOGUES.map((d) => [d.id, d]));
