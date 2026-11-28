import { useState } from 'react';
import { ConfirmDialog, Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Choice, SupportLink, Tabs } from '@/components/forms/Controls';
import { FICTION_PROMPTS, QUIET_PROMPTS } from '@/data/minigames/content';
import { PaintingView } from '@/features/creative/PixelPainter';
import { EmotionGrid, emotionLabels } from '@/features/minigames/shared';
import { useJournalStore } from '@/state/journalStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import { JOURNAL_KIND_LABELS, type JournalEntry } from '@/types/journal';

type Mode = 'free' | 'prompt' | 'fiction';
type Tab = 'write' | 'entries' | 'sit';

const fmt = (ms: number) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * THE QUIET CORNER — an optional private space.
 * Nothing written here is read, analysed, scored or sent anywhere. Every part can be skipped,
 * and "choose not to answer anything" is a first-class option with its own tab.
 */
export function QuietCorner({ onClose }: PanelProps) {
  const entries = useJournalStore((s) => s.entries);
  const save = useJournalStore((s) => s.save);
  const remove = useJournalStore((s) => s.remove);
  const shared = useSettingsStore((s) => s.sharedDevice);
  const sessionOnly = useSettingsStore((s) => s.sessionOnlyJournal);
  const push = useUiStore((s) => s.push);
  const toast = useUiStore((s) => s.toast);

  const [tab, setTab] = useState<Tab>('write');
  const [mode, setMode] = useState<Mode>('free');
  const [promptIndex, setPromptIndex] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [emotions, setEmotions] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<JournalEntry | null>(null);

  const prompts = mode === 'fiction' ? FICTION_PROMPTS : QUIET_PROMPTS;
  const prompt = mode === 'free' ? null : prompts[promptIndex % prompts.length];
  const hasContent = text.trim().length > 0 || emotions.length > 0;

  const clear = () => { setEditing(null); setTitle(''); setText(''); setEmotions([]); };

  const submit = async () => {
    if (!hasContent) return;
    const kind = editing ? entries.find((e) => e.id === editing)?.kind ?? 'journal'
      : mode === 'fiction' ? 'story' : text.trim() ? 'journal' : 'feelings';
    await save({ id: editing ?? undefined, kind, title: title.trim(), text: text.trim(), emotions: emotionLabels(emotions), prompt });
    toast(sessionOnly ? 'Kept until you close the game.' : 'Saved privately on this device.');
    clear();
    setTab('entries');
  };

  const edit = (e: JournalEntry) => {
    setEditing(e.id);
    setTitle(e.title);
    setText(e.text);
    setEmotions([]);
    setMode('free');
    setTab('write');
  };

  return (
    <Modal
      title="The Quiet Corner" onClose={onClose} wide closeLabel="Leave"
      footer={
        <div className="row row-between">
          <span className="small muted">Private. Stored only on this device. Never read or analysed by anyone or anything.</span>
          <SupportLink onOpen={() => push({ type: 'panel', panel: 'support' })} />
        </div>
      }
    >
      {shared && (
        <p className="note small">
          Other people use this device. {sessionOnly
            ? 'New entries will be kept only until you close the game.'
            : 'Anyone who opens this browser could read what is saved here. You can change this in Settings.'}
        </p>
      )}
      <Tabs
        label="Quiet Corner" value={tab} onChange={setTab}
        tabs={[{ id: 'write', label: editing ? 'Editing an entry' : 'Write' }, { id: 'entries', label: `My entries (${entries.length})` }, { id: 'sit', label: 'Just sit' }]}
      />

      {tab === 'write' && (
        <div>
          {!editing && (
            <Choice
              label="What would you like to do?"
              value={mode}
              options={[{ value: 'free', label: 'Write freely' }, { value: 'prompt', label: 'Answer a gentle question' }, { value: 'fiction', label: 'Write a made-up story' }]}
              onChange={(m) => { setMode(m); setPromptIndex(0); }}
            />
          )}
          {prompt && (
            <div className="card" style={{ marginBottom: '0.8rem' }}>
              <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{prompt}</p>
              <button type="button" className="btn btn-quiet small" onClick={() => setPromptIndex((i) => i + 1)}>A different one, please</button>
            </div>
          )}

          <div className="field">
            <label htmlFor="journal-title">Title (optional)</label>
            <input id="journal-title" type="text" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="journal-text">{mode === 'fiction' ? 'Your story' : 'Your words'}</label>
            <span className="hint">Write as much or as little as you like. There is nothing you are supposed to say.</span>
            <textarea id="journal-text" maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} />
          </div>

          {mode !== 'fiction' && !editing && (
            <details style={{ marginBottom: '0.8rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: '2.75rem', display: 'flex', alignItems: 'center' }}>Add feelings from the palette (optional)</summary>
              <EmotionGrid
                label="Feelings" selected={emotions}
                onToggle={(id) => setEmotions((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))}
              />
            </details>
          )}

          <div className="row row-end">
            {(hasContent || editing) && <button type="button" className="btn" onClick={clear}>{editing ? 'Stop editing' : 'Clear without saving'}</button>}
            <button type="button" className="btn btn-primary" disabled={!hasContent} onClick={() => void submit()}>{editing ? 'Save changes' : 'Save'}</button>
          </div>
        </div>
      )}

      {tab === 'entries' && (
        <div>
          {entries.length === 0 && <p className="muted">Nothing here yet. That is perfectly alright.</p>}
          {entries.map((e) => (
            <article key={e.id} className="card">
              <div className="row row-between">
                <strong>{e.title || JOURNAL_KIND_LABELS[e.kind]}</strong>
                <span className="small muted">{fmt(e.createdAt)} · {JOURNAL_KIND_LABELS[e.kind]}</span>
              </div>
              {e.prompt && <p className="small muted" style={{ margin: '0.3rem 0' }}>{e.prompt}</p>}
              {e.emotions.length > 0 && (
                <p className="row" style={{ gap: '0.3rem', margin: '0.4rem 0' }}>{e.emotions.map((m) => <span key={m} className="badge plain">{m}</span>)}</p>
              )}
              {e.kind === 'painting' && e.pixels ? <PaintingView pixels={e.pixels} /> : e.text && <p style={{ whiteSpace: 'pre-wrap', margin: '0.4rem 0' }}>{e.text}</p>}
              <div className="row row-end">
                {e.kind !== 'painting' && <button type="button" className="btn" onClick={() => edit(e)}>Edit</button>}
                <button type="button" className="btn" onClick={() => setDeleting(e)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'sit' && (
        <div className="center" style={{ padding: '2rem 1rem' }}>
          <p style={{ fontSize: '1.15rem' }}>You do not have to write anything.</p>
          <p className="muted">The willow moves a little. The river goes by. You can stay here as long as you like, and leave whenever you are ready.</p>
          <button type="button" className="btn" onClick={onClose}>Leave the Quiet Corner</button>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this entry?" confirmLabel="Delete it" cancelLabel="Keep it"
          onCancel={() => setDeleting(null)}
          onConfirm={() => { void remove(deleting.id); setDeleting(null); toast('Entry deleted.'); }}
        >
          <p>“{deleting.title || JOURNAL_KIND_LABELS[deleting.kind]}” from {fmt(deleting.createdAt)} will be removed from this device. This cannot be undone.</p>
        </ConfirmDialog>
      )}
    </Modal>
  );
}
