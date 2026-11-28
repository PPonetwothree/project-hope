import { useMemo, useState } from 'react';
import { PixelIcon } from '@/components/PixelIcon';
import { FLOWER_ART, FLOWER_NAMES } from '@/data/minigames/content';
import type { Difficulty } from '@/types/quest';
import { byLevel, listWords, shuffle, type ActivityProps } from './shared';

const PATTERNS: Record<Difficulty, number[][]> = {
  gentle: [[0, 1]],
  standard: [[0, 1, 2], [0, 0, 1], [0, 1, 1]],
  fuller: [[0, 1, 0, 2], [0, 0, 1, 1], [0, 1, 2, 1]],
};

interface Round {
  shown: string[];
  answer: string;
  options: string[];
  unit: string[];
}

function makeRound(difficulty: Difficulty): Round {
  const pattern = shuffle(PATTERNS[difficulty])[0];
  const flowers = shuffle(FLOWER_ART).slice(0, 3);
  const length = pattern.length * 2 + Math.floor(Math.random() * pattern.length);
  const at = (i: number) => flowers[pattern[i % pattern.length]];
  return {
    shown: Array.from({ length }, (_, i) => at(i)),
    answer: at(length),
    options: shuffle(flowers),
    unit: pattern.map((p) => flowers[p]),
  };
}

/** Flower Match — pattern recognition. Wren's rows repeat; which flower comes next? */
export function FlowerMatch({ difficulty, onDone }: ActivityProps) {
  const total = byLevel(difficulty, 3, 4, 5);
  const rounds = useMemo(() => Array.from({ length: total }, () => makeRound(difficulty)), [difficulty, total]);
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<'ask' | 'right' | 'look'>('ask');
  const round = rounds[index];

  const pick = (art: string) => setState(art === round.answer ? 'right' : 'look');
  const next = () => {
    if (index + 1 >= total) onDone('The rows are planted. Wren says thank you — and so do the bees.');
    else { setIndex(index + 1); setState('ask'); }
  };

  return (
    <div>
      <p className="muted">Row {index + 1} of {total}. Which flower comes next?</p>
      <div className="sequence" role="img" aria-label={`The row so far: ${round.shown.map((a) => FLOWER_NAMES[a]).join(', ')}, then a gap.`}>
        {round.shown.map((art, i) => <div key={i} className="slot"><PixelIcon art={art} size={2.4} /></div>)}
        <div className="slot ask" aria-hidden="true">{state === 'right' ? <PixelIcon art={round.answer} size={2.4} /> : '?'}</div>
      </div>

      {state !== 'right' && (
        <div className="tile-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(5rem, 7rem))' }}>
          {round.options.map((art) => (
            <button key={art} type="button" className="tile" onClick={() => pick(art)}>
              <PixelIcon art={art} size={2.6} />
              <span className="small">{FLOWER_NAMES[art]}</span>
            </button>
          ))}
        </div>
      )}

      <div role="status" style={{ marginTop: '0.8rem' }}>
        {state === 'right' && (
          <div className="stack">
            <p>Yes — {FLOWER_NAMES[round.answer]} comes next.</p>
            <div><button type="button" className="btn btn-primary" onClick={next}>{index + 1 >= total ? 'Finish' : 'Next row'}</button></div>
          </div>
        )}
        {state === 'look' && (
          <p className="note">
            Let’s look at it together. The row repeats: {listWords(round.unit.map((a) => FLOWER_NAMES[a]))}, then starts again. Have another look — there is no rush.
          </p>
        )}
      </div>
    </div>
  );
}
