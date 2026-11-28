import { useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Check, SupportLink, Tabs } from '@/components/forms/Controls';
import { APPOINTMENT_CHECKLIST, QUESTION_CATEGORIES, SUPPORT_CHECKLIST } from '@/data/minigames/content';
import { downloadText, questionsToText } from '@/services/export/exportService';
import { mentionsImmediateDanger } from '@/services/privacy/safeguarding';
import { nbId, useNotebookStore } from '@/state/notebookStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

type Tab = 'checklist' | 'questions' | 'notes' | 'support' | 'words';

const CHECKLIST_LABELS = Object.fromEntries(APPOINTMENT_CHECKLIST.map((c) => [c.id, c.label]));

/**
 * MY CARE NOTEBOOK — appointment preparation, owned by the player.
 * It is not a medical record: it asks for no diagnosis, results or treatment details, it is never
 * shared, and it never offers advice. It holds questions; the answers come from the care team.
 */
export function CareNotebook({ onClose }: PanelProps) {
  const nb = useNotebookStore((s) => s.notebook);
  const update = useNotebookStore((s) => s.update);
  const addQuestion = useNotebookStore((s) => s.addQuestion);
  const shared = useSettingsStore((s) => s.sharedDevice);
  const ui = useUiStore();
  const [tab, setTab] = useState<Tab>('checklist');
  const [item, setItem] = useState('');
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState(QUESTION_CATEGORIES[0].title);
  const [note, setNote] = useState('');

  const sheet = () => questionsToText(nb, CHECKLIST_LABELS);
  const print = () => {
    ui.setPrintText(sheet());
    // Give React a moment to put the text on the page before the print dialog opens.
    window.setTimeout(() => window.print(), 80);
  };
  const download = () => {
    downloadText('my-questions.txt', sheet());
    ui.toast('Your question sheet has been saved to this device.');
  };

  return (
    <Modal
      title="My Care Notebook" onClose={onClose} wide
      footer={
        <div className="row row-between">
          <div className="row">
            <button type="button" className="btn" onClick={print}>Print my question sheet</button>
            <button type="button" className="btn" onClick={download}>Download it as text</button>
          </div>
          <SupportLink onOpen={() => ui.push({ type: 'panel', panel: 'support' })} />
        </div>
      }
    >
      <p className="note small">
        This notebook is yours. It is <strong>not a medical record</strong>, nobody else can see it, and it stays on this device.
        Decisions about your care are made together with your treating team.
        {shared && ' Other people use this device, so only write what you are comfortable with them seeing.'}
      </p>
      <Tabs
        label="Notebook sections" value={tab} onChange={setTab}
        tabs={[
          { id: 'checklist', label: 'Before an appointment' }, { id: 'questions', label: `My questions (${nb.questions.length})` },
          { id: 'notes', label: 'What I was told' }, { id: 'support', label: 'My support' }, { id: 'words', label: 'Words and treatments' },
        ]}
      />

      {tab === 'checklist' && (
        <div>
          <p className="muted">Tick whatever is useful. Ignore whatever is not.</p>
          {APPOINTMENT_CHECKLIST.map((c) => (
            <Check key={c.id} checked={Boolean(nb.checklist[c.id])} onChange={(v) => update((n) => ({ ...n, checklist: { ...n.checklist, [c.id]: v } }))}>{c.label}</Check>
          ))}
          {nb.customChecklist.map((c) => (
            <div key={c.id} className="row">
              <div className="grow">
                <Check checked={c.done} onChange={(v) => update((n) => ({ ...n, customChecklist: n.customChecklist.map((x) => (x.id === c.id ? { ...x, done: v } : x)) }))}>{c.text}</Check>
              </div>
              <button type="button" className="btn" aria-label={`Remove “${c.text}”`} onClick={() => update((n) => ({ ...n, customChecklist: n.customChecklist.filter((x) => x.id !== c.id) }))}>Remove</button>
            </div>
          ))}
          <form
            className="row" style={{ marginTop: '0.6rem' }}
            onSubmit={(e) => {
              e.preventDefault();
              const text = item.trim().slice(0, 200);
              if (text) update((n) => ({ ...n, customChecklist: [...n.customChecklist, { id: nbId('c'), text, done: false }] }));
              setItem('');
            }}
          >
            <label className="sr-only" htmlFor="nb-item">Add my own item</label>
            <input id="nb-item" type="text" style={{ flex: 1, minWidth: '12rem' }} maxLength={200} placeholder="Add my own item…" value={item} onChange={(e) => setItem(e.target.value)} />
            <button type="submit" className="btn" disabled={!item.trim()}>Add</button>
          </form>
        </div>
      )}

      {tab === 'questions' && (
        <div>
          <form
            className="card"
            onSubmit={(e) => { e.preventDefault(); addQuestion(category, question); setQuestion(''); }}
          >
            <div className="field">
              <label htmlFor="nb-cat">Topic</label>
              <select id="nb-cat" value={category} onChange={(e) => setCategory(e.target.value)}>
                {QUESTION_CATEGORIES.map((c) => <option key={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="nb-q">A question for my care team</label>
              <input id="nb-q" type="text" maxLength={400} value={question} onChange={(e) => setQuestion(e.target.value)} />
            </div>
            <div className="row">
              <button type="submit" className="btn btn-primary" disabled={!question.trim()}>Add my question</button>
              <button type="button" className="btn" onClick={() => ui.push({ type: 'activity', activityId: 'question_builder' })}>Browse example questions</button>
            </div>
          </form>

          {nb.questions.length === 0 && <p className="muted" style={{ marginTop: '0.8rem' }}>No questions yet. They can be added whenever one occurs to you.</p>}
          {nb.questions.map((q) => (
            <article key={q.id} className="card">
              <p className="small muted" style={{ marginBottom: '0.2rem' }}>{q.category}</p>
              <p style={{ fontWeight: 600 }}>{q.text}</p>
              <Check checked={q.asked} onChange={(v) => update((n) => ({ ...n, questions: n.questions.map((x) => (x.id === q.id ? { ...x, asked: v } : x)) }))}>I have asked this</Check>
              <div className="field">
                <label htmlFor={`ans-${q.id}`}>What my care team said</label>
                <textarea
                  id={`ans-${q.id}`} style={{ minHeight: '4rem' }} maxLength={4000} value={q.answer}
                  onChange={(e) => update((n) => ({ ...n, questions: n.questions.map((x) => (x.id === q.id ? { ...x, answer: e.target.value } : x)) }))}
                />
              </div>
              <div className="row row-end">
                <button type="button" className="btn" onClick={() => update((n) => ({ ...n, questions: n.questions.filter((x) => x.id !== q.id) }))}>Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'notes' && (
        <div>
          <p className="muted">Somewhere to jot down what you were told, in your own words. Write only what you want to keep.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = note.trim().slice(0, 8000);
              if (!text) return;
              update((n) => ({ ...n, notes: [{ id: nbId('n'), text, createdAt: Date.now() }, ...n.notes] }));
              if (mentionsImmediateDanger(text)) ui.showSafety(true);
              setNote('');
            }}
          >
            <div className="field">
              <label htmlFor="nb-note">A note</label>
              <textarea id="nb-note" maxLength={8000} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={!note.trim()}>Keep this note</button>
          </form>
          {nb.notes.map((n) => (
            <article key={n.id} className="card" style={{ marginTop: '0.6rem' }}>
              <p className="small muted" style={{ marginBottom: '0.2rem' }}>{new Date(n.createdAt).toLocaleDateString()}</p>
              <p style={{ whiteSpace: 'pre-wrap' }}>{n.text}</p>
              <div className="row row-end">
                <button type="button" className="btn" onClick={() => update((x) => ({ ...x, notes: x.notes.filter((y) => y.id !== n.id) }))}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'support' && (
        <div>
          <p className="muted">A private checklist of the kinds of support around you. People have very different mixes of these.</p>
          {SUPPORT_CHECKLIST.map((c) => (
            <Check key={c.id} checked={Boolean(nb.support[c.id])} onChange={(v) => update((n) => ({ ...n, support: { ...n.support, [c.id]: v } }))}>{c.label}</Check>
          ))}
          <p className="note" style={{ marginTop: '0.8rem' }}>
            If a box is hard to tick, that is worth mentioning to your care team. Many can put people in touch with
            support services — it is a normal thing to ask, not a failing.
          </p>
        </div>
      )}

      {tab === 'words' && (
        <div className="stack">
          <p>The Knowledge Library has plain-language explanations of common words and of how the main kinds of treatment work in general.</p>
          <button type="button" className="btn btn-left" onClick={() => ui.push({ type: 'panel', panel: 'library', param: 'glossary' })}>Open “Words explained”</button>
          <button type="button" className="btn btn-left" onClick={() => ui.push({ type: 'panel', panel: 'library', param: 'module:C' })}>Open “Understanding Treatment”</button>
          <button type="button" className="btn btn-left" onClick={() => ui.push({ type: 'panel', panel: 'library', param: 'module:E' })}>Open “Life During Treatment”</button>
          <p className="small muted">These explain things in general. What they mean for you is a question for your treating team.</p>
        </div>
      )}
    </Modal>
  );
}
