import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { QUESTS } from '@/data/quests';
import { advanceDialogue, evalCondition, startDialogue } from '@/game/systems/DialogueSystem';
import { checkFlagQuests, completeQuest, onActivityFinished, questProgress, questState, skipQuest, startQuest } from '@/game/systems/QuestSystem';
import { buildFullExport, journalToText, questionsToText } from '@/services/export/exportService';
import { mentionsImmediateDanger } from '@/services/privacy/safeguarding';
import { DEFAULT_APPEARANCE, toSave, useGameStore } from '@/state/gameStore';
import { emptyNotebook } from '@/state/notebookStore';
import { SettingsSchema, defaultSettings } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import { SaveGameSchema } from '@/types/game';
import type { JournalEntry } from '@/types/journal';

const game = () => useGameStore.getState();
const totalItems = () => Object.values(game().inventory).reduce((a, b) => a + b, 0);

beforeEach(() => {
  game().reset();
  game().startNewGame('Tester', DEFAULT_APPEARANCE);
  useUiStore.setState({ overlays: [], toasts: [], safetyOpen: false });
});

describe('quest system', () => {
  it('starts every quest as available — nothing is locked', () => {
    for (const q of QUESTS) expect(questState(q.id)).toBe('available');
  });

  it('gives the reward when a quest is completed', () => {
    startQuest('village_001');
    expect(questState('village_001')).toBe('active');
    onActivityFinished('unfinished_story');
    expect(questState('village_001')).toBe('completed');
    expect(game().inventory.flower_pink).toBe(1);
  });

  it('gives the same reward when a quest is skipped — no penalty for skipping', () => {
    skipQuest('village_004');
    expect(questState('village_004')).toBe('skipped');
    expect(game().inventory.painting_morning).toBe(1);
  });

  it('never gives a reward twice, and a skipped quest can still be finished later', () => {
    skipQuest('village_004');
    onActivityFinished('emotion_palette');
    expect(questState('village_004')).toBe('completed');
    expect(game().inventory.painting_morning).toBe(1);
    completeQuest('village_004');
    expect(game().inventory.painting_morning).toBe(1);
  });

  it('completes checklist quests when every part is done, even if never formally accepted', () => {
    game().setFlag('brush_1', true);
    game().setFlag('brush_2', true);
    checkFlagQuests();
    expect(questProgress('village_005')).toMatchObject({ done: 2, total: 4 });
    expect(questState('village_005')).toBe('available');
    game().setFlag('brush_3', true);
    game().setFlag('brush_4', true);
    checkFlagQuests();
    expect(questState('village_005')).toBe('completed');
  });

  it('never removes anything from the player', () => {
    const before = totalItems();
    for (const q of QUESTS) skipQuest(q.id);
    for (const q of QUESTS) completeQuest(q.id);
    expect(totalItems()).toBe(before + QUESTS.length);
  });

  it('every quest can be skipped', () => {
    for (const q of QUESTS) {
      skipQuest(q.id);
      expect(questState(q.id), q.id).toBe('skipped');
    }
  });
});

describe('dialogue system', () => {
  it('evaluates conditions', () => {
    expect(evalCondition(undefined)).toBe(true);
    expect(evalCondition({ flag: 'met_mira' })).toBe(false);
    expect(evalCondition({ flag: 'met_mira', not: true })).toBe(true);
    expect(evalCondition({ quest: 'village_001', is: ['available'] })).toBe(true);
    game().addItem('shell');
    expect(evalCondition({ has: 'shell' })).toBe(true);
  });

  it('sitting with Rowan completes the quest with no task at all', () => {
    startDialogue('rowan');
    const top = () => useUiStore.getState().overlays.at(-1);
    expect(top()).toMatchObject({ type: 'dialogue', scriptId: 'rowan', nodeId: 'intro' });
    advanceDialogue(2); // "(Sit down without saying anything.)"
    expect(top()).toMatchObject({ nodeId: 'sit' });
    expect(questState('village_003')).toBe('completed');
    advanceDialogue();
    advanceDialogue();
    expect(useUiStore.getState().overlays).toHaveLength(0);
  });

  it('declining an offer is always possible and changes nothing', () => {
    game().setFlag('met_mira', true);
    startDialogue('mira');
    advanceDialogue(1); // "Maybe another time"
    expect(questState('village_001')).toBe('available');
    advanceDialogue();
    expect(useUiStore.getState().overlays).toHaveLength(0);
  });

  it('characters rotate their small talk instead of repeating one line', () => {
    game().setQuest('village_003', 'completed');
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) {
      startDialogue('rowan');
      const top = useUiStore.getState().overlays.at(-1);
      if (top?.type === 'dialogue') seen.add(top.nodeId);
      useUiStore.getState().closeAll();
    }
    expect(seen.size).toBe(4);
  });
});

