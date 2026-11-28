import type { DialogueScript } from '@/types/game';

/**
 * Village of Voices dialogue (Agent 4).
 * Rules: acknowledge before fixing; never instruct anyone how to feel; no "stay positive";
 * every offer can be declined and declining is met warmly.
 */
export const VILLAGE_DIALOGUES: DialogueScript[] = [
  {
    id: 'cottage',
    entries: [{ node: 'home' }],
    nodes: {
      home: {
        text: 'Your cottage. It is small, and it is yours. The kettle is exactly where you left it.',
        simple: 'This is your home.',
        choices: [
          { label: 'Rest here (save the game)', effects: [{ do: 'save' }] },
          { label: 'Look at my things', effects: [{ do: 'panel', panel: 'profile' }] },
          { label: 'Open my journal', effects: [{ do: 'panel', panel: 'quiet' }] },
          { label: 'Open My Care Notebook', effects: [{ do: 'panel', panel: 'notebook' }] },
          { label: 'Go back outside' },
        ],
      },
    },
  },
  {
    id: 'mira',
    speaker: 'Mira',
    entries: [
      { when: { flag: 'met_mira', not: true }, node: 'intro' },
      { when: { quest: 'village_001', is: ['available'] }, node: 'offer' },
      { when: { quest: 'village_001', is: ['active'] }, node: 'remind' },
      { node: ['talk1', 'talk2', 'talk3', 'talk4'] },
    ],
    nodes: {
      intro: {
        text: 'Oh — hello. I’m Mira. I collect stories. Not finished ones, mostly. I find the unfinished ones more honest.',
        simple: 'Hello. I’m Mira. I collect stories.',
        effects: [{ do: 'flag', key: 'met_mira', value: true }],
        next: 'offer',
      },
      offer: {
        text: 'I have one I cannot finish. It’s about a lantern-maker called Ash. I know what happens to Ash — I just don’t know how Ash feels about it. Would you help me decide? There are no wrong answers. That’s rather the point.',
        simple: 'I have a story about Ash. Will you help me choose how Ash feels? There are no wrong answers.',
        choices: [
          { label: 'I’d like to help', effects: [{ do: 'startQuest', quest: 'village_001' }, { do: 'activity', activity: 'unfinished_story' }] },
          { label: 'Maybe another time', next: 'later' },
        ],
      },
      later: { text: 'Of course. The story will keep. Stories are patient.' },
      remind: {
        text: 'Ash is still waiting in the middle of the story. Shall we go back?',
        choices: [
          { label: 'Yes, let’s', effects: [{ do: 'activity', activity: 'unfinished_story' }] },
          { label: 'Not just now', next: 'later' },
        ],
      },
      talk1: { text: 'Somebody told me once that a story only counts if it has a lesson in it. I think some stories are just for company.' },
      talk2: {
        text: 'I’ve been wondering — do you think a person can feel two opposite things at once? This morning I was glad and sad over the same breakfast.',
        choices: [
          { label: 'I think so', next: 'talk2a' },
          { label: 'I’m not sure', next: 'talk2b' },
        ],
      },
      talk2a: { text: 'It’s a relief to hear someone else say it.' },
      talk2b: { text: 'Neither am I. I like that we can not-know together.' },
      talk3: { text: 'If you ever have a story of your own — a true one or an invented one — the bench under the willow is a good place to write. Nobody reads over your shoulder there.' },
      talk4: { text: 'Ash’s story changed after you helped. It’s still not finished. I think I prefer it that way.' },
    },
  },
  {
    id: 'theo',
    speaker: 'Theo',
    entries: [
      { when: { flag: 'met_theo', not: true }, node: 'intro' },
      { when: { quest: 'village_002', is: ['available'] }, node: 'offer' },
      { when: { quest: 'village_002', is: ['active'] }, node: 'active' },
      { node: ['done', 'talk1', 'talk2', 'talk3'] },
    ],
    nodes: {
      intro: {
        text: 'Hello! I’m Theo. Can I ask you something? …Sorry. That was already a question. I ask a lot of them.',
        simple: 'Hello! I’m Theo. I ask a lot of questions.',
        effects: [{ do: 'flag', key: 'met_theo', value: true }],
        next: 'offer',
      },
      offer: {
        text: 'Here’s one I’m stuck on. This village is full of signs and I’ve never read any of them all the way through. Would you read three for me — the noticeboard, the one by the river, and the one outside the library?',
        simple: 'Will you read three signs for me? The noticeboard, the river sign, and the library sign.',
        choices: [
          { label: 'I’ll have a look', next: 'accepted', effects: [{ do: 'startQuest', quest: 'village_002' }] },
          { label: 'Not today', next: 'later' },
        ],
      },
      accepted: { text: 'Thank you! No hurry. I’ve gone years without knowing; another while won’t hurt.' },
      later: { text: 'Fair enough. Not every question needs answering today. Most of mine don’t get answered at all.' },
      active: { text: 'Any luck with the signs? The noticeboard, the river, the library. Take your time.' },
      done: { text: '“Some days it is fast, some days slow. Both are the river.” I’ve been turning that one over all day.' },
      talk1: {
        text: 'Do you ever have a question you’re a bit nervous to ask out loud? I write mine down first. A question on paper is easier to carry.',
        choices: [
          { label: 'Where could I write mine?', next: 'talk1a' },
          { label: 'Good idea', next: 'talk1b' },
        ],
      },
      talk1a: {
        text: 'There’s a notebook for exactly that — you can open it from your cottage or the menu. And down by the campfire there’s a Question Box full of ones other people have asked.',
        choices: [
          { label: 'Open My Care Notebook', effects: [{ do: 'panel', panel: 'notebook' }] },
          { label: 'Thanks, Theo' },
        ],
      },
      talk1b: { text: 'It’s the only good idea I’ve had. The rest are questions.' },
      talk2: {
        text: 'Why do people say “how are you?” when there isn’t time for the real answer? I’d rather ask: what kind of day is it?',
        choices: [
          { label: 'A slow one', next: 'day_slow' },
          { label: 'A heavy one', next: 'day_heavy' },
          { label: 'A good one', next: 'day_good' },
          { label: 'I’d rather not say', next: 'day_none' },
        ],
      },
      day_slow: { text: 'Slow days get a bad name. Some of my best thinking happens at walking pace.' },
      day_heavy: { text: 'Thank you for telling me. I won’t try to make it lighter — I’ll just know it’s heavy, if that’s alright.' },
      day_good: { text: 'I’m glad. I’ll not ask why, in case asking breaks it.' },
      day_none: { text: 'That’s an answer too. A perfectly good one.' },
      talk3: { text: 'There’s a map table on the square with a little route puzzle. I got lost on it once. On the map, I mean. Mostly.' },
    },
  },
  {
    id: 'rowan',
    speaker: 'Rowan',
    entries: [
      { when: { quest: 'village_003', is: ['available', 'active'] }, node: 'intro' },
      { node: ['t1', 't2', 't3', 't4'] },
    ],
    nodes: {
      intro: {
        text: 'Hello. I’m Rowan. I’m not doing anything in particular. You’re welcome to not do it with me.',
        simple: 'Hello. I’m Rowan. You can sit with me if you like.',
        effects: [{ do: 'startQuest', quest: 'village_003' }],
        choices: [
          { label: 'I don’t feel like doing much today.', next: 'r1' },
          { label: 'I feel like everyone expects me to be strong.', next: 'r2' },
          { label: '(Sit down without saying anything.)', next: 'sit' },
          { label: 'I’m just passing through.', next: 'pass' },
        ],
      },
      r1: { text: 'That’s alright. We can sit here for a while. There is no task waiting for us.', next: 'sit' },
      r2: { text: 'You don’t have to perform strength here.', next: 'r2b' },
      r2b: { text: 'People mean well when they say it, I think. But it can sound like a job you never applied for.', next: 'sit' },
      pass: { text: 'Then I’m glad you passed this way. The bench will be here.' },
      sit: {
        speaker: '',
        text: 'You sit together. The river goes by. Rowan doesn’t fill the silence, and it doesn’t need filling.',
        simple: 'You sit together by the river. It is quiet.',
        effects: [{ do: 'completeQuest', quest: 'village_003' }],
        next: 'after',
      },
      after: { text: 'Thank you for sitting with me. Come back whenever. You don’t need a reason.' },
      t1: { text: 'Some days are for doing. Some are for getting through. I’ve stopped ranking them.' },
      t2: { text: 'I used to think listening meant waiting for my turn to talk. It turns out it’s just… listening.' },
      t3: {
        text: 'You look like you might have something on your mind. Or not. Either is fine.',
        choices: [
          { label: 'Can I tell you something?', next: 't3a' },
          { label: 'I’d just like to sit.', next: 't3b' },
        ],
      },
      t3a: {
        text: 'Always. Say it out loud, or just think it in my direction. I’ll listen either way.',
        choices: [
          { label: 'I’d rather write it down', effects: [{ do: 'panel', panel: 'quiet' }] },
          { label: '(Think it in Rowan’s direction.)', next: 't3c' },
        ],
      },
      t3b: { text: 'Then we’ll sit.' },
      t3c: { text: 'Mm. Thank you for trusting me with that.' },
      t4: { text: 'Somebody asked me if I was “staying positive”. I said I was staying honest — and that some days those are the same thing, and some days they aren’t.' },
    },
  },
  {
    id: 'nia',
    speaker: 'Nia',
    entries: [
      { when: { flag: 'met_nia', not: true }, node: 'intro' },
      { node: 'hub' },
    ],
    nodes: {
      intro: {
        text: 'Mind the paint! Oh — it’s dry. Mostly. I’m Nia.',
        effects: [{ do: 'flag', key: 'met_nia', value: true }],
        next: 'hub',
      },
      hub: {
        text: 'What shall we make of today?',
        choices: [
          { label: 'Can I help with your painting?', next: 'colours', when: { quest: 'village_004', is: ['available', 'active'] } },
          { label: 'Have you lost something?', next: 'brushes', when: { quest: 'village_005', is: ['available'] } },
          { label: 'About those brushes…', next: 'brushes_active', when: { quest: 'village_005', is: ['active'] } },
          { label: 'Tell me about making things', next: ['n1', 'n2', 'n3'] },
          { label: 'Just saying hello', next: 'hello' },
        ],
      },
      colours: {
        text: 'I’m trying to paint today, but I don’t know what colour today is. Would you pick some feelings for me? They can be yours, or somebody else’s — a character’s, if you’d rather keep yours to yourself.',
        simple: 'Will you pick some feelings for my painting? They can be yours, or a character’s.',
        choices: [
          { label: 'Open the Emotion Palette', effects: [{ do: 'startQuest', quest: 'village_004' }, { do: 'activity', activity: 'emotion_palette' }] },
          { label: 'Not right now', next: 'no_rush' },
        ],
      },
      brushes: {
        text: 'Four brushes! I put them down “somewhere safe” and now the whole village is somewhere safe. If you spot them on your wanderings I’d be grateful. They glint a bit.',
        choices: [
          { label: 'I’ll keep an eye out', next: 'thanks', effects: [{ do: 'startQuest', quest: 'village_005' }] },
          { label: 'I might not get to it', next: 'no_rush' },
        ],
      },
      brushes_active: { text: 'No sign of all four yet? No matter. I’ve been painting with my fingers. It’s going… colourfully.' },
      thanks: { text: 'You’re a gem. No rush at all — they’ve been lost for ages, they’re used to it.' },
      no_rush: { text: 'That’s completely fine. Nothing here has a deadline. I checked.' },
      hello: { text: 'Hello back! Stay as long as you like. The paint and I aren’t going anywhere.' },
      n1: { text: 'People say “I’m not creative.” Then they arrange their biscuits in a pattern. Everyone makes things. Some of us just get more of it on our clothes.' },
      n2: { text: 'Some days I can’t paint at all. I used to fight it. Now I tidy the brushes, and that counts as art for the day.' },
      n3: { text: 'There’s an easel up by the lighthouse if you ever want to paint something yourself. Nobody marks it. I asked them not to put up a gallery; then it’s just for you.' },
    },
  },
];
