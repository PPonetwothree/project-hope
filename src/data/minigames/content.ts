/** Content for the activities (Agents 4 and 5). Text here is general and non-clinical. */

export interface Emotion {
  id: string;
  label: string;
  color: string;
}

/** Colour is never the only cue: every swatch is shown with its word. */
export const EMOTIONS: Emotion[] = [
  { id: 'calm', label: 'Calm', color: '#a9d3e6' },
  { id: 'hopeful', label: 'Hopeful', color: '#f1d06f' },
  { id: 'content', label: 'Content', color: '#b5dba0' },
  { id: 'loved', label: 'Loved', color: '#f2a9bb' },
  { id: 'proud', label: 'Proud', color: '#e8a35f' },
  { id: 'relieved', label: 'Relieved', color: '#c7e3d0' },
  { id: 'tired', label: 'Tired', color: '#c9c4b8' },
  { id: 'numb', label: 'Numb', color: '#d8d6de' },
  { id: 'confused', label: 'Confused', color: '#b9a3d6' },
  { id: 'worried', label: 'Worried', color: '#8fb4e0' },
  { id: 'scared', label: 'Scared', color: '#7f8fb8' },
  { id: 'lonely', label: 'Lonely', color: '#8a94a8' },
  { id: 'sad', label: 'Sad', color: '#7ea2c4' },
  { id: 'frustrated', label: 'Frustrated', color: '#dd8a7a' },
  { id: 'angry', label: 'Angry', color: '#cf6f62' },
  { id: 'other', label: 'Something else', color: '#efe3cb' },
];

export const EMOTION_SCENARIOS = [
  'Theo waited all afternoon for a friend who, in the end, could not come.',
  'Nia has just finished a painting she has been working on for months.',
  'Rowan has an appointment tomorrow and does not know what will be said.',
];

export const UNFINISHED_STORY = {
  beats: [
    {
      text: 'Ash made lanterns for the whole valley. One winter Ash’s hands grew tired, and the workshop had to close for a while. On the first morning with nothing to make, Ash sat by the window and felt…',
      options: [
        { label: 'relieved', then: 'It surprised Ash, the relief. Then it surprised Ash again by not lasting the whole day.' },
        { label: 'lost', then: 'The hours had no shape without the work. Ash walked from room to room, looking for nothing in particular.' },
        { label: 'restless', then: 'Ash’s fingers kept folding paper that wasn’t there.' },
        { label: 'angry', then: 'Not at anyone. Just angry, the way weather is weather.' },
      ],
    },
    {
      text: 'Neighbours came by with soup and advice. “You’ll be back at it in no time,” they said. Hearing this, Ash felt…',
      options: [
        { label: 'comforted', then: 'It was good to be thought of. Ash kept the soup and most of the kindness.' },
        { label: 'pressured', then: '“No time” sounded like a promise somebody else had made on Ash’s behalf.' },
        { label: 'unseen', then: 'They were talking to the lantern-maker. Ash wasn’t sure the lantern-maker was home.' },
        { label: 'grateful and tired, both at once', then: 'Ash thanked them, meant it, and was glad when the door closed.' },
      ],
    },
    {
      text: 'One evening a child knocked, holding a broken lantern. “I don’t need it fixed,” the child said. “I just wanted to sit where the lanterns are made.” Ash felt…',
      options: [
        { label: 'understood', then: 'Ash moved a stool to the workbench. Neither of them fixed anything.' },
        { label: 'sad', then: 'It was a soft kind of sad, the kind that has room in it for company.' },
        { label: 'warm', then: 'The workshop had been cold for weeks. It was a little less cold now.' },
        { label: 'unsure', then: 'Ash did not know what to say, so said, “Come in,” which turned out to be enough.' },
      ],
    },
  ],
  ending: 'Mira closes her notebook. “I’ve told this story to a dozen people,” she says, “and no two of them chose the same feelings. I don’t think any of them were wrong.”',
};

export const BAG_ITEMS = [
  { id: 'notebook', label: 'A notebook and pen', note: 'Handy for writing down what is said.', useful: true },
  { id: 'questions', label: 'My list of questions', note: 'So nothing important gets forgotten in the moment.', useful: true },
  { id: 'medicines', label: 'A list of my medicines', note: 'Teams often ask what you are taking.', useful: true },
  { id: 'letter', label: 'My appointment letter or card', note: 'It usually says where to go and when.', useful: true },
  { id: 'phone', label: 'Phone and charger', note: 'Waiting can take a while.', useful: true },
  { id: 'layer', label: 'A warm layer', note: 'Waiting rooms can be chilly.', useful: true },
  { id: 'pastime', label: 'Something to pass the time', note: 'A book, music, a puzzle — whatever you like.', useful: true },
  { id: 'comfort', label: 'Something comforting', note: 'Anything that makes a waiting room feel a bit more yours.', useful: true },
  { id: 'kite', label: 'A kite', note: 'You could! It may be tricky in the corridor.', useful: false },
  { id: 'trombone', label: 'A trombone', note: 'Bold. The waiting room may have opinions.', useful: false },
];

