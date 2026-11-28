import { useState } from 'react';
import { STORY_THREADS } from '@/data/minigames/content';
import { useJournalStore } from '@/state/journalStore';
import type { ActivityProps } from './shared';

type Slot = keyof typeof STORY_THREADS;

const QUESTIONS: Record<Slot, string> = {
  who: 'Who is the story about?',
  where: 'Where does it happen?',
  finds: 'What do they find?',
  feels: 'How does it make them feel?',
  does: 'What do they do?',
};
const DEFAULTS: Record<Slot, string> = {
  who: STORY_THREADS.who[0], where: STORY_THREADS.where[0], finds: STORY_THREADS.finds[0],
  feels: 'not sure what to feel', does: 'decided to wait and see',
};

/** The Story Weaver — creativity and storytelling. Pick threads; Marlow weaves them into a short tale. */
export function StoryWeaver({ difficulty, onDone }: ActivityProps) {
  const slots: Slot[] = difficulty === 'gentle' ? ['who', 'where', 'finds'] : ['who', 'where', 'finds', 'feels', 'does'];
  const [picks, setPicks] = useState<Partial<Record<Slot, string>>>({});
  const [step, setStep] = useState(0);
  const [own, setOwn] = useState('');
  const [kept, setKept] = useState(false);
  const save = useJournalStore((s) => s.save);
  const p = (slot: Slot) => picks[slot] ?? DEFAULTS[slot];

  if (step < slots.length) {
    const slot = slots[step];
    return (
      <div>
        <p className="muted">Thread {step + 1} of {slots.length}</p>
        <h3>{QUESTIONS[slot]}</h3>
        <div className="stack">
          {STORY_THREADS[slot].map((option) => (
            <button key={option} type="button" className="btn btn-left" onClick={() => { setPicks({ ...picks, [slot]: option }); setStep(step + 1); }}>
              {option}
            </button>
          ))}
        </div>
        {step > 0 && (
          <div className="row" style={{ marginTop: '0.8rem' }}>
            <button type="button" className="btn btn-quiet" onClick={() => setStep(step - 1)}>Back one thread</button>
          </div>
        )}
      </div>
    );
  }

  const story =
    `Once there was ${p('who')}. One day, ${p('where')}, they found ${p('finds')}. ` +
    `It left them feeling ${p('feels')}. So they ${p('does')}.` + (own.trim() ? ` ${own.trim()}` : '');

  return (
    <div className="stack">
      <p className="card" style={{ fontSize: '1.12rem' }}>{story}</p>
      {difficulty === 'fuller' && (
        <div className="field">
          <label htmlFor="story-own">Add a line of your own, if you like</label>
          <textarea id="story-own" style={{ minHeight: '4.5rem' }} maxLength={600} value={own} onChange={(e) => setOwn(e.target.value)} placeholder="And then…" />
        </div>
      )}
      <div className="row row-end">
        <button type="button" className="btn" onClick={() => { setStep(0); setKept(false); }}>Weave it differently</button>
        <button
          type="button" className="btn" disabled={kept}
          onClick={async () => { await save({ kind: 'story', title: 'A woven story', text: story }); setKept(true); }}
        >
          {kept ? 'Kept in my journal ✓' : 'Keep it in my journal'}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => onDone('“That’s a good one,” says Marlow. “It doesn’t need an ending yet.”')}>Finish</button>
      </div>
    </div>
  );
}
