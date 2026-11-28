import { describe, expect, it } from 'vitest';
import { DIALOGUES, DIALOGUE_BY_ID } from '@/data/dialogues';
import { VILLAGE_MAP_PUZZLES } from '@/data/minigames/content';
import { NPCS, NPC_BY_ID } from '@/data/npcs';
import { QUESTS } from '@/data/quests';
import { ITEMS, ITEM_BY_ID, STARTING_ITEMS } from '@/data/world/items';
import { MAPS } from '@/data/world/maps';
import { ACTIVITIES } from '@/features/minigames/registry';
import { ART } from '@/game/art/objects';
import { buildSolidGrid, interactionPoint } from '@/game/systems/collision';
import {
  DialogueScriptSchema, ItemSchema, LOCATION_IDS, MapSchema, NpcSchema, TILE, type Effect, type MapDef,
} from '@/types/game';
import { QUEST_CATEGORIES, QuestSchema } from '@/types/quest';

const allEffects = (): Effect[] =>
  DIALOGUES.flatMap((d) => Object.values(d.nodes).flatMap((n) => [...(n.effects ?? []), ...(n.choices ?? []).flatMap((c) => c.effects ?? [])]));

/** Every tile the player can walk to from the map's default spawn. */
function reachable(map: MapDef): boolean[][] {
  const solid = buildSolidGrid(map);
  const seen = solid.map((row) => row.map(() => false));
  const start = map.spawns.default;
  const queue: [number, number][] = [[start.x, start.y]];
  seen[start.y][start.x] = true;
  while (queue.length) {
    const [x, y] = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (ny < 0 || nx < 0 || ny >= map.height || nx >= map.width) continue;
      if (seen[ny][nx] || solid[ny][nx]) continue;
      seen[ny][nx] = true;
      queue.push([nx, ny]);
    }
  }
  return seen;
}

describe('quests', () => {
  it('all match the schema and have unique ids', () => {
    for (const q of QUESTS) expect(() => QuestSchema.parse(q), q.id).not.toThrow();
    expect(new Set(QUESTS.map((q) => q.id)).size).toBe(QUESTS.length);
  });

  it('cover the Village with at least five quests and every category at least once', () => {
    expect(QUESTS.filter((q) => q.location === 'village').length).toBeGreaterThanOrEqual(5);
    for (const c of QUEST_CATEGORIES) expect(QUESTS.some((q) => q.category === c), c).toBe(true);
  });

  it('are all optional and reward a real item', () => {
    for (const q of QUESTS) {
      expect(q.optional).toBe(true);
      expect(ITEM_BY_ID[q.reward], `${q.id} reward ${q.reward}`).toBeDefined();
    }
  });

  it('can each actually be completed', () => {
    const effects = allEffects();
    const mapFlags = new Set<string>(['read_lesson']);
    for (const map of Object.values(MAPS)) {
      for (const o of map.objects) {
        const i = o.interaction;
        if ((i?.type === 'sign' || i?.type === 'collect') && i.flag) mapFlags.add(i.flag);
      }
    }
    for (const q of QUESTS) {
      if (q.giver) expect(NPC_BY_ID[q.giver], `${q.id} giver`).toBeDefined();
      if (q.objective.type === 'activity') {
        expect(ACTIVITIES[q.objective.activity], `${q.id} → ${q.objective.activity}`).toBeDefined();
      } else if (q.objective.type === 'flags') {
        for (const k of q.objective.keys) expect(mapFlags.has(k), `${q.id} needs flag ${k}`).toBe(true);
      } else {
        expect(effects.some((e) => e.do === 'completeQuest' && e.quest === q.id), `${q.id} has a completing line`).toBe(true);
      }
    }
  });
});

describe('items and art', () => {
  it('items match the schema and point at pictures that exist', () => {
    for (const i of ITEMS) {
      expect(() => ItemSchema.parse(i), i.id).not.toThrow();
      expect(ART[i.art], `${i.id} art ${i.art}`).toBeDefined();
    }
    for (const id of Object.keys(STARTING_ITEMS)) expect(ITEM_BY_ID[id]).toBeDefined();
  });
});

describe('characters and dialogue', () => {
  it('NPCs match the schema and have a script', () => {
    for (const n of NPCS) {
      expect(() => NpcSchema.parse(n), n.id).not.toThrow();
      expect(DIALOGUE_BY_ID[n.script], `${n.id} script`).toBeDefined();
    }
    expect(NPCS.filter((n) => MAPS.village.objects.some((o) => o.npc === n.id)).length).toBeGreaterThanOrEqual(3);
  });

  it('scripts match the schema and never point at a missing line', () => {
    for (const d of DIALOGUES) {
      expect(() => DialogueScriptSchema.parse(d), d.id).not.toThrow();
      const has = (id: string) => expect(d.nodes[id], `${d.id} → ${id}`).toBeDefined();
      for (const e of d.entries) (Array.isArray(e.node) ? e.node : [e.node]).forEach(has);
      expect(d.entries.some((e) => !e.when), `${d.id} has a fallback entry`).toBe(true);
      for (const n of Object.values(d.nodes)) {
        if (n.next) has(n.next);
        for (const c of n.choices ?? []) {
          if (c.next) (Array.isArray(c.next) ? c.next : [c.next]).forEach(has);
        }
      }
    }
  });

  it('effects only reference quests, activities and items that exist', () => {
    const questIds = new Set(QUESTS.map((q) => q.id));
    for (const e of allEffects()) {
      if (e.do === 'startQuest' || e.do === 'completeQuest') expect(questIds.has(e.quest), e.quest).toBe(true);
      if (e.do === 'activity') expect(ACTIVITIES[e.activity], e.activity).toBeDefined();
      if (e.do === 'give') expect(ITEM_BY_ID[e.item], e.item).toBeDefined();
    }
  });
});

