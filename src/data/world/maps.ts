import type { LocationId, MapDef } from '@/types/game';
import { MapBuilder } from './builder';

/* ------------------------------------------------------------------ */
/* THE VILLAGE OF VOICES — identity, emotions and belonging            */
/* ------------------------------------------------------------------ */
function village(): MapDef {
  const b = new MapBuilder(44, 30, '.');
  b.outline(0, 0, 44, 30, 'h');
  // River, with a wide still stretch beside the Quiet Corner.
  b.rect(30, 1, 3, 28, '~').rect(29, 20, 5, 6, '~');
  // Paths, square and bridge.
  b.rect(6, 13, 38, 2, '=').rect(18, 0, 2, 30, '=');
  b.rect(13, 10, 12, 8, '#');
  b.rect(30, 13, 3, 2, 'b');
  b.rect(8, 10, 2, 3, '=');
  b.rect(37, 10, 1, 3, '=');
  b.rect(5, 21, 13, 1, '=');
  b.rect(22, 9, 1, 1, '=').rect(24, 18, 1, 5, '=');
  // Your garden plot.
  b.rect(8, 22, 8, 6, 'f');
  b.keepClear(8, 22, 8, 6).keepClear(5, 21).keepClear(18, 2, 2, 2).keepClear(18, 26, 2, 2).keepClear(40, 13, 2, 2);

  b.add({ id: 'cottage', art: 'cottage', x: 4, y: 20, label: 'Go into your cottage', interaction: { type: 'dialogue', script: 'cottage' } });
  b.add({ id: 'garden_sign', art: 'sign', x: 16, y: 23, label: 'Tend your garden', interaction: { type: 'panel', panel: 'garden' } });
  b.add({ id: 'library_door', art: 'library_building', x: 6, y: 9, label: 'Enter the Knowledge Library', interaction: { type: 'travel', to: 'library', spawn: 'default' } });
  b.add({ id: 'sign_library', art: 'sign', x: 11, y: 11, label: 'Read the sign', interaction: { type: 'sign', title: 'The Knowledge Library', text: 'Open to everyone, always. Borrow as much or as little as you like. No question is too small, and nobody will test you on the way out.', flag: 'sign_library' } });
  b.add({ id: 'mira_house', art: 'house_coral', x: 21, y: 8, label: 'Look at the door', interaction: { type: 'sign', title: 'Mira’s house', text: 'A note is pinned to the door: “Out collecting stories. If you have one, keep hold of it — I will find you.”' } });
  b.add({ id: 'theo_house', art: 'house_blue', x: 23, y: 21, label: 'Look at the door', interaction: { type: 'sign', title: 'Theo’s house', text: 'The doormat says WHY? in large friendly letters. Underneath, in smaller letters: “and also HOW?”' } });
  b.add({ id: 'nia_studio', art: 'house_green', x: 36, y: 9, label: 'Look at the door', interaction: { type: 'sign', title: 'Nia’s studio', text: 'The door is covered in handprints of every colour. A sign says: “Mess welcome.”' } });
  b.add({ id: 'noticeboard', art: 'noticeboard', x: 15, y: 10, label: 'Read the noticeboard', interaction: { type: 'sign', title: 'Village noticeboard', text: '• Story circle by the campfire, most evenings. Listening counts as taking part.\n• Lost: four paintbrushes. If found, Nia would be glad of them.\n• The bench by the willow is free to anyone who needs a quiet minute. Or a quiet hour.\n• Reminder: nobody here is keeping score.', flag: 'sign_noticeboard' } });
  b.add({ id: 'sign_river', art: 'sign', x: 28, y: 15, label: 'Read the sign', interaction: { type: 'sign', title: 'The River', text: 'It was here before the village and takes no notice of schedules. Some days it is fast, some days slow. Both are the river.', flag: 'sign_river' } });
  b.add({ id: 'map_table', art: 'diagram_stand', x: 23, y: 11, label: 'Study the village map', interaction: { type: 'activity', activity: 'village_map' } });
  b.add({ id: 'well', art: 'well', x: 20, y: 16, label: 'Look into the well', interaction: { type: 'sign', title: 'The village well', text: 'You lean over. Your reflection leans back, unbothered. Somebody has scratched into the stone: “Rest here.”' } });
  b.add({ id: 'lantern_village', art: 'lantern', x: 13, y: 11, label: 'Rest at the lantern (save)', interaction: { type: 'checkpoint' } });
  b.add({ id: 'bench_rowan', art: 'bench', x: 25, y: 11, label: 'Sit on the bench', interaction: { type: 'sign', title: 'A bench by the river', text: 'You sit for a while. The river goes by. Nothing is expected of you here.' } });
  b.add({ id: 'willow', art: 'willow', x: 27, y: 22 });
  b.add({ id: 'quiet_bench', art: 'bench', x: 25, y: 24, label: 'Sit in the Quiet Corner', interaction: { type: 'panel', panel: 'quiet' } });

  b.add({ id: 'npc_mira', npc: 'mira', x: 21, y: 10, facing: 'down' });
  b.add({ id: 'npc_theo', npc: 'theo', x: 16, y: 15, facing: 'down' });
  b.add({ id: 'npc_rowan', npc: 'rowan', x: 27, y: 12, facing: 'down' });
  b.add({ id: 'npc_nia', npc: 'nia', x: 36, y: 12, facing: 'left' });

  const brush = (n: number, x: number, y: number) =>
    b.add({ id: `brush_${n}`, art: 'brush', x, y, label: 'Pick up the paintbrush', interaction: { type: 'collect', flag: `brush_${n}`, message: 'You found one of Nia’s paintbrushes.' } });
  brush(1, 3, 5);
  brush(2, 40, 25);
  brush(3, 12, 28);
  brush(4, 35, 3);
  b.add({ id: 'hidden_birdbath', art: 'birdbath', x: 41, y: 4, label: 'Look behind the trees', interaction: { type: 'collect', item: 'deco_birdbath', message: 'Tucked behind the trees: a small stone bird bath. It would look nice in a garden.' } });
  b.add({ id: 'wild_buttercup', art: 'flower_yellow', x: 3, y: 26, label: 'Pick the buttercup', interaction: { type: 'collect', item: 'flower_yellow', message: 'A buttercup for your garden.' } });

  b.sprinkle(',', 150, 11).sprinkle(':', 50, 12);
  b.scatter('tree', 34, 101).scatter('pine', 12, 102).scatter('bush', 22, 103).scatter('rock', 5, 104);
  b.scatter('flower_pink', 6, 105).scatter('flower_white', 6, 106).scatter('lavender', 5, 107);

  // Exits must be walkable gaps in the hedge.
  b.rect(18, 0, 2, 1, '=').rect(18, 29, 2, 1, '=').rect(43, 13, 1, 2, '=');
  return b.build({
    id: 'village',
    name: 'The Village of Voices',
    tagline: 'A place for stories, questions and quiet company.',
    spawns: {
      default: { x: 5, y: 21, facing: 'down' },
      from_library: { x: 8, y: 11, facing: 'down' },
      from_garden: { x: 41, y: 13, facing: 'left' },
      from_friends: { x: 18, y: 27, facing: 'up' },
      from_horizon: { x: 18, y: 2, facing: 'down' },
    },
    exits: [
      { x: 18, y: 0, w: 2, h: 1, to: 'horizon', spawn: 'from_village' },
      { x: 18, y: 29, w: 2, h: 1, to: 'friends', spawn: 'from_village' },
      { x: 43, y: 13, w: 1, h: 2, to: 'garden', spawn: 'from_village' },
    ],
    ambience: 'village',
  });
}