export const APPOINTMENT_STEPS = [
  'Check the time and place the day before',
  'Write down my questions',
  'Pack my bag',
  'Travel to the appointment',
  'Talk with the care team and note the answers',
  'Rest afterwards',
];

export const QUESTION_CATEGORIES: { id: string; title: string; questions: string[] }[] = [
  { id: 'diagnosis', title: 'Understanding my diagnosis', questions: ['What type of cancer do I have?', 'Where is it, and has it spread?', 'What do my test results mean?', 'Can you explain that in simpler words?'] },
  { id: 'treatment', title: 'Understanding the proposed treatment', questions: ['What treatment do you recommend, and why?', 'What is the aim of this treatment?', 'Are there other options?', 'How long will the treatment last?'] },
  { id: 'side_effects', title: 'Expected side effects', questions: ['What side effects are common with this treatment?', 'Which side effects should I tell you about straight away?', 'What can help with side effects?'] },
  { id: 'help', title: 'When to seek medical help', questions: ['Who do I contact if I feel unwell, including at night or at weekends?', 'Which symptoms mean I should get help urgently?', 'What number should I call?'] },
  { id: 'medicines', title: 'Medicines and instructions', questions: ['How and when should I take each medicine?', 'What should I do if I miss a dose?', 'Is there anything I should avoid while taking these?'] },
  { id: 'supportive', title: 'Supportive care', questions: ['Who can I talk to about how I am feeling?', 'Is there help with practical things like travel, work or money?', 'Is there someone who can help with eating, tiredness or pain?'] },
  { id: 'follow_up', title: 'Follow-up arrangements', questions: ['When is my next appointment?', 'What tests will I have, and how will I get the results?', 'Who should I contact between appointments?'] },
];

export const APPOINTMENT_CHECKLIST: { id: string; label: string }[] = [
  { id: 'c_time', label: 'I know the date, time and place' },
  { id: 'c_travel', label: 'I have a plan for getting there and back' },
  { id: 'c_questions', label: 'I have written down my questions' },
  { id: 'c_medicines', label: 'I have a list of my medicines' },
  { id: 'c_letter', label: 'I have my appointment letter or card' },
  { id: 'c_person', label: 'I have thought about whether I want someone with me, in person or by phone' },
  { id: 'c_notes', label: 'I have something to write on, or will ask if I can record the conversation' },
  { id: 'c_comfort', label: 'I have packed something for the waiting time' },
  { id: 'c_after', label: 'I have left myself some quiet time afterwards' },
];

export const SUPPORT_CHECKLIST: { id: string; label: string }[] = [
  { id: 's_talk', label: 'Someone I can talk to about how I feel' },
  { id: 's_practical', label: 'Someone who can help with practical things' },
  { id: 's_contact', label: 'A named contact in my care team' },
  { id: 's_hours', label: 'I know who to call outside normal hours' },
  { id: 's_peer', label: 'People who have been through something similar' },
  { id: 's_rest', label: 'Something that helps me rest' },
];

export interface SortItem {
  id: string;
  label: string;
  art?: string;
  /** Categories that fit. The first is the most common answer. */
  accept: string[];
}
export interface SortSet {
  categories: { id: string; label: string }[];
  items: SortItem[];
  closing: string;
}

export const SUPPORT_MAP: SortSet = {
  categories: [
    { id: 'emotional', label: 'Emotional support' },
    { id: 'practical', label: 'Practical support' },
    { id: 'medical', label: 'Medical support' },
    { id: 'family', label: 'Family and friends' },
    { id: 'peer', label: 'Peer support' },
  ],
  items: [
    { id: 'listen', label: 'A friend who listens without giving advice', accept: ['emotional', 'family'] },
    { id: 'lift', label: 'A neighbour who drives you to an appointment', accept: ['practical', 'family'] },
    { id: 'nurse', label: 'A nurse who explains your treatment plan', accept: ['medical'] },
    { id: 'meal', label: 'A relative who cooks a meal', accept: ['family', 'practical'] },
    { id: 'peer', label: 'Someone who has had a similar illness, sharing what helped them', accept: ['peer', 'emotional'] },
    { id: 'counsellor', label: 'A counsellor or psychologist', accept: ['emotional', 'medical'] },
    { id: 'social', label: 'A social worker helping with forms or money questions', accept: ['practical', 'medical'] },
    { id: 'group', label: 'A support group, in person or online', accept: ['peer', 'emotional'] },
  ],
  closing:
    'Most kinds of help fit more than one box. And not everyone has every kind — some people have a big family, some have none nearby. Where support is thin, it is fair to tell your care team: many can connect people with services whose job is exactly this.',
};

