import { useState } from 'react';
import { QUESTION_CATEGORIES } from '@/data/minigames/content';
import { useNotebookStore } from '@/state/notebookStore';
import type { ActivityProps } from './shared';

/**
 * The Question Builder — health communication. Example questions people take to appointments.
 * Anything chosen goes into My Care Notebook, where it can be edited, printed or removed.
 * The game never answers these questions; that is for the care team.
 */
export function QuestionBuilder({ onDone }: ActivityProps) {
  const questions = useNotebookStore((s) => s.notebook.questions);
  const addQuestion = useNotebookStore((s) => s.addQuestion);
  const update = useNotebookStore((s) => s.update);
  const [open, setOpen] = useState<string>(QUESTION_CATEGORIES[0].id);
  const [own, setOwn] = useState('');

  const has = (text: string) => questions.some((q) => q.text === text);
  const toggle = (category: string, text: string) => {
    if (has(text)) update((nb) => ({ ...nb, questions: nb.questions.filter((q) => q.text !== text) }));
    else addQuestion(category, text);
  };
  const current = QUESTION_CATEGORIES.find((c) => c.id === open) ?? QUESTION_CATEGORIES[0];

  return (
    <div>
      <p>Choose a topic, then tap any question you would like to keep. These are examples — the answers can only come from your own care team.</p>
      <div className="row" role="group" aria-label="Topics" style={{ marginBottom: '0.8rem' }}>
        {QUESTION_CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={`btn${c.id === open ? ' is-on' : ''}`} aria-pressed={c.id === open} onClick={() => setOpen(c.id)}>
            {c.title}
          </button>
        ))}
      </div>

      <div className="card">
        <h3>{current.title}</h3>
        <div className="stack">
          {current.questions.map((q) => (
            <button key={q} type="button" className={`btn btn-left${has(q) ? ' is-on' : ''}`} aria-pressed={has(q)} onClick={() => toggle(current.title, q)}>
              {has(q) ? '✓ ' : '+ '}{q}
            </button>
          ))}
        </div>
        <form
          className="row" style={{ marginTop: '0.8rem' }}
          onSubmit={(e) => { e.preventDefault(); addQuestion(current.title, own); setOwn(''); }}
        >
          <label className="sr-only" htmlFor="own-question">A question of my own</label>
          <input id="own-question" type="text" className="grow" style={{ flex: 1, minWidth: '12rem' }} maxLength={400} placeholder="A question of my own…" value={own} onChange={(e) => setOwn(e.target.value)} />
          <button type="submit" className="btn" disabled={!own.trim()}>Add</button>
        </form>
      </div>

      <div className="row row-between" style={{ marginTop: '0.8rem' }}>
        <span role="status" className="muted">In My Care Notebook: {questions.length} {questions.length === 1 ? 'question' : 'questions'}</span>
        <button
          type="button" className="btn btn-primary"
          onClick={() => onDone(questions.length
            ? 'Your questions are in My Care Notebook. You can print them from there.'
            : 'No questions kept this time, and that is fine. The box will be here.')}
        >
          Finish
        </button>
      </div>
    </div>
  );
}
