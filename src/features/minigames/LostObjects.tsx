import { useMemo, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { LOST_CLUTTER, LOST_TARGETS } from '@/data/minigames/content';
import { byLevel, shuffle, type ActivityProps } from './shared';

interface Thing {
  art: string;
  name: string;
  target: boolean;
  left: number;
  top: number;
}

/** The Lost Objects — observation. Find the listed things among everything else on the shore. */
export function LostObjects({ difficulty, onDone }: ActivityProps) {
  const targetCount = byLevel(difficulty, 3, 5, 7);
  const clutterCount = byLevel(difficulty, 6, 9, 12);
  const things = useMemo<Thing[]>(() => {
    const targets = shuffle(LOST_TARGETS).slice(0, targetCount).map((t) => ({ ...t, target: true }));
    const clutter = Array.from({ length: clutterCount }, (_, i) => ({ ...LOST_CLUTTER[i % LOST_CLUTTER.length], target: false }));
    const cells = shuffle(Array.from({ length: 24 }, (_, i) => i));
    return shuffle([...targets, ...clutter]).map((t, i) => {
      const cell = cells[i % cells.length];
      return {
        ...t,
        left: 3 + (cell % 6) * 16 + Math.random() * 5,
        top: 22 + Math.floor(cell / 6) * 18 + Math.random() * 5,
      };
    });
  }, [targetCount, clutterCount]);

  const targets = things.filter((t) => t.target);
  const [found, setFound] = useState<string[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [note, setNote] = useState('Have a look along the tideline.');

  const tap = (t: Thing) => {
    if (!t.target) {
      setNote(`${t.name}. Nice, but not on the list.`);
      return;
    }
    if (found.includes(t.art)) return;
    const now = [...found, t.art];
    setFound(now);
    setHint(null);
    setNote(`Found: ${t.name}.`);
    if (now.length === targets.length) onDone('Everything on the list is found. The tide can have the rest.');
  };

  return (
    <div>
      <div className="row" style={{ marginBottom: '0.6rem' }} aria-label="Things to find">
        <strong>Find:</strong>
        {targets.map((t) => (
          <span key={t.art} className={`badge ${found.includes(t.art) ? 'ok' : 'plain'}`}>
            {found.includes(t.art) ? '✓ ' : ''}{t.name}
          </span>
        ))}
      </div>
      <div className="shore">
        {things.map((t, i) => {
          const isFound = t.target && found.includes(t.art);
          return (
            <button
              key={i} type="button"
              className={`thing${isFound ? ' found' : ''}${hint === t.art && t.target ? ' is-hint' : ''}`}
              style={{ left: `${t.left}%`, top: `${t.top}%` }}
              aria-label={isFound ? `${t.name}, found` : t.name}
              disabled={isFound}
              onClick={() => tap(t)}
            >
              <PixelIcon art={t.art} size={2} />
            </button>
          );
        })}
      </div>
      <div className="row row-between" style={{ marginTop: '0.7rem' }}>
        <p role="status" style={{ margin: 0 }}>{note}</p>
        <button
          type="button" className="btn"
          onClick={() => {
            const next = targets.find((t) => !found.includes(t.art));
            if (next) { setHint(next.art); setNote(`A hint: look for the dotted outline around the ${next.name.toLowerCase()}.`); }
          }}
        >
          Give me a hint
        </button>
      </div>
    </div>
  );
}