describe('safeguarding phrase check', () => {
  it('opens for explicit statements', () => {
    expect(mentionsImmediateDanger('Some days I want to die.')).toBe(true);
    expect(mentionsImmediateDanger('I DON’T WANT TO BE ALIVE anymore')).toBe(true);
    expect(mentionsImmediateDanger('thinking about   suicide')).toBe(true);
  });

  it('stays quiet for ordinary hard feelings — it is not sentiment analysis', () => {
    expect(mentionsImmediateDanger('I am exhausted and scared about the scan.')).toBe(false);
    expect(mentionsImmediateDanger('Today was awful. I cried twice.')).toBe(false);
    expect(mentionsImmediateDanger('')).toBe(false);
  });
});

describe('export', () => {
  const entry: JournalEntry = {
    id: 'j1', kind: 'journal', title: 'Tuesday', text: 'A slow day.', emotions: ['Tired', 'Calm'], prompt: null,
    createdAt: Date.UTC(2026, 0, 6), updatedAt: Date.UTC(2026, 0, 6),
  };

  it('writes the journal as plain text', () => {
    const text = journalToText([entry]);
    expect(text).toContain('Tuesday');
    expect(text).toContain('A slow day.');
    expect(text).toContain('Tired, Calm');
  });

  it('writes a printable question sheet', () => {
    const nb = emptyNotebook();
    nb.questions.push({ id: 'q1', category: 'Expected side effects', text: 'What can help with side effects?', asked: false, answer: '' });
    nb.checklist.c_letter = true;
    const text = questionsToText(nb, { c_letter: 'I have my appointment letter or card' });
    expect(text).toContain('EXPECTED SIDE EFFECTS');
    expect(text).toContain('[ ] What can help with side effects?');
    expect(text).toContain('[x] I have my appointment letter or card');
    expect(text).toContain('treating team');
  });

  it('includes everything the game stores and says it is not encrypted', () => {
    const data = buildFullExport({ save: toSave(game()), journal: [entry], notebook: emptyNotebook(), settings: defaultSettings(), now: new Date('2026-01-07') });
    expect(data.journal).toHaveLength(1);
    expect(data.note).toMatch(/not encrypted/);
    expect(() => SaveGameSchema.parse(data.save)).not.toThrow();
  });
});

describe('safe defaults', () => {
  it('sound is off and captions are on by default', () => {
    const s = defaultSettings();
    expect(s.muted).toBe(true);
    expect(s.captions).toBe(true);
    expect(() => SettingsSchema.parse(s)).not.toThrow();
  });

  it('a save contains no field for real identity or health information', () => {
    const keys = JSON.stringify(Object.keys(toSave(game())).concat(Object.keys(game().profile))).toLowerCase();
    for (const word of ['email', 'phone', 'address', 'diagnos', 'hospital', 'birth', 'score', 'streak', 'location_gps']) {
      expect(keys).not.toContain(word);
    }
  });
});

describe('privacy: the code makes no network calls', () => {
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) { if (name !== 'tests') walk(full); }
      else if (/\.(ts|tsx)$/.test(name)) files.push(full);
    }
  };
  walk(join(process.cwd(), 'src'));

  it('uses no beacons, sockets, XHR or event streams', () => {
    for (const f of files) {
      const code = readFileSync(f, 'utf8');
      expect(/sendBeacon|new WebSocket|XMLHttpRequest|new EventSource/.test(code), f).toBe(false);
    }
  });

  it('fetches exactly one thing: the local support-resources file', () => {
    const fetches = files.flatMap((f) => (readFileSync(f, 'utf8').match(/fetch\(([^)]*)\)/g) ?? []).map((m) => `${f}: ${m}`));
    expect(fetches).toHaveLength(1);
    expect(fetches[0]).toContain("'./config/support-resources.json'");
  });

  it('contains no web addresses outside the lesson source list', () => {
    for (const f of files) {
      if (f.replace(/\\/g, '/').endsWith('educational-content/lessons.ts')) continue;
      expect(/https?:\/\//.test(readFileSync(f, 'utf8')), f).toBe(false);
    }
  });
});