/* ------------------------------------------------------------------ */
/* THE KNOWLEDGE LIBRARY — cancer awareness and health literacy        */
/* ------------------------------------------------------------------ */
function library(): MapDef {
  const b = new MapBuilder(24, 16, ' ');
  b.rect(0, 0, 24, 16, 'W').rect(1, 2, 22, 13, 'w').rect(8, 7, 8, 5, 'r');
  b.rect(11, 15, 2, 1, 'w');

  const shelves: [string, number][] = [['A', 2], ['B', 5], ['C', 8], ['D', 14], ['E', 17], ['F', 20]];
  const names: Record<string, string> = {
    A: 'Understanding Cancer', B: 'Understanding Diagnosis', C: 'Understanding Treatment',
    D: 'Supportive Care', E: 'Life During Treatment', F: 'Life After Treatment',
  };
  for (const [m, x] of shelves) {
    b.add({ id: `shelf_${m}`, art: `bookshelf_${m.toLowerCase()}`, x, y: 2, label: `Browse: ${names[m]}`, interaction: { type: 'panel', panel: 'library', param: `module:${m}` } });
  }
  b.add({ id: 'npc_sage', npc: 'sage', x: 11, y: 4, facing: 'down' });
  b.add({ id: 'quiz_table', art: 'table_round', x: 3, y: 10, label: 'Play Knowledge Cards: myth or fact?', interaction: { type: 'activity', activity: 'knowledge_cards' } });
  b.add({ id: 'diagram_stand', art: 'diagram_stand', x: 18, y: 10, label: 'Explore the picture guides', interaction: { type: 'panel', panel: 'library', param: 'diagrams' } });
  b.add({ id: 'glossary_lectern', art: 'lectern', x: 21, y: 6, label: 'Open the big book of words', interaction: { type: 'panel', panel: 'library', param: 'glossary' } });
  b.add({ id: 'armchair_1', art: 'armchair', x: 9, y: 9, label: 'Sit down', interaction: { type: 'sign', title: 'A reading chair', text: 'It is exactly as comfortable as it looks. You may stay as long as you like; the books are not going anywhere.' } });
  b.add({ id: 'armchair_2', art: 'armchair', x: 14, y: 9 });
  b.add({ id: 'pot_1', art: 'plant_pot', x: 1, y: 14 });
  b.add({ id: 'pot_2', art: 'plant_pot', x: 22, y: 14 });
  b.add({ id: 'globe', art: 'globe', x: 1, y: 6 });
  b.add({ id: 'lantern_library', art: 'lantern', x: 22, y: 2, label: 'Rest at the lantern (save)', interaction: { type: 'checkpoint' } });
  b.add({ id: 'mat', art: 'door_mat', x: 11, y: 14 });

  return b.build({
    id: 'library',
    name: 'The Knowledge Library',
    tagline: 'Learn as much or as little as you want.',
    spawns: { default: { x: 11, y: 13, facing: 'up' } },
    exits: [{ x: 11, y: 15, w: 2, h: 1, to: 'village', spawn: 'from_library' }],
    ambience: 'library',
  });
}

