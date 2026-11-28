import { create } from 'zustand';
import type {
  Appearance, Direction, FlagValue, GardenPlacement, LocationId, QuestState, SaveGame,
} from '@/types/game';

export const DEFAULT_APPEARANCE: Appearance = {
  skin: 2, hairStyle: 'short', hairColor: 1, top: 3, bottom: 7, accessory: 'none',
};

export function newSave(): SaveGame {
  return {
    schemaVersion: 1,
    started: false,
    profile: { nickname: '', appearance: { ...DEFAULT_APPEARANCE } },
    location: 'village',
    x: 0,
    y: 0,
    facing: 'down',
    discovered: [],
    quests: {},
    inventory: {},
    collected: [],
    flags: {},
    garden: [],
    activitiesDone: {},
    lastSavedAt: null,
  };
}

interface GameActions {
  hydrate: (save: SaveGame) => void;
  startNewGame: (nickname: string, appearance: Appearance) => void;
  setProfile: (nickname: string, appearance: Appearance) => void;
  setPosition: (location: LocationId, x: number, y: number, facing: Direction) => void;
  discover: (location: LocationId) => void;
  setQuest: (id: string, state: QuestState) => void;
  addItem: (id: string, n?: number) => void;
  collect: (id: string) => void;
  setFlag: (key: string, value: FlagValue) => void;
  setGarden: (garden: GardenPlacement[]) => void;
  markActivity: (id: string) => void;
  markSaved: (at: number) => void;
  reset: () => void;
}

export type GameState = SaveGame & GameActions;

/**
 * The single source of truth for game progress. React and Phaser both read it and both call these
 * actions; neither keeps a copy. See docs/ARCHITECTURE.md.
 */
export const useGameStore = create<GameState>()((set) => ({
  ...newSave(),
  hydrate: (save) => set({ ...save }),
  startNewGame: (nickname, appearance) =>
    set({ ...newSave(), started: true, profile: { nickname: nickname.trim().slice(0, 24), appearance } }),
  setProfile: (nickname, appearance) => set({ profile: { nickname: nickname.trim().slice(0, 24), appearance } }),
  setPosition: (location, x, y, facing) => set({ location, x: Math.round(x), y: Math.round(y), facing }),
  discover: (location) =>
    set((s) => (s.discovered.includes(location) ? s : { discovered: [...s.discovered, location] })),
  setQuest: (id, state) => set((s) => ({ quests: { ...s.quests, [id]: state } })),
  addItem: (id, n = 1) => set((s) => ({ inventory: { ...s.inventory, [id]: (s.inventory[id] ?? 0) + n } })),
  collect: (id) => set((s) => (s.collected.includes(id) ? s : { collected: [...s.collected, id] })),
  setFlag: (key, value) => set((s) => (s.flags[key] === value ? s : { flags: { ...s.flags, [key]: value } })),
  setGarden: (garden) => set({ garden }),
  markActivity: (id) => set((s) => ({ activitiesDone: { ...s.activitiesDone, [id]: (s.activitiesDone[id] ?? 0) + 1 } })),
  markSaved: (at) => set({ lastSavedAt: at }),
  reset: () => set({ ...newSave() }),
}));

/** The plain, serialisable part of the store. */
export function toSave(s: GameState): SaveGame {
  return {
    schemaVersion: 1,
    started: s.started,
    profile: s.profile,
    location: s.location,
    x: s.x,
    y: s.y,
    facing: s.facing,
    discovered: s.discovered,
    quests: s.quests,
    inventory: s.inventory,
    collected: s.collected,
    flags: s.flags,
    garden: s.garden,
    activitiesDone: s.activitiesDone,
    lastSavedAt: s.lastSavedAt,
  };
}
