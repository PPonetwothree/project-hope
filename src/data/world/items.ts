import type { ItemDef } from '@/types/game';

/**
 * Everything the player can receive. Rewards are keepsakes for the garden and the collection —
 * never a measure of health, mood or performance.
 */
export const ITEMS: ItemDef[] = [
  { id: 'flower_pink', name: 'Pink cosmos', kind: 'flower', art: 'flower_pink', placeable: true, description: 'Mira says these grow wherever a story is told.' },
  { id: 'flower_yellow', name: 'Buttercup', kind: 'flower', art: 'flower_yellow', placeable: true, description: 'Small, bright, and in no hurry.' },
  { id: 'flower_blue', name: 'Forget-me-not', kind: 'flower', art: 'flower_blue', placeable: true, description: 'A handful came with your cottage.' },
  { id: 'flower_white', name: 'Daisy', kind: 'flower', art: 'flower_white', placeable: true, description: 'Left at the Kindness Post with a note of thanks.' },
  { id: 'tulip', name: 'Tulip', kind: 'flower', art: 'tulip', placeable: true, description: 'From Wren’s seed table.' },
  { id: 'sunflower', name: 'Sunflower', kind: 'flower', art: 'sunflower', placeable: true, description: 'It turns to follow the light, at its own pace.' },
  { id: 'lavender', name: 'Lavender', kind: 'flower', art: 'lavender', placeable: true, description: 'The bees like it. So do most people.' },

  { id: 'deco_bench', name: 'Garden bench', kind: 'decoration', art: 'bench', placeable: true, description: 'A place to sit with no task waiting.' },
  { id: 'deco_birdbath', name: 'Bird bath', kind: 'decoration', art: 'birdbath', placeable: true, description: 'Found behind the hedge. Somebody small is already using it.' },
  { id: 'deco_lantern', name: 'Garden lantern', kind: 'decoration', art: 'lantern', placeable: true, description: 'For when the evenings draw in.' },
  { id: 'deco_birdhouse', name: 'Bird house', kind: 'decoration', art: 'birdhouse', placeable: true, description: 'Built at the community centre by many hands.' },
  { id: 'deco_windchime', name: 'Wind chime', kind: 'decoration', art: 'windchime', placeable: true, description: 'It only sounds when the breeze feels like it.' },
  { id: 'deco_stepping', name: 'Stepping stones', kind: 'decoration', art: 'stepping', placeable: true, description: 'One step, then the next, then a rest.' },
  { id: 'deco_pot', name: 'Potted fern', kind: 'decoration', art: 'plant_pot', placeable: true, description: 'It was waiting by the greenhouse door.' },

  { id: 'postcard_village', name: 'Postcard: The Village', kind: 'postcard', art: 'postcard', placeable: false, description: '“There are more questions here than answers, and that is fine.” — Theo' },
  { id: 'postcard_library', name: 'Postcard: The Library', kind: 'postcard', art: 'postcard', placeable: false, description: '“Knowing a word for something can make it a little less large.” — Sage' },
  { id: 'postcard_glade', name: 'Postcard: The Hidden Glade', kind: 'postcard', art: 'postcard', placeable: false, description: 'A quiet place almost nobody knows about. Now you do.' },
  { id: 'postcard_shore', name: 'Postcard: The Shore', kind: 'postcard', art: 'postcard', placeable: false, description: 'It was tucked under the old boat.' },

  { id: 'painting_morning', name: 'Painting: Morning Colours', kind: 'painting', art: 'painting', placeable: false, description: 'Nia painted it from the colours you chose.' },
  { id: 'music_box', name: 'Music box', kind: 'music', art: 'music_box', placeable: false, description: 'Marlow’s. It plays a tune nobody has named yet.' },
  { id: 'pin_flower', name: 'Flower pin', kind: 'accessory', art: 'pin', placeable: false, description: 'Nia made it from a brush handle and a scrap of ribbon.' },
  { id: 'book_small', name: 'Pocket notebook', kind: 'book', art: 'book', placeable: false, description: 'For writing down a question the moment you think of it.' },
  { id: 'teacup', name: 'Juno’s spare cup', kind: 'keepsake', art: 'teacup', placeable: false, description: 'There is always one more cup at the café.' },
  { id: 'star_jar', name: 'Jar of small lights', kind: 'keepsake', art: 'star_jar', placeable: false, description: 'One for each thing worth keeping.' },
  { id: 'shell', name: 'Spiral shell', kind: 'keepsake', art: 'shell', placeable: false, description: 'If you hold it to your ear you hear exactly what you expect.' },
];

export const ITEM_BY_ID: Record<string, ItemDef> = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/** What a new player starts with, so the garden can be used straight away. */
export const STARTING_ITEMS: Record<string, number> = { flower_blue: 2, lavender: 1 };

export const GARDEN_SIZE = { cols: 8, rows: 6 };