export const SEED_SORT: SortSet = {
  categories: [
    { id: 'flower', label: 'Flower' },
    { id: 'vegetable', label: 'Vegetable' },
    { id: 'tree', label: 'Tree or shrub' },
  ],
  items: [
    { id: 'cosmos', label: 'Pink cosmos', art: 'flower_pink', accept: ['flower'] },
    { id: 'carrot', label: 'Carrots', art: 'veg', accept: ['vegetable'] },
    { id: 'oak', label: 'Oak', art: 'tree', accept: ['tree'] },
    { id: 'tulip', label: 'Tulip', art: 'tulip', accept: ['flower'] },
    { id: 'pine', label: 'Pine', art: 'pine', accept: ['tree'] },
    { id: 'sunflower', label: 'Sunflower', art: 'sunflower', accept: ['flower'] },
    { id: 'bush', label: 'Berry bush', art: 'bush', accept: ['tree'] },
    { id: 'lavender', label: 'Lavender', art: 'lavender', accept: ['flower', 'tree'] },
  ],
  closing: 'All sorted. Wren says the seeds don’t mind which packet they are in, but it does make spring easier.',
};

export const FLOWER_ART = ['flower_pink', 'flower_yellow', 'flower_blue', 'flower_white', 'tulip', 'sunflower', 'lavender'];
export const FLOWER_NAMES: Record<string, string> = {
  flower_pink: 'Pink cosmos', flower_yellow: 'Buttercup', flower_blue: 'Forget-me-not', flower_white: 'Daisy',
  tulip: 'Tulip', sunflower: 'Sunflower', lavender: 'Lavender',
};

export const MEMORY_ART = ['flower_pink', 'flower_yellow', 'flower_blue', 'tulip', 'sunflower', 'lavender', 'plant_pot', 'birdhouse'];
export const MEMORY_NAMES: Record<string, string> = { ...FLOWER_NAMES, plant_pot: 'Potted fern', birdhouse: 'Bird house' };

export const LOST_TARGETS: { art: string; name: string }[] = [
  { art: 'shell', name: 'Spiral shell' },
  { art: 'teacup', name: 'Teacup' },
  { art: 'star_jar', name: 'Jar of lights' },
  { art: 'book', name: 'Blue book' },
  { art: 'music_box', name: 'Music box' },
  { art: 'postcard', name: 'Postcard' },
  { art: 'brush', name: 'Paintbrush' },
  { art: 'birdhouse', name: 'Bird house' },
  { art: 'windchime', name: 'Wind chime' },
];
export const LOST_CLUTTER: { art: string; name: string }[] = [
  { art: 'rock', name: 'Rock' },
  { art: 'shell_pile', name: 'Small shells' },
  { art: 'bush', name: 'Sea grass' },
  { art: 'lily', name: 'Seaweed' },
  { art: 'stepping', name: 'Pebbles' },
];

/** S start, G the well, # something in the way, . open ground. Verified solvable by a unit test. */
export const VILLAGE_MAP_PUZZLES: Record<'gentle' | 'standard' | 'fuller', string[]> = {
  gentle: [
    'S..#..',
    '.#.#..',
    '.#...#',
    '.###..',
    '.....G',
  ],
  standard: [
    'S.#....',
    '.##.##.',
    '....#..',
    '.##.#.#',
    '.#..#..',
    '.#.##.G',
  ],
  fuller: [
    'S..#....',
    '##.#.##.',
    '...#..#.',
    '.####.#.',
    '....#...',
    '###.###.',
    '.......G',
  ],
};

export const STORY_THREADS = {
  who: ['a lighthouse keeper’s cat', 'a traveller with a heavy bag', 'a child who collects buttons', 'an old fisherman'],
  where: ['at the edge of the sea', 'in a garden after rain', 'on a train going nowhere in particular', 'in a kitchen at midnight'],
  finds: ['a letter with no name on it', 'a door that was not there yesterday', 'a small light that follows them', 'a song they half remember'],
  feels: ['curious', 'a little afraid', 'quietly glad', 'not sure what to feel'],
  does: ['decided to wait and see', 'told someone about it', 'kept it secret for now', 'followed where it led'],
};