describe('maps', () => {
  it('exist for all five locations and match the schema', () => {
    for (const id of LOCATION_IDS) {
      const map = MAPS[id];
      expect(() => MapSchema.parse(map), id).not.toThrow();
      expect(map.ground).toHaveLength(map.height);
      for (const row of map.ground) expect(row).toHaveLength(map.width);
      expect(map.spawns.default).toBeDefined();
    }
  });

  it('only use pictures, people, places and activities that exist', () => {
    for (const map of Object.values(MAPS)) {
      const ids = map.objects.map((o) => o.id);
      expect(new Set(ids).size, `${map.id} object ids unique`).toBe(ids.length);
      for (const o of map.objects) {
        if (o.npc) expect(NPC_BY_ID[o.npc], `${map.id}/${o.id}`).toBeDefined();
        else expect(ART[o.art ?? ''], `${map.id}/${o.id} art ${o.art}`).toBeDefined();
        const i = o.interaction;
        if (i?.type === 'activity') expect(ACTIVITIES[i.activity], `${map.id}/${o.id}`).toBeDefined();
        if (i?.type === 'dialogue') expect(DIALOGUE_BY_ID[i.script], `${map.id}/${o.id}`).toBeDefined();
        if (i?.type === 'collect' && i.item) expect(ITEM_BY_ID[i.item], `${map.id}/${o.id}`).toBeDefined();
        if (i?.type === 'travel') expect(MAPS[i.to].spawns[i.spawn], `${map.id}/${o.id}`).toBeDefined();
      }
      for (const e of map.exits) expect(MAPS[e.to].spawns[e.spawn], `${map.id} exit → ${e.to}/${e.spawn}`).toBeDefined();
    }
  });

  it('have no dead ends: every spawn, exit and interactive thing can be walked to', () => {
    for (const map of Object.values(MAPS)) {
      const seen = reachable(map);
      for (const [name, s] of Object.entries(map.spawns)) expect(seen[s.y][s.x], `${map.id} spawn ${name}`).toBe(true);
      for (const e of map.exits) {
        let ok = false;
        for (let y = e.y; y < e.y + e.h; y++) for (let x = e.x; x < e.x + e.w; x++) ok = ok || seen[y][x];
        expect(ok, `${map.id} exit to ${e.to}`).toBe(true);
      }
      for (const o of map.objects) {
        if (!o.npc && !o.interaction) continue;
        const p = interactionPoint(o);
        let ok = false;
        for (let y = 0; y < map.height && !ok; y++) {
          for (let x = 0; x < map.width && !ok; x++) {
            if (!seen[y][x]) continue;
            // Closest the player's feet can get to the point while standing in this tile.
            const fx = Math.max(x * TILE + 5, Math.min(p.x, x * TILE + 11));
            const fy = Math.max(y * TILE + 6, Math.min(p.y + 3, y * TILE + 15));
            ok = Math.hypot(fx - p.x, fy - 3 - p.y) < 22;
          }
        }
        expect(ok, `${map.id}/${o.id} can be reached`).toBe(true);
      }
    }
  });

  it('every location can be reached from the village and returned from', () => {
    const edges = (m: MapDef) => [
      ...m.exits.map((e) => e.to),
      ...m.objects.flatMap((o) => (o.interaction?.type === 'travel' ? [o.interaction.to] : [])),
    ];
    for (const id of LOCATION_IDS) {
      if (id === 'village') continue;
      expect(edges(MAPS.village), `village → ${id}`).toContain(id);
      expect(edges(MAPS[id]), `${id} → village`).toContain('village');
    }
  });
});

describe('mini-game content', () => {
  it('registers at least the ten mini-games in the brief, each with instructions', () => {
    const required = ['flower_match', 'memory_garden', 'lost_objects', 'appointment_bag', 'question_builder',
      'knowledge_cards', 'emotion_palette', 'story_weaver', 'breathing_garden', 'village_map'];
    for (const id of required) {
      expect(ACTIVITIES[id], id).toBeDefined();
      expect(ACTIVITIES[id].intro.length).toBeGreaterThan(20);
    }
  });

  it('describes no activity as therapy, training or rehabilitation', () => {
    for (const a of Object.values(ACTIVITIES)) {
      expect(/\b(therap|rehabilit|brain training|clinically|improves? (your )?(memory|cognition))/i.test(`${a.title} ${a.skill} ${a.intro}`), a.id).toBe(false);
    }
  });

  it('village map puzzles are all solvable', () => {
    for (const [level, rows] of Object.entries(VILLAGE_MAP_PUZZLES)) {
      const width = rows[0].length;
      for (const r of rows) expect(r).toHaveLength(width);
      const find = (ch: string) => { const y = rows.findIndex((r) => r.includes(ch)); return [rows[y].indexOf(ch), y]; };
      const [sx, sy] = find('S');
      const [gx, gy] = find('G');
      const seen = new Set([`${sx},${sy}`]);
      const queue = [[sx, sy]];
      while (queue.length) {
        const [x, y] = queue.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c = rows[y + dy]?.[x + dx];
          const key = `${x + dx},${y + dy}`;
          if (c === undefined || c === '#' || seen.has(key)) continue;
          seen.add(key);
          queue.push([x + dx, y + dy]);
        }
      }
      expect(seen.has(`${gx},${gy}`), `${level} puzzle`).toBe(true);
    }
  });
});
