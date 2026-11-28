import type { NpcDef } from '@/types/game';

/** The people of the world. They listen, wonder and share — they do not coach or cheerlead. */
export const NPCS: NpcDef[] = [
  {
    id: 'mira', name: 'Mira', script: 'mira',
    about: 'Collects stories and never minds if one is unfinished.',
    appearance: { skin: 3, hairStyle: 'long', hairColor: 0, top: 0, bottom: 7, accessory: 'scarf' },
  },
  {
    id: 'theo', name: 'Theo', script: 'theo',
    about: 'Asks a great many questions and is comfortable not knowing the answers.',
    appearance: { skin: 1, hairStyle: 'curly', hairColor: 2, top: 1, bottom: 3, accessory: 'glasses' },
  },
  {
    id: 'rowan', name: 'Rowan', script: 'rowan',
    about: 'Listens without judgement, and is in no hurry at all.',
    appearance: { skin: 4, hairStyle: 'beanie', hairColor: 7, top: 2, bottom: 7, accessory: 'none' },
  },
  {
    id: 'nia', name: 'Nia', script: 'nia',
    about: 'Paints, makes, and leaves colourful fingerprints on everything.',
    appearance: { skin: 5, hairStyle: 'headscarf', hairColor: 3, top: 5, bottom: 9, accessory: 'flower' },
  },
  {
    id: 'sage', name: 'Sage', script: 'sage',
    about: 'The librarian. Believes no question is too small.',
    appearance: { skin: 2, hairStyle: 'bun', hairColor: 5, top: 4, bottom: 7, accessory: 'glasses' },
  },
  {
    id: 'wren', name: 'Wren', script: 'wren',
    about: 'The gardener. Knows that nothing grows faster for being told to.',
    appearance: { skin: 3, hairStyle: 'sunhat', hairColor: 2, top: 2, bottom: 8, accessory: 'none' },
  },
  {
    id: 'juno', name: 'Juno', script: 'juno',
    about: 'Runs the café. Always has one more cup.',
    appearance: { skin: 0, hairStyle: 'short', hairColor: 6, top: 9, bottom: 7, accessory: 'none' },
  },
  {
    id: 'sol', name: 'Sol', script: 'sol',
    about: 'Keeps the campfire. Came here on their own and stayed.',
    appearance: { skin: 4, hairStyle: 'none', hairColor: 0, top: 8, bottom: 3, accessory: 'scarf' },
  },
  {
    id: 'marlow', name: 'Marlow', script: 'marlow',
    about: 'The lighthouse keeper. Fond of unfinished tunes.',
    appearance: { skin: 1, hairStyle: 'cap', hairColor: 7, top: 7, bottom: 6, accessory: 'none' },
  },
];

export const NPC_BY_ID: Record<string, NpcDef> = Object.fromEntries(NPCS.map((n) => [n.id, n]));
