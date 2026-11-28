import { useMemo, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import type { SortSet } from '@/data/minigames/content';
import { byLevel, listWords, type ActivityProps } from './shared';

/**
 * A reusable sorting activity (the Support Map, and Wren's seed packets).
 * It is tap-to-place rather than drag-and-drop, so it works the same with a keyboard, a mouse,
 * a touch screen or a switch. An unexpected answer is treated as a point of view, not a mistake.
 */
export function makeSorter(set: SortSet, done: string) {
  return function Sorter({ difficulty, onDone }: ActivityProps) {
    const items = useMemo(() => set.items.slice(0, byLevel(difficulty, 5, 6, set.items.length)), [difficulty]);
    const [index, setIndex] = useState(0);
    const [picked, setPicked] = useState<string | null>(null);
    const label = (id: string) => set.categories.find((c) => c.id === id)?.label ?? id;

    if (index >= items.length) {
      return (
        <div className="stack">
          <p style={{ fontSize: '1.08rem' }}>{set.closing}</p>
          <div className="row row-end"><button type="button" className="btn btn-primary" onClick={() => onDone(done)}>Finish</button></div>
        </div>
      );
    }

    const item = items[index];
    const fits = picked !== null && item.accept.includes(picked);
    const others = item.accept.filter((a) => a !== picked).map(label);

    return (
      <div>
        <p className="muted">{index + 1} of {items.length}</p>
        <div className="card center" style={{ fontSize: '1.15rem', padding: '1.1rem' }}>
          {item.art && <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.4rem' }}><PixelIcon art={item.art} size={3} /></div>}
          {item.label}
        </div>

        {picked === null ? (
          <>
            <p style={{ marginTop: '0.8rem' }}>Where would you put this?</p>
            <div className="row">
              {set.categories.map((c) => (
                <button key={c.id} type="button" className="btn" onClick={() => setPicked(c.id)}>{c.label}</button>
              ))}
            </div>
          </>
        ) : (
          <div role="status" style={{ marginTop: '0.8rem' }}>
            <p>
              {fits
                ? `Yes — that fits under ${label(picked)}.${others.length ? ` It could sit under ${listWords(others)} too.` : ''}`
                : `That is one way of seeing it. Many people would put it under ${label(item.accept[0])}.`}
            </p>
            <div className="row row-end">
              <button type="button" className="btn btn-primary" onClick={() => { setIndex(index + 1); setPicked(null); }}>
                {index + 1 >= items.length ? 'See them all together' : 'Next'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };
}