/* ------------------------------------------------------------------ */
/* THE GARDEN OF SMALL THINGS — everyday wellbeing and personal agency */
/* ------------------------------------------------------------------ */
function garden(): MapDef {
  const b = new MapBuilder(40, 28, '.');
  b.outline(0, 0, 40, 28, 'h');
  b.rect(0, 13, 36, 2, '=').rect(20, 4, 2, 21, '=');
  b.rect(24, 5, 6, 5, '~');
  b.rect(4, 5, 7, 4, 'f').rect(4, 18, 7, 4, 'f').rect(24, 18, 6, 4, 'f');
  // The hidden glade: a hedge room with one gap, behind the greenhouse.
  b.outline(32, 1, 7, 6, 'h').rect(33, 2, 5, 4, ',').set(36, 6, ':').rect(36, 7, 1, 3, ':');
  b.keepClear(1, 13, 2, 2).keepClear(33, 2, 5, 4).keepClear(36, 7, 1, 6);

  const row = (art: string, xs: number[], y: number, prefix: string) =>
    xs.forEach((x, i) => b.add({ id: `${prefix}_${y}_${i}`, art, x, y, solid: [0, 0] }));
  row('flower_pink', [4, 6, 8, 10], 5, 'bedp');
  row('tulip', [5, 7, 9], 6, 'bedt');
  row('flower_yellow', [4, 6, 8, 10], 7, 'bedy');
  row('lavender', [5, 7, 9], 8, 'bedl');
  row('veg', [4, 5, 6, 7, 8, 9, 10], 19, 'veg');
  row('veg', [4, 5, 6, 7, 8, 9, 10], 21, 'veg');
  row('sunflower', [24, 26, 28], 18, 'sun');
  row('flower_white', [25, 27, 29], 20, 'mem');
  row('flower_blue', [24, 26, 28], 21, 'mem');
  b.add({ id: 'lily_1', art: 'lily', x: 25, y: 6, solid: [0, 0] });
  b.add({ id: 'lily_2', art: 'lily', x: 28, y: 8, solid: [0, 0] });

  b.add({ id: 'greenhouse', art: 'greenhouse', x: 31, y: 11, label: 'Enter the greenhouse (a room for resting)', interaction: { type: 'panel', panel: 'relax' } });
  b.add({ id: 'seed_table', art: 'seed_table', x: 11, y: 11, label: 'Wren’s seed table: What comes next?', interaction: { type: 'activity', activity: 'flower_match' } });
  b.add({ id: 'sort_table', art: 'seed_table', x: 13, y: 17, label: 'Sort the seed packets', interaction: { type: 'activity', activity: 'seed_sort' } });
  b.add({ id: 'memory_sign', art: 'sign', x: 23, y: 17, label: 'The memory beds: find the pairs', interaction: { type: 'activity', activity: 'memory_garden' } });
  b.add({ id: 'steps_bench', art: 'bench', x: 23, y: 11, label: 'Sit on the small-steps bench', interaction: { type: 'activity', activity: 'small_steps' } });
  b.add({ id: 'breath_bench', art: 'bench', x: 16, y: 6, label: 'Sit by the pond and breathe', interaction: { type: 'activity', activity: 'breathing_garden' } });
  b.add({ id: 'lantern_garden', art: 'lantern', x: 18, y: 12, label: 'Rest at the lantern (save)', interaction: { type: 'checkpoint' } });
  b.add({ id: 'sign_garden', art: 'sign', x: 3, y: 12, label: 'Read the sign', interaction: { type: 'sign', title: 'The Garden of Small Things', text: 'Nothing here grows faster for being told to. Take what you need: a seat, a slow walk, a task you can finish in a minute, or nothing at all.' } });
  b.add({ id: 'glade_stone', art: 'stone', x: 35, y: 3, label: 'Touch the old stone', interaction: { type: 'collect', item: 'postcard_glade', flag: 'found_glade', message: 'You found the hidden glade. Somebody left a postcard here for whoever came next. That is you.' } });
  b.add({ id: 'fern_pot', art: 'plant_pot', x: 36, y: 12, solid: [0, 0], label: 'Take the potted fern', interaction: { type: 'collect', item: 'deco_pot', message: 'A label on the pot says: “Free to a good garden.”' } });
  b.add({ id: 'npc_wren', npc: 'wren', x: 14, y: 12, facing: 'down' });

  b.sprinkle(',', 220, 21).sprinkle(':', 40, 22);
  b.scatter('tree', 22, 201).scatter('bush', 20, 202).scatter('flower_blue', 8, 203).scatter('lavender', 8, 204).scatter('pine', 6, 205);
  b.rect(0, 13, 1, 2, '=');
  return b.build({
    id: 'garden',
    name: 'The Garden of Small Things',
    tagline: 'Small tasks, slow walks, and places to sit.',
    spawns: { default: { x: 2, y: 13, facing: 'right' }, from_village: { x: 2, y: 13, facing: 'right' } },
    exits: [{ x: 0, y: 13, w: 1, h: 2, to: 'village', spawn: 'from_garden' }],
    ambience: 'garden',
  });
}

