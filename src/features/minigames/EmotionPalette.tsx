import { useState } from 'react';
import { Check } from '@/components/forms/Controls';
import { EMOTION_SCENARIOS, UNFINISHED_STORY } from '@/data/minigames/content';
import { useJournalStore } from '@/state/journalStore';
import { useUiStore } from '@/state/uiStore';
import { EmotionGrid, byLevel, emotionLabels, listWords, type ActivityProps } from './shared';

const toggleIn = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/**
 * The Emotion Palette — emotional identification. The player may answer for a fictional character
 * instead of themselves, and nothing is saved unless they ask for it. Feelings are never interpreted.
 */
export function EmotionPalette({ difficulty, onDone }: ActivityProps) {
  const [mode, setMode] = useState<'choose' | 'character' | 'me'>('choose');
  const [selected, setSelected] = useState<string[]>([]);
  const [scene, setScene] = useState(0);
  const [ack, setAck] = useState(false);
  const [keep, setKeep] = useState(false);
  const scenes = EMOTION_SCENARIOS.slice(0, byLevel(difficulty, 1, 2, 3));
  const save = useJournalStore((s) => s.save);
  const finished = 'Nia mixes your colours into the sky of her painting. “That’s today,” she says. “Exactly that.”';

  if (mode === 'choose') {
    return (
      <div className="stack">
        <p>Whose colours shall we choose?</p>
        <button type="button" className="btn btn-left" onClick={() => setMode('character')}>A character’s — I’ll imagine how someone in the village feels</button>
        <button type="button" className="btn btn-left" onClick={() => setMode('me')}>My own — how I feel right now</button>
        <p className="small muted">Both are equally good. Nothing is saved unless you ask for it.</p>
      </div>
    );
  }

  if (mode === 'character') {
    const last = scene + 1 >= scenes.length;
    return (
      <div>
        <p className="card" style={{ fontSize: '1.08rem' }}>{scenes[scene]}</p>
        {!ack ? (
          <>
            <p>How might they be feeling? Choose as many as you like.</p>
            <EmotionGrid label="Feelings" selected={selected} onToggle={(id) => setSelected((s) => toggleIn(s, id))} />
            <div className="row row-end" style={{ marginTop: '0.8rem' }}>
              <button type="button" className="btn btn-primary" onClick={() => setAck(true)}>{selected.length ? 'That’s my choice' : 'I’d rather not choose'}</button>
            </div>
          </>
        ) : (
          <div role="status">
            <p>
              {selected.length
                ? `Thank you. ${listWords(emotionLabels(selected))} — all of those could be true at once. Someone else might have chosen differently, and they would not be wrong either.`
                : 'That is fine. Sometimes it is hard to say, even for someone else.'}
            </p>
            <div className="row row-end">
              <button
                type="button" className="btn btn-primary"
                onClick={() => { if (last) onDone(finished); else { setScene(scene + 1); setSelected([]); setAck(false); } }}
              >
                {last ? 'Finish' : 'Another'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <p>How are you feeling right now? Choose as many as fit — including ones that seem to contradict each other.</p>
      <EmotionGrid label="My feelings" selected={selected} onToggle={(id) => setSelected((s) => toggleIn(s, id))} />
      <div style={{ marginTop: '0.6rem' }}>
        <Check checked={keep} onChange={setKeep}>Keep these in my private journal</Check>
      </div>
      <div className="row row-end">
        <button
          type="button" className="btn btn-primary"
          onClick={async () => {
            if (keep && selected.length) await save({ kind: 'feelings', title: 'Colours of the day', emotions: emotionLabels(selected), text: '' });
            onDone(finished);
          }}
        >
          {selected.length ? 'These are my colours' : 'Finish without choosing'}
        </button>
      </div>
    </div>
  );
}

/** The Unfinished Story — Mira's quest. Choose how Ash might feel; every choice continues the story. */
export function UnfinishedStory({ onDone }: ActivityProps) {
  const [beat, setBeat] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const push = useUiStore((s) => s.push);
  const beats = UNFINISHED_STORY.beats;
  const done = 'Mira writes the last line, then leaves a gap beneath it. “For next time,” she says.';

  if (beat >= beats.length) {
    return (
      <div className="stack">
        <p className="card" style={{ fontSize: '1.08rem' }}>{UNFINISHED_STORY.ending}</p>
        <p><strong>Something to take from it:</strong> different people can feel differently in the very same situation.</p>
        <div className="note">
          <p><strong>If you would like to reflect</strong> (entirely optional):</p>
          <p style={{ marginBottom: 0 }}>Is there something you wish other people understood about your experience?</p>
        </div>
        <div className="row row-end">
          <button type="button" className="btn" onClick={() => { onDone(done); push({ type: 'panel', panel: 'quiet' }); }}>Write about it privately</button>
          <button type="button" className="btn btn-primary" onClick={() => onDone(done)}>Finish</button>
        </div>
      </div>
    );
  }

  const current = beats[beat];
  return (
    <div>
      <p className="muted">Part {beat + 1} of {beats.length}</p>
      <p className="card" style={{ fontSize: '1.08rem' }}>{current.text}</p>
      {choice === null ? (
        <div className="stack">
          {current.options.map((o, i) => (
            <button key={o.label} type="button" className="btn btn-left" onClick={() => setChoice(i)}>…{o.label}</button>
          ))}
        </div>
      ) : (
        <div role="status">
          <p style={{ fontSize: '1.08rem' }}><em>…{current.options[choice].label}.</em> {current.options[choice].then}</p>
          <div className="row row-end">
            <button type="button" className="btn" onClick={() => setChoice(null)}>Choose differently</button>
            <button type="button" className="btn btn-primary" onClick={() => { setBeat(beat + 1); setChoice(null); }}>Go on</button>
          </div>
        </div>
      )}
    </div>
  );
}
