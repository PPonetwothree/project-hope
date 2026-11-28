import { SEED_SORT, SUPPORT_MAP, WRITING } from '@/data/minigames/content';
import { PixelPainter } from '@/features/creative/PixelPainter';
import { makeWritingActivity } from '@/features/creative/WritingActivity';
import { AppointmentBag } from './AppointmentBag';
import { BreathingGarden } from './BreathingGarden';
import { EmotionPalette, UnfinishedStory } from './EmotionPalette';
import { FlowerMatch } from './FlowerMatch';
import { KnowledgeCards } from './KnowledgeCards';
import { LostObjects } from './LostObjects';
import { MemoryGarden } from './MemoryGarden';
import { QuestionBuilder } from './QuestionBuilder';
import { makeSorter } from './Sorter';
import { StoryWeaver } from './StoryWeaver';
import { VillageMap } from './VillageMap';
import type { ActivityDef } from './shared';

const list: ActivityDef[] = [
  // The ten mini-games named in the brief.
  { id: 'flower_match', title: 'Flower Match', skill: 'Noticing patterns', minutes: 3, levels: true, Component: FlowerMatch,
    intro: 'Wren plants flowers in repeating rows. Look at each row and choose the flower that comes next. If a row is puzzling, the game will walk through it with you.',
    introSimple: 'Look at the row of flowers. Pick the one that comes next.' },
  { id: 'memory_garden', title: 'Memory Garden', skill: 'Remembering', minutes: 4, levels: true, Component: MemoryGarden,
    intro: 'Seedlings are hiding under upturned pots, two of each kind. Lift two pots at a time to find the pairs. You can peek at all of them whenever you like — it is a garden, not a test.',
    introSimple: 'Lift two pots. Try to find two that match. You can peek any time.' },
  { id: 'lost_objects', title: 'The Lost Objects', skill: 'Looking closely', minutes: 3, levels: true, Component: LostObjects,
    intro: 'The tide has left all sorts on the shore. Find the things on the list among everything else. Ask for a hint as often as you like.',
    introSimple: 'Find the things on the list. You can ask for a hint.' },
  { id: 'appointment_bag', title: 'The Appointment Bag', skill: 'Planning ahead', minutes: 5, levels: true, Component: AppointmentBag,
    intro: 'Pack a bag for a hospital visit, then put the parts of the day in an order that makes sense to you. There are no wrong choices — it is a chance to think it through somewhere calm.',
    introSimple: 'Choose what to put in a bag for a hospital visit. No choice is wrong.' },
  { id: 'question_builder', title: 'The Question Builder', skill: 'Speaking up for yourself', minutes: 5, levels: false, Component: QuestionBuilder,
    intro: 'The Question Box holds questions people have taken to their appointments. Keep any you like, or add your own. They are saved in My Care Notebook, and only there.',
    introSimple: 'Pick questions you might want to ask your care team. They are saved in your notebook.' },
  { id: 'knowledge_cards', title: 'The Knowledge Cards', skill: 'Understanding health information', minutes: 4, levels: true, Component: KnowledgeCards,
    intro: 'Each card makes a statement about cancer. Say whether you think it is a myth or a fact — or that you are not sure — and then read about it. Nobody is keeping score.',
    introSimple: 'Read each card. Is it a myth or a fact? “Not sure” is fine too.' },
  { id: 'emotion_palette', title: 'The Emotion Palette', skill: 'Naming feelings', minutes: 3, levels: true, Component: EmotionPalette,
    intro: 'Choose feelings from a palette of colours — your own, or a character’s if you would rather keep yours to yourself. More than one can be true at once. Nothing is saved unless you ask.',
    introSimple: 'Pick feelings from the colours. They can be yours, or a character’s.' },
  { id: 'story_weaver', title: 'The Story Weaver', skill: 'Imagination', minutes: 4, levels: true, Component: StoryWeaver,
    intro: 'Marlow has the beginnings of several stories. Choose a thread at each step and see what you weave together.',
    introSimple: 'Pick one thing at each step to make a short story.' },
  { id: 'breathing_garden', title: 'The Gentle Breathing Garden', skill: 'A quiet moment', minutes: 2, levels: false, Component: BreathingGarden,
    intro: 'A flower by the pond opens and closes slowly. Watch it, breathe along with it, or do neither. You can stop at any moment.',
    introSimple: 'Watch a flower open and close. Stop any time.' },
  { id: 'village_map', title: 'The Village Map', skill: 'Finding a route', minutes: 3, levels: true, Component: VillageMap,
    intro: 'A little map with water in awkward places. Find a way from the cottage to the well, one step at a time.',
    introSimple: 'Find a path to the well. Go around the water.' },

  // Further activities built on the same framework.
  { id: 'unfinished_story', title: 'The Unfinished Story', skill: 'Imagining how others feel', minutes: 5, levels: false, Component: UnfinishedStory,
    intro: 'Mira reads you her story about Ash the lantern-maker. At three moments she will ask how Ash might feel. Whatever you choose becomes part of the story.',
    introSimple: 'Listen to a story. Choose how Ash feels. Every choice is right.' },
  { id: 'support_map', title: 'The Support Map', skill: 'Knowing where help comes from', minutes: 4, levels: true,
    Component: makeSorter(SUPPORT_MAP, 'The map is pinned back on the wall, with room left for kinds of help nobody has named yet.'),
    intro: 'Help comes in different kinds: emotional, practical, medical, from family and friends, and from people who have been through something similar. Sort some examples. Many belong in more than one place.',
    introSimple: 'There are different kinds of help. Put each example where you think it fits.' },
  { id: 'seed_sort', title: 'Sorting Seeds', skill: 'Sorting by kind', minutes: 3, levels: true,
    Component: makeSorter(SEED_SORT, 'The packets are in their boxes. Wren is quietly delighted.'),
    intro: 'Wren’s seed packets are in a muddle. Sort each one: flower, vegetable, or tree and shrub.',
    introSimple: 'Sort the seed packets: flower, vegetable, or tree.' },
  { id: 'kindness_post', title: 'The Kindness Post', skill: 'Encouraging someone', minutes: 3, levels: false, Component: makeWritingActivity(WRITING.kindness_post),
    intro: 'People leave notes in the blue postbox for someone they will never meet. Write a line for Pip, or choose one that is already written.' },
  { id: 'letter_to_self', title: 'A Letter Across Time', skill: 'Writing', minutes: 5, levels: false, Component: makeWritingActivity(WRITING.letter_to_self),
    intro: 'A desk, a lamp, and paper. Write a few lines to yourself, borrow some from the drawer, or leave the page blank.' },
  { id: 'enjoy_list', title: 'Naming the Stars', skill: 'Noticing what you enjoy', minutes: 3, levels: false, Component: makeWritingActivity(WRITING.enjoy_list),
    intro: 'Through the telescope the sky is crowded with stars nobody has named. Each can hold one thing you enjoy.' },
  { id: 'favourite_title', title: 'The Lighthouse Log', skill: 'Remembering favourites', minutes: 2, levels: false, Component: makeWritingActivity(WRITING.favourite_title),
    intro: 'Marlow keeps a log of visitors’ favourite songs and stories. Add a title if you like.' },
  { id: 'hobby_note', title: 'Something I Like Doing', skill: 'Writing', minutes: 3, levels: false, Component: makeWritingActivity(WRITING.hobby_note),
    intro: 'A page for a hobby: one you have, one you had, or one you might try.' },
  { id: 'small_steps', title: 'The Small-Steps Bench', skill: 'Choosing one small thing', minutes: 2, levels: false, Component: makeWritingActivity(WRITING.small_steps),
    intro: 'This bench is for choosing one small thing — or for choosing nothing and enjoying the bench. These are ideas only, not advice about your health.' },
  { id: 'pixel_painter', title: 'The Easel', skill: 'Making a picture', minutes: 5, levels: false, Component: PixelPainter,
    intro: 'An easel facing the sea, with a small square canvas and twelve colours. Nobody will look at it unless you show them.' },
];

export const ACTIVITIES: Record<string, ActivityDef> = Object.fromEntries(list.map((a) => [a.id, a]));
export const ACTIVITY_LIST = list;