/* ------------------------------------------------------------------ */
/* THE CIRCLE OF FRIENDS — communication and companionship             */
/* ------------------------------------------------------------------ */
function friends(): MapDef {
  const b = new MapBuilder(40, 26, '.');
  b.outline(0, 0, 40, 26, 'h');
  b.rect(19, 0, 2, 13, '=').rect(6, 13, 28, 2, '=').rect(15, 12, 10, 8, '=');
  b.rect(6, 9, 2, 4, '=').rect(31, 9, 2, 4, '=');
  b.keepClear(19, 1, 2, 3).keepClear(15, 12, 10, 8);

  b.add({ id: 'centre', art: 'centre', x: 5, y: 8, label: 'Enter the community centre: The Support Map', interaction: { type: 'activity', activity: 'support_map' } });
  b.add({ id: 'cafe', art: 'cafe', x: 29, y: 8, label: 'Read the café menu', interaction: { type: 'sign', title: 'Juno’s Café', text: 'TODAY: Tea. More tea. Toast. Time.\n\nNo rush on any of it. If you would rather sit without ordering, that is on the menu too.' } });
  b.add({ id: 'campfire', art: 'campfire_0', x: 19, y: 16, label: 'Warm your hands', interaction: { type: 'sign', title: 'The campfire', text: 'People come here to tell stories, or to hear them, or just to watch the sparks. All three count.' } });
  b.add({ id: 'log_1', art: 'log_seat', x: 16, y: 18 });
  b.add({ id: 'log_2', art: 'log_seat', x: 22, y: 18 });
  b.add({ id: 'picnic', art: 'picnic_table', x: 9, y: 20, label: 'The Appointment Bag: pack for a visit', interaction: { type: 'activity', activity: 'appointment_bag' } });
  b.add({ id: 'question_box', art: 'question_box', x: 27, y: 19, label: 'The Question Box: prepare questions', interaction: { type: 'activity', activity: 'question_builder' } });
  b.add({ id: 'kindness_post', art: 'mailbox', x: 12, y: 11, label: 'The Kindness Post: write a note', interaction: { type: 'activity', activity: 'kindness_post' } });
  b.add({ id: 'lantern_friends', art: 'lantern', x: 22, y: 11, label: 'Rest at the lantern (save)', interaction: { type: 'checkpoint' } });
  b.add({ id: 'sign_friends', art: 'sign', x: 17, y: 3, label: 'Read the sign', interaction: { type: 'sign', title: 'The Circle of Friends', text: 'Company comes in many shapes. Some people arrive with a crowd, some arrive alone. There is a seat by the fire either way.' } });
  b.add({ id: 'npc_juno', npc: 'juno', x: 28, y: 10, facing: 'down' });
  b.add({ id: 'npc_sol', npc: 'sol', x: 22, y: 16, facing: 'left' });

  b.sprinkle(',', 160, 31).sprinkle(':', 30, 32);
  b.scatter('tree', 26, 301).scatter('bush', 16, 302).scatter('flower_pink', 6, 303).scatter('flower_yellow', 6, 304).scatter('pine', 8, 305);
  b.rect(19, 0, 2, 1, '=');
  return b.build({
    id: 'friends',
    name: 'The Circle of Friends',
    tagline: 'Practise saying things. Or just sit by the fire.',
    spawns: { default: { x: 19, y: 2, facing: 'down' }, from_village: { x: 19, y: 2, facing: 'down' } },
    exits: [{ x: 19, y: 0, w: 2, h: 1, to: 'village', spawn: 'from_friends' }],
    ambience: 'fire',
  });
}

