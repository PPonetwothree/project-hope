import { useState } from 'react';
import { Check, SupportLink } from '@/components/forms/Controls';
import type { WritingConfig } from '@/data/minigames/content';
import type { ActivityProps } from '@/features/minigames/shared';
import { useJournalStore } from '@/state/journalStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

/**
 * One component for every small writing activity (Kindness Post, a letter, a list of things you
 * enjoy…). Ready-made lines are always offered, so nobody has to disclose anything to take part,
 * and finishing with an empty page is as welcome as finishing with a full one.
 */
export function makeWritingActivity(config: WritingConfig) {
  return function WritingActivity({ onDone }: ActivityProps) {
    const [text, setText] = useState('');
    const [keep, setKeep] = useState(config.kind !== 'note');
    const save = useJournalStore((s) => s.save);
    const shared = useSettingsStore((s) => s.sharedDevice);
    const push = useUiStore((s) => s.push);

    const add = (line: string) => setText((t) => (t.trim() ? `${t.trimEnd()}\n${line}` : line));
    const finish = async () => {
      if (keep && text.trim()) await save({ kind: config.kind, title: config.title, text: text.trim(), prompt: config.prompt });
      onDone(config.done);
    };

    return (
      <div>
        <p style={{ fontSize: '1.08rem' }}>{config.prompt}</p>
        <div className="field">
          <label htmlFor="writing-text">{config.title}</label>
          <textarea id="writing-text" value={text} maxLength={8000} placeholder={config.placeholder} onChange={(e) => setText(e.target.value)} />
        </div>
        <p className="small muted" style={{ marginBottom: '0.3rem' }}>Or borrow a line someone else left here:</p>
        <div className="stack" style={{ marginBottom: '0.6rem' }}>
          {config.suggestions.map((s) => (
            <button key={s} type="button" className="btn btn-left" onClick={() => add(s)}>+ {s}</button>
          ))}
        </div>
        <Check checked={keep} onChange={setKeep}>Keep a copy in my private journal</Check>
        {shared && keep && <p className="note small">Reminder: other people use this device, and may be able to read what is kept here.</p>}
        <div className="row row-between" style={{ marginTop: '0.6rem' }}>
          <SupportLink onOpen={() => push({ type: 'panel', panel: 'support' })} />
          <button type="button" className="btn btn-primary" onClick={() => void finish()}>
            {text.trim() ? 'Finish' : 'Finish without writing'}
          </button>
        </div>
      </div>
    );
  };
}