export interface WritingConfig {
  prompt: string;
  /** Ready-made lines, so nobody has to disclose anything personal to take part. */
  suggestions: string[];
  kind: 'note' | 'letter' | 'list' | 'story';
  title: string;
  placeholder: string;
  done: string;
}

export const WRITING: Record<string, WritingConfig> = {
  kindness_post: {
    prompt: 'Pip has a first day somewhere new tomorrow and feels nervous. What would you like Pip to hear?',
    suggestions: [
      'You don’t have to be brave all day. Just for the first five minutes.',
      'It’s alright to be nervous. It means it matters.',
      'Someone is thinking of you, even though we have never met.',
      'You can take it one small piece at a time.',
    ],
    kind: 'note', title: 'A note for Pip', placeholder: 'Dear Pip…',
    done: 'Your note is in the Kindness Post. Pip will find it in the morning.',
  },
  letter_to_self: {
    prompt: 'A letter to yourself — for tomorrow, for next week, or for whenever you happen to open it again. It does not need to promise anything.',
    suggestions: [
      'I’m writing this from a quiet place by the sea.',
      'Today I managed something, and I want to remember it.',
      'Whatever kind of day you are having when you read this, it counts.',
      'I hope you are being kind to yourself.',
    ],
    kind: 'letter', title: 'A letter to myself', placeholder: 'Dear me…',
    done: 'The letter is folded and put away. It will be here whenever you want it.',
  },
  enjoy_list: {
    prompt: 'Through the telescope, every star has room for one thing you enjoy. Big or small. One per line, as many or as few as you like.',
    suggestions: ['The first cup of tea', 'A song I know by heart', 'Clean sheets', 'A message from a friend', 'Rain when I am indoors'],
    kind: 'list', title: 'Things I enjoy', placeholder: 'One thing per line…',
    done: 'The stars have their names. You can add more another night.',
  },
  favourite_title: {
    prompt: 'A song, a story, a film — any title you are fond of. You do not have to explain why.',
    suggestions: ['A song from when I was younger', 'A book I have read more than once', 'A film that makes me laugh'],
    kind: 'list', title: 'A favourite title', placeholder: 'Title…',
    done: 'Noted in the lighthouse log, between a weather report and a sketch of a gull.',
  },
  hobby_note: {
    prompt: 'Something you like doing, used to like doing, or might like to try one day.',
    suggestions: ['I like making things with my hands.', 'I used to draw, and I miss it a bit.', 'I’d like to learn the names of birds.'],
    kind: 'note', title: 'Something I like doing', placeholder: 'I like…',
    done: '“That’s worth keeping hold of,” says Marlow.',
  },
  small_steps: {
    prompt: 'Some small things other people have chosen while sitting on this bench. Pick one, write your own, or simply sit. None of these is advice — only ideas.',
    suggestions: [
      'Write down one thing I would like help with.',
      'Choose one manageable thing for today.',
      'Take a comfortable break.',
      'Spend a few minutes on something I enjoy.',
      'Think of one person I could reach out to.',
    ],
    kind: 'note', title: 'A small step', placeholder: 'One small thing…',
    done: 'A small thing, chosen. That is plenty for one bench.',
  },
};

export const QUIET_PROMPTS = [
  'What has been on your mind today?',
  'What would you like someone to understand?',
  'What was one small moment you appreciated?',
  'What would make today a little easier?',
  'Is there something you would like to talk about with someone?',
];

export const FICTION_PROMPTS = [
  'Write about a character who finds an unexpected door.',
  'A lantern is left burning in an empty boat. Who lit it?',
  'Two strangers share an umbrella. What do they talk about?',
  'Somebody receives a parcel with no return address.',
];

export const GROUNDING_STEPS = [
  'Look around and find five things you can see. There is no need to name them aloud.',
  'Notice four things you can feel — the chair beneath you, your feet on the floor, the air on your skin.',
  'Listen for three sounds, near or far. If it is silent, notice the silence.',
  'Notice two things you can smell, or two smells you like to remember.',
  'Notice one thing you can taste, or simply notice your breath as it is.',
];

export const OBSERVE_STEPS = [
  'Pick one thing in the picture — a leaf, a drop on the glass, a pot.',
  'Let your eyes rest on it. Notice its shape and its colours.',
  'If your mind wanders, that is what minds do. Come back to it, or do not.',
  'When you are ready, let your eyes move on.',
];
