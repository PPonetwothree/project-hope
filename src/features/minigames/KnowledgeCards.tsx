import { useMemo, useState } from 'react';
import { visibleMythFacts } from '@/data/educational-content';
import { SAMPLE_LABEL, isSample } from '@/services/content-validation/contentGate';
import { byLevel, shuffle, type ActivityProps } from './shared';

/**
 * The Knowledge Cards — cancer awareness. A statement, then "myth", "fact" or "not sure".
 * No score is kept and no answer is called wrong. Cards come through the clinical content gate.
 */
export function KnowledgeCards({ difficulty, onDone }: ActivityProps) {
  const count = byLevel(difficulty, 4, 6, 8);
  const cards = useMemo(() => shuffle(visibleMythFacts()).slice(0, count), [count]);
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<'myth' | 'fact' | 'unsure' | null>(null);

  if (cards.length === 0) {
    return (
      <div className="stack">
        <p>The cards are away being checked by a clinical reviewer. They will be back on the table once they are approved.</p>
        <div><button type="button" className="btn btn-primary" onClick={() => onDone('Thank you for looking.')}>Finish</button></div>
      </div>
    );
  }

  const card = cards[index];
  const truth = card.isFact ? 'fact' : 'myth';
  const next = () => {
    if (index + 1 >= cards.length) onDone('That is the whole hand. Thank you for thinking these through.');
    else { setIndex(index + 1); setGuess(null); }
  };

  return (
    <div>
      <p className="muted">Card {index + 1} of {cards.length}</p>
      <div className="card" style={{ fontSize: '1.2rem', textAlign: 'center', padding: '1.4rem 1rem' }}>“{card.statement}”</div>

      {guess === null ? (
        <div className="row" style={{ justifyContent: 'center', marginTop: '0.9rem' }}>
          <button type="button" className="btn" onClick={() => setGuess('myth')}>I think it’s a myth</button>
          <button type="button" className="btn" onClick={() => setGuess('fact')}>I think it’s a fact</button>
          <button type="button" className="btn" onClick={() => setGuess('unsure')}>Not sure</button>
        </div>
      ) : (
        <div role="status" style={{ marginTop: '0.9rem' }}>
          <p>
            <strong>This one is a {truth}.</strong>{' '}
            {guess === 'unsure' ? 'Not being sure is a perfectly good place to start.' : guess === truth ? 'That is how it is usually understood, too.' : 'A lot of people have heard it the other way round.'}
          </p>
          <p>{card.explanation}</p>
          {isSample(card) && <p><span className="badge">{SAMPLE_LABEL}</span></p>}
          <div className="row row-end">
            <button type="button" className="btn btn-primary" onClick={next}>{index + 1 >= cards.length ? 'Finish' : 'Next card'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