/* ------------------------------------------------------------------ */
/* THE HORIZON — personal meaning, creativity and possibility          */
/* ------------------------------------------------------------------ */
function horizon(): MapDef {
  const b = new MapBuilder(44, 26, '.');
  b.outline(0, 0, 44, 26, 'h');
  b.rect(0, 0, 44, 7, 'o').rect(0, 7, 44, 4, 's');
  b.rect(0, 7, 1, 4, '^').rect(43, 7, 1, 4, '^');
  b.rect(9, 3, 5, 6, 'd');
  b.rect(21, 11, 2, 15, '=').rect(10, 14, 27, 2, '=');
  b.keepClear(21, 22, 2, 3).keepClear(1, 7, 42, 4);

  b.add({ id: 'telescope', art: 'telescope', x: 11, y: 3, label: 'Look through the telescope', interaction: { type: 'activity', activity: 'enjoy_list' } });
  b.add({ id: 'lighthouse', art: 'lighthouse', x: 34, y: 12, label: 'Enter the lighthouse writing room', interaction: { type: 'panel', panel: 'writing-room' } });
  b.add({ id: 'easel', art: 'easel', x: 27, y: 12, label: 'Paint at the easel', interaction: { type: 'activity', activity: 'pixel_painter' } });
  b.add({ id: 'shells', art: 'shell_pile', x: 17, y: 8, solid: [1, 1], label: 'Search the tideline', interaction: { type: 'activity', activity: 'lost_objects' } });
  b.add({ id: 'boat', art: 'boat', x: 3, y: 9, label: 'Look at the old boat', interaction: { type: 'sign', title: 'An old rowing boat', text: 'The name on the side has nearly worn away. You can just make out: “…in my own time.”' } });
  b.add({ id: 'postcard_shore', art: 'postcard', x: 7, y: 9, label: 'Pick up the postcard', interaction: { type: 'collect', item: 'postcard_shore', message: 'A postcard, tucked under the old boat.' } });
  b.add({ id: 'sea_bench', art: 'bench', x: 24, y: 10, label: 'Sit and watch the sea', interaction: { type: 'sign', title: 'A bench facing the sea', text: 'You sit. The sea keeps doing what it does. The light from the lighthouse goes round. Nothing is asked of you.' } });
  b.add({ id: 'lantern_horizon', art: 'lantern', x: 23, y: 12, label: 'Rest at the lantern (save)', interaction: { type: 'checkpoint' } });
  b.add({ id: 'sign_horizon', art: 'sign', x: 19, y: 21, label: 'Read the sign', interaction: { type: 'sign', title: 'The Horizon', text: 'This is a place for whatever matters to you — today, another day, or whenever. Nobody here will ask where you are headed or how far.' } });
  b.add({ id: 'npc_marlow', npc: 'marlow', x: 31, y: 13, facing: 'down' });

  b.sprinkle(',', 110, 41).sprinkle(':', 60, 42);
  b.scatter('pine', 22, 401).scatter('bush', 16, 402).scatter('rock', 8, 403).scatter('lavender', 8, 404).scatter('tree', 8, 405);
  b.rect(21, 25, 2, 1, '=');
  return b.build({
    id: 'horizon',
    name: 'The Horizon',
    tagline: 'Sea, stars, and room to make something.',
    spawns: { default: { x: 21, y: 23, facing: 'up' }, from_village: { x: 21, y: 23, facing: 'up' } },
    exits: [{ x: 21, y: 25, w: 2, h: 1, to: 'village', spawn: 'from_horizon' }],
    ambience: 'ocean',
    dusk: true,
  });
}

export const MAPS: Record<LocationId, MapDef> = {
  village: village(),
  library: library(),
  garden: garden(),
  friends: friends(),
  horizon: horizon(),
};

export const LOCATION_NAMES: Record<LocationId, string> = {
  village: MAPS.village.name,
  library: MAPS.library.name,
  garden: MAPS.garden.name,
  friends: MAPS.friends.name,
  horizon: MAPS.horizon.name,
};
