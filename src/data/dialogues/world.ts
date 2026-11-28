import type { DialogueScript } from '@/types/game';

/** Dialogue for the Library, Garden, Circle of Friends and Horizon. */
export const WORLD_DIALOGUES: DialogueScript[] = [
  {
    id: 'sage',
    speaker: 'Sage',
    entries: [
      { when: { flag: 'met_sage', not: true }, node: 'intro' },
      { node: 'hub' },
    ],
    nodes: {
      intro: {
        text: 'Welcome to the Knowledge Library. I’m Sage. One thing before you browse: everything on these shelves is general information. It can help with the words people use — it cannot tell you about your own situation. That is a conversation for your care team.',
        simple: 'Welcome. I’m Sage. These books give general information. For questions about you, ask your care team.',
        effects: [{ do: 'flag', key: 'met_sage', value: true }],
        next: 'intro2',
      },
      intro2: {
        text: 'You should also know the books here are sample material, still waiting to be checked by a clinician. Each one says so on the cover. Read as much or as little as you like — nobody is tested on the way out.',
        simple: 'These books are samples. A doctor or nurse has not checked them yet.',
        next: 'hub',
      },
      hub: {
        text: 'How can I help?',
        choices: [
          { label: 'Where should I start?', next: 'start' },
          { label: 'What’s the card game on the table?', next: 'cards' },
          { label: 'Open the library catalogue', effects: [{ do: 'panel', panel: 'library' }] },
          { label: 'I have a question about my own health', next: 'medical' },
          { label: 'Just looking, thank you', next: 'looking' },
        ],
      },
      start: {
        text: 'Anywhere you like. If you want the very beginning, the coral shelf on the left — “Understanding Cancer” — starts from scratch. Every card comes in three sizes: short, fuller, and detailed. Pick whichever suits today.',
        simple: 'Start anywhere. The first shelf on the left is the beginning.',
        effects: [{ do: 'startQuest', quest: 'library_001' }],
      },
      cards: {
        text: 'Myth or fact. Each card has a statement about cancer — you say which you think it is, or “not sure”, and then we look at it together. There’s no score. Shall I deal?',
        choices: [
          { label: 'Deal me in', effects: [{ do: 'startQuest', quest: 'library_002' }, { do: 'activity', activity: 'knowledge_cards' }] },
          { label: 'Maybe later', next: 'looking' },
        ],
      },
      medical: {
        text: 'That’s an important one, and it deserves an answer from someone who knows you — your treating team. If it’s about a new or worrying symptom, please contact them rather than waiting. If it feels urgent, seek medical help through your local emergency services. What I can do is help you write the question down so it doesn’t get lost.',
        simple: 'Please ask your care team. If it feels urgent, get medical help straight away. I can help you write your question down.',
        choices: [
          { label: 'Open My Care Notebook', effects: [{ do: 'panel', panel: 'notebook' }] },
          { label: 'Thank you, Sage' },
        ],
      },
      looking: { text: 'Take all the time you want. The armchairs are for sitting in, not just for show.' },
    },
  },
  {
    id: 'wren',
    speaker: 'Wren',
    entries: [
      { when: { flag: 'met_wren', not: true }, node: 'intro' },
      { node: 'hub' },
    ],
    nodes: {
      intro: {
        text: 'Morning. Or afternoon. The garden doesn’t keep a clock, so neither do I. I’m Wren.',
        effects: [{ do: 'flag', key: 'met_wren', value: true }],
        next: 'hub',
      },
      hub: {
        text: 'What do you feel like?',
        choices: [
          { label: 'Something to do with my hands', next: 'hands' },
          { label: 'Something quiet', next: 'quiet' },
          { label: 'Is anything hidden here?', next: 'hidden', when: { quest: 'garden_004', is: ['available', 'active'] } },
          { label: 'Tell me about gardening', next: ['g1', 'g2', 'g3'] },
          { label: 'Nothing, really', next: 'nothing' },
        ],
      },
      hands: {
        text: 'I plant in repeating rows and I’ve lost track of what comes next in a few. The seed table’s just there. Or there are pairs of seedlings hiding under pots over by the memory beds.',
        choices: [
          { label: 'Try the flower patterns', effects: [{ do: 'startQuest', quest: 'garden_001' }, { do: 'activity', activity: 'flower_match' }] },
          { label: 'Try the memory beds', effects: [{ do: 'startQuest', quest: 'garden_002' }, { do: 'activity', activity: 'memory_garden' }] },
          { label: 'I’ll wander first' },
        ],
      },
      quiet: {
        text: 'There’s a bench by the pond. A flower there opens and closes, slow as you like. Some people breathe along with it. Some just watch. The greenhouse is good for resting too — rain on the glass, if you want it.',
        choices: [
          { label: 'Sit by the pond', effects: [{ do: 'startQuest', quest: 'garden_003' }, { do: 'activity', activity: 'breathing_garden' }] },
          { label: 'Go to the greenhouse', effects: [{ do: 'panel', panel: 'relax' }] },
          { label: 'Not now' },
        ],
      },
      hidden: {
        text: 'They say there’s a glade behind the greenhouse, where the hedge has a gap. I wouldn’t know. I’ve only been there a hundred times.',
        effects: [{ do: 'startQuest', quest: 'garden_004' }],
      },
      nothing: { text: 'Good choice. Nothing is underrated. Any bench you like.' },
      g1: { text: 'People ask how I get everything to grow. I don’t. Some things don’t take. I plant them anyway.' },
      g2: { text: 'A small job finished is still a job finished. Yesterday I watered one pot and called it a day. It was a good day.' },
      g3: { text: 'I’m not going to tell anyone to eat their greens. I just grow them. What a person eats and drinks is between them and the people looking after them.' },
    },
  },
  {
    id: 'juno',
    speaker: 'Juno',
    entries: [
      { when: { flag: 'met_juno', not: true }, node: 'intro' },
      { node: 'hub' },
    ],
    nodes: {
      intro: {
        text: 'Hello, love. I’m Juno — this is my café. Sit anywhere. Order something or don’t.',
        effects: [{ do: 'flag', key: 'met_juno', value: true }],
        next: 'hub',
      },
      hub: {
        text: 'What’ll it be?',
        choices: [
          { label: 'Practise a tricky conversation', next: 'cb_intro' },
          { label: 'Help me get ready for an appointment', next: 'bag' },
          { label: 'Just a tea, please', next: ['j1', 'j2', 'j3'] },
        ],
      },
      bag: {
        text: 'The picnic table’s laid out with the sort of things people take along. Have a rummage. And the yellow Question Box by the fire is full of things people have asked their care teams — borrow any you like.',
        choices: [
          { label: 'Pack the Appointment Bag', effects: [{ do: 'startQuest', quest: 'friends_005' }, { do: 'activity', activity: 'appointment_bag' }] },
          { label: 'Open the Question Box', effects: [{ do: 'startQuest', quest: 'friends_002' }, { do: 'activity', activity: 'question_builder' }] },
          { label: 'Later, maybe' },
        ],
      },
      cb_intro: {
        text: 'Right. I’ll play “Sam” — a friend who means well and keeps saying the wrong thing. You try out replies. Nothing you pick goes anywhere, and there’s no best answer. Ready?',
        simple: 'I will pretend to be Sam, a friend. You can try different replies. There is no best answer.',
        effects: [{ do: 'startQuest', quest: 'friends_001' }],
        choices: [
          { label: 'Ready', next: 'cb1' },
          { label: 'Not today', next: 'cb_no' },
        ],
      },
      cb_no: { text: 'No bother. The offer stands, same as the tea.' },
      cb1: {
        speaker: 'Sam (played by Juno)',
        text: '“You look great! You’d never know anything was wrong.”',
        choices: [
          { label: '“Thanks. Honestly, some days I feel very different on the inside.”', next: 'cb1a' },
          { label: '“I know you mean that kindly. It’s just hard to hear sometimes.”', next: 'cb1b' },
          { label: '(Say nothing and change the subject.)', next: 'cb1c' },
        ],
      },
      cb1a: { text: 'You took the kindness and told the truth. Sam might genuinely not have known.', next: 'cb2' },
      cb1b: { text: 'That names the feeling without blaming Sam. Clear and gentle.', next: 'cb2' },
      cb1c: { text: 'That’s a real option too. You don’t owe anyone an explanation every single time.', next: 'cb2' },
      cb2: {
        speaker: 'Sam (played by Juno)',
        text: '“Let me know if you need anything!”',
        choices: [
          { label: '“Actually — could you pick up some shopping on Thursday?”', next: 'cb2a' },
          { label: '“I’m not sure what I need yet. Can I come back to you?”', next: 'cb2b' },
          { label: '“I don’t have many people to ask, so thank you. It means a lot.”', next: 'cb2c' },
        ],
      },
      cb2a: { text: 'Specific and small. People often want to help and don’t know how — you just told Sam how.', next: 'cb3' },
      cb2b: { text: 'Honest, and it keeps the door open.', next: 'cb3' },
      cb2c: { text: 'That took something to say. And not everyone has a Sam. When support is thin on the ground, a care team can often point to people whose job it is to help — that’s a fair thing to ask them.', next: 'cb3' },
      cb3: {
        speaker: 'Sam (played by Juno)',
        text: '“Have you tried just staying positive?”',
        choices: [
          { label: '“I have good days and hard days. Both are real.”', next: 'cb3a' },
          { label: '“What helps me most is when you just listen.”', next: 'cb3b' },
          { label: '“I’d rather not talk about it right now.”', next: 'cb3c' },
        ],
      },
      cb3a: { text: 'Yes. You don’t have to choose one.', next: 'cb_end' },
      cb3b: { text: 'You told Sam what actually works. That’s a gift to the pair of you.', next: 'cb_end' },
      cb3c: { text: 'A boundary, kindly put. That’s allowed.', next: 'cb_end' },
      cb_end: {
        text: 'That’s the bridge. There isn’t a script that works on everyone — but trying the words somewhere safe can make them easier to find later. Have this cup. I’ve got more.',
        effects: [{ do: 'completeQuest', quest: 'friends_001' }],
      },
      j1: { text: 'On the house. Everything’s on the house. I have a very poor grasp of business.' },
      j2: { text: 'Somebody sat here for three hours yesterday and said eleven words. Best conversation I had all week.' },
      j3: { text: 'You don’t have to be good company to be welcome company.' },
    },
  },
  {
    id: 'sol',
    speaker: 'Sol',
    entries: [
      { when: { flag: 'met_sol', not: true }, node: 'intro' },
      { node: 'hub' },
    ],
    nodes: {
      intro: {
        text: 'Pull up a log. I’m Sol. I keep the fire going. It mostly keeps itself going — I just take the credit.',
        effects: [{ do: 'flag', key: 'met_sol', value: true }],
        next: 'hub',
      },
      hub: {
        text: 'Stories, or quiet? Both are free.',
        choices: [
          { label: 'Tell me a story', next: ['s1', 's2', 's3'] },
          { label: 'What’s the blue postbox for?', next: 'post' },
          { label: 'What’s in the community centre?', next: 'map' },
          { label: 'I’ll just watch the fire', next: 'watch' },
        ],
      },
      s1: { text: 'I came here on my own, you know. No family nearby, nobody to bring. First night I sat at the far edge of the light. Second night, a bit closer. Nobody made me. Turns out a place can be company before the people are.' },
      s2: { text: 'There was a ferryman who hated fog. Couldn’t see the far bank, couldn’t say how long the crossing would take. He never learned to like it. He learned to go slowly, and to ring a bell so others out there knew they weren’t alone. That’s the whole story.' },
      s3: { text: 'A woman here used to be “the baker”. Then her hands changed and she couldn’t knead. For a while she said she didn’t know who she was. Now she tells other people what to bake and complains about how they do it. She says she’s still the baker. I think she’s right.' },
      post: {
        text: 'The Kindness Post. People leave notes for someone they’ll never meet. There’s a request in from Pip — first day somewhere new tomorrow, and nervous. You could write Pip a line, or pick one that’s already written.',
        choices: [
          { label: 'Write to Pip', effects: [{ do: 'startQuest', quest: 'friends_003' }, { do: 'activity', activity: 'kindness_post' }] },
          { label: 'Another time' },
        ],
      },
      map: {
        text: 'A big map of the kinds of help people lean on — practical, emotional, medical, people who’ve been through it. Not everyone has every kind. I didn’t. Worth a look all the same.',
        choices: [
          { label: 'Look at the Support Map', effects: [{ do: 'startQuest', quest: 'friends_004' }, { do: 'activity', activity: 'support_map' }] },
          { label: 'Another time' },
        ],
      },
      watch: { text: 'Best seat in the house.' },
    },
  },
  {
    id: 'marlow',
    speaker: 'Marlow',
    entries: [
      { when: { flag: 'met_marlow', not: true }, node: 'intro' },
      { node: 'hub' },
    ],
    nodes: {
      intro: {
        text: 'Evening. It’s always a bit evening up here. I’m Marlow — I keep the light.',
        effects: [{ do: 'flag', key: 'met_marlow', value: true }],
        next: 'hub',
      },
      hub: {
        text: 'What brings you up to the edge of things?',
        choices: [
          { label: 'Weave a story with me', next: 'weave' },
          { label: 'I might write something', next: 'letter' },
          { label: 'Anything to find on the shore?', next: 'shells' },
          { label: 'Tell me about the light', next: ['m1', 'm2', 'm3'] },
          { label: 'Just looking at the sea', next: 'sea' },
        ],
      },
      weave: {
        text: 'I’ve the beginnings of several stories and the endings of none. You pick the threads; I’ll hold the other end.',
        choices: [
          { label: 'Let’s weave', effects: [{ do: 'startQuest', quest: 'horizon_003' }, { do: 'activity', activity: 'story_weaver' }] },
          { label: 'Not tonight' },
        ],
      },
      letter: {
        text: 'The lighthouse has a room for it. Some people write a letter to themselves — for tomorrow, or next week, or whenever they happen to open it again. It doesn’t have to promise anything.',
        simple: 'You can write a letter to yourself, to read whenever you like.',
        choices: [
          { label: 'Write a letter', effects: [{ do: 'startQuest', quest: 'horizon_001' }, { do: 'activity', activity: 'letter_to_self' }] },
          { label: 'See the writing room', effects: [{ do: 'panel', panel: 'writing-room' }] },
          { label: 'Maybe later' },
        ],
      },
      shells: {
        text: 'The tide leaves all sorts. Shells, mostly. Once, a teapot. Have a look along the tideline — it’s oddly absorbing.',
        choices: [
          { label: 'Search the tideline', effects: [{ do: 'startQuest', quest: 'horizon_002' }, { do: 'activity', activity: 'lost_objects' }] },
          { label: 'Later' },
        ],
      },
      sea: { text: 'It’s good at being looked at. Stay as long as you like.' },
      m1: { text: 'People think a lighthouse is for showing the way. It isn’t. It only says: here is one fixed thing. What you do with that is up to you.' },
      m2: { text: 'I don’t ask people where they’re headed. Some know, some don’t, some would rather not say. The view is the same for all of them.' },
      m3: { text: 'There’s a tune I’ve been humming for years. Never found the end of it. I’ve decided I like it that way.' },
    },
  },
];
