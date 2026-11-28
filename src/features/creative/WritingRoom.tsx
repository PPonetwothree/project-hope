import { useState } from 'react';
import { ConfirmDialog, Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Tabs } from '@/components/forms/Controls';
import { ACTIVITIES } from '@/features/minigames/registry';
import { useJournalStore } from '@/state/journalStore';
import { useUiStore } from '@/state/uiStore';
import { JOURNAL_KIND_LABELS, type JournalEntry } from '@/types/journal';
import { PaintingView } from './PixelPainter';

type Tab = 'desk' | 'collection' | 'log';

const DESK = ['letter_to_self', 'enjoy_list', 'favourite_title', 'hobby_note', 'story_weaver', 'pixel_painter'];

/** Short fictional pieces from the lighthouse log. Invented characters, different experiences. */
const LOG_STORIES = [
  {
    title: 'The keeper before me',
    text: 'The keeper before me wrote one line in the log every evening for thirty years. Most of them say “Light lit.” A few say “Light lit. Hard day.” One says only “Lit it anyway.” I think about that one more than the others.',
  },
  {
    title: 'The woman with the kite',
    text: 'A woman came up here every week with a kite she never flew. She said she was waiting for the right wind. One day I asked what the right wind felt like. She said she did not know yet, and that not knowing was allowed. She is still coming. The kite has new ribbons.',
  },
  {
    title: 'Two brothers',
    text: 'Two brothers sat on the bench for an hour without a word. When they stood up, the younger one said, “Good talk.” The older one laughed so hard he had to sit down again. Some company does not need sentences.',
  },
];

/** The quiet writing room in the lighthouse, and the player's own memory collection. */
export function WritingRoom({ onClose }: PanelProps) {
  const [tab, setTab] = useState<Tab>('desk');
  const [deleting, setDeleting] = useState<JournalEntry | null>(null);
  const push = useUiStore((s) => s.push);
  const entries = useJournalStore((s) => s.entries);
  const remove = useJournalStore((s) => s.remove);
  const collection = entries.filter((e) => e.kind !== 'journal' && e.kind !== 'feelings');

  return (
    <Modal title="The lighthouse writing room" onClose={onClose} wide closeLabel="Leave">
      <p className="muted">A desk, a lamp, and a window full of sea. Whatever you make here is for you. This room is open to everyone, always.</p>
      <Tabs
        label="Writing room" value={tab} onChange={setTab}
        tabs={[{ id: 'desk', label: 'The desk' }, { id: 'collection', label: `My collection (${collection.length})` }, { id: 'log', label: 'Stories in the log' }]}
      />

      {tab === 'desk' && (
        <div className="stack">
          {DESK.map((id) => (
            <button key={id} type="button" className="btn btn-left btn-wide" onClick={() => push({ type: 'activity', activityId: id })}>
              <span className="grow"><strong>{ACTIVITIES[id].title}</strong><br /><span className="small muted">{ACTIVITIES[id].intro}</span></span>
            </button>
          ))}
        </div>
      )}

      {tab === 'collection' && (
        <div>
          {collection.length === 0 && <p className="muted">Letters, lists, stories and paintings you choose to keep will gather here.</p>}
          {collection.map((e) => (
            <article key={e.id} className="card">
              <div className="row row-between">
                <strong>{e.title || JOURNAL_KIND_LABELS[e.kind]}</strong>
                <span className="small muted">{new Date(e.createdAt).toLocaleDateString()} · {JOURNAL_KIND_LABELS[e.kind]}</span>
              </div>
              {e.kind === 'painting' && e.pixels ? <div style={{ marginTop: '0.5rem' }}><PaintingView pixels={e.pixels} /></div> : <p style={{ whiteSpace: 'pre-wrap', margin: '0.4rem 0' }}>{e.text}</p>}
              <div className="row row-end"><button type="button" className="btn" onClick={() => setDeleting(e)}>Delete</button></div>
            </article>
          ))}
        </div>
      )}

      {tab === 'log' && LOG_STORIES.map((s) => (
        <article key={s.title} className="card">
          <h3>{s.title}</h3>
          <p style={{ marginBottom: 0 }}>{s.text}</p>
        </article>
      ))}

      {deleting && (
        <ConfirmDialog
          title="Delete this?" confirmLabel="Delete it" cancelLabel="Keep it"
          onCancel={() => setDeleting(null)}
          onConfirm={() => { void remove(deleting.id); setDeleting(null); }}
        >
          <p>“{deleting.title || JOURNAL_KIND_LABELS[deleting.kind]}” will be removed from this device. This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </Modal>
  );
}
