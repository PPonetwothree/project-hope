import { useMemo, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { MEMORY_ART, MEMORY_NAMES } from '@/data/minigames/content';
import { byLevel, shuffle, type ActivityProps } from './shared';

/**
 * Memory Garden — an optional memory activity. Two upturned pots are lifted at a time.
 * Nothing flips back on a timer: the pair stays visible until the player chooses the next pot.
 */
export function MemoryGarden({ difficulty, onDone }: ActivityProps) {
  const pairs = byLevel(difficulty, 3, 6, 8);
  const cards = useMemo(() => {
    const arts = shuffle(MEMORY_ART).slice(0, pairs);
    return shuffle([...arts, ...arts]);
  }, [pairs]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [peek, setPeek] = useState(false);
  const [note, setNote] = useState('Lift any pot to begin.');

  const lift = (i: number) => {
    if (matched.includes(cards[i]) || open.includes(i)) return;
    if (open.length !== 1) {
      setOpen([i]);
      setNote(`${MEMORY_NAMES[cards[i]]}. Now lift another.`);
      return;
    }
    const first = open[0];
    setOpen([first, i]);
    if (cards[first] === cards[i]) {
      const now = [...matched, cards[i]];
      setMatched(now);
      setNote(`A pair of ${MEMORY_NAMES[cards[i]]}.`);
      if (now.length === pairs) onDone('Every seedling has found its twin.');
    } else {
      setNote(`${MEMORY_NAMES[cards[i]]} — not a pair this time. They stay up until you lift another pot.`);
    }
  };

  const cols = pairs <= 3 ? 3 : 4;
  return (
    <div>
      <div className="row row-between" style={{ marginBottom: '0.6rem' }}>
        <span className="muted">Pairs found: {matched.length} of {pairs}</span>
        <button type="button" className="btn" aria-pressed={peek} onClick={() => setPeek((p) => !p)}>
          {peek ? 'Cover them again' : 'Peek at all of them'}
        </button>
      </div>
      <div className="tile-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(3.6rem, 5rem))` }}>
        {cards.map((art, i) => {
          const done = matched.includes(art);
          const up = done || peek || open.includes(i);
          return (
            <button
              key={i} type="button"
              className={`tile${up ? '' : ' face-down'}${done ? ' is-done' : ''}`}
              style={{ aspectRatio: '1' }}
              aria-label={up ? `Pot ${i + 1}: ${MEMORY_NAMES[art]}${done ? ', paired' : ''}` : `Pot ${i + 1}, upturned`}
              onClick={() => lift(i)}
            >
              {up && <PixelIcon art={art} size={2.4} />}
            </button>
          );
        })}
      </div>
      <p role="status" style={{ marginTop: '0.8rem' }}>{note}</p>
    </div>
  );
}
