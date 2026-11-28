/**
 * Emotional safeguarding — deliberately minimal.
 *
 * This is NOT sentiment analysis, mood detection or classification. It is a short, readable list of
 * explicit phrases, checked on the device at the moment the player chooses to save something they wrote.
 * A match does exactly one thing: it opens the support message. The result is not stored, counted,
 * attached to the entry, or sent anywhere. The entry itself is saved exactly as written.
 *
 * It will miss things, and it will sometimes trigger for fiction. That is why a Support link is also
 * always visible wherever the player can write. A safeguarding lead must review this list before release.
 */
const PHRASES = [
  'kill myself',
  'killing myself',
  'end my life',
  'ending my life',
  'take my own life',
  'want to die',
  'wish i was dead',
  'wish i were dead',
  'better off dead',
  'better off without me',
  'suicide',
  'suicidal',
  'hurt myself',
  'harm myself',
  'self harm',
  'self-harm',
  'no reason to live',
  "don't want to be alive",
  'dont want to be alive',
  "can't go on",
  'cant go on',
];

export function mentionsImmediateDanger(text: string): boolean {
  const t = text.toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ');
  return PHRASES.some((p) => t.includes(p));
}

export const SAFETY_MESSAGE = {
  title: 'You matter, and you do not have to carry this alone',
  body: [
    'Something you wrote sounded very heavy. Thank you for putting it into words — that is not a small thing.',
    'This game cannot see what you write, and it cannot send help. A real person can.',
  ],
  steps: [
    'If you might act on thoughts of harming yourself, or you are in immediate danger, contact your local emergency services now.',
    'Tell someone you trust how you are feeling today — a friend, a family member, a neighbour, or anyone on your care team.',
    'Your cancer care team want to know about this. Distress is part of what they help with, and telling them is not a burden.',
  ],
  footer: 'What you wrote stays private on this device. It has not been shared with anyone.',
};

export const MEDICAL_REMINDER =
  'This game shares general information only. It cannot give advice about your own health. For any ' +
  'question about your care, or any new or worrying symptom, contact your treating healthcare team. ' +
  'If something feels urgent, seek prompt medical assessment through your local emergency services.';
