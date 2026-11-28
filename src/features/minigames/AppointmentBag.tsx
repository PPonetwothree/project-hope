import { useMemo, useState } from 'react';
import { APPOINTMENT_STEPS, BAG_ITEMS } from '@/data/minigames/content';
import { byLevel, shuffle, type ActivityProps } from './shared';

/**
 * The Appointment Bag — sequencing and planning. Pack what seems useful, then (on fuller levels)
 * put the day in an order that makes sense. No choice is marked wrong.
 */
export function AppointmentBag({ difficulty, onDone }: ActivityProps) {
  const [stage, setStage] = useState<'pack' | 'order' | 'compare'>('pack');
  const [packed, setPacked] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const steps = useMemo(() => byLevel(difficulty, [], APPOINTMENT_STEPS.slice(1), APPOINTMENT_STEPS), [difficulty]);
  const [order, setOrder] = useState<string[]>(() => shuffle(steps));

  const toggle = (id: string) => {
    setPacked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    setLast(id);
  };
  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
  };
  const end = () => onDone('Bag packed. Your own clinic may tell you what to bring — their advice comes first.');
  const lastItem = BAG_ITEMS.find((b) => b.id === last);

  if (stage === 'pack') {
    return (
      <div>
        <p>The picnic table is covered in things. Choose whatever you would put in a bag for a hospital visit.</p>
        <div className="tile-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))' }}>
          {BAG_ITEMS.map((b) => (
            <button key={b.id} type="button" className={`tile${packed.includes(b.id) ? ' is-on' : ''}`} aria-pressed={packed.includes(b.id)} onClick={() => toggle(b.id)}>
              <span>{packed.includes(b.id) ? '✓ ' : ''}{b.label}</span>
            </button>
          ))}
        </div>
        <p role="status" className="note" style={{ marginTop: '0.8rem', minHeight: '2.8rem' }}>
          {lastItem ? `${lastItem.label}: ${lastItem.note}` : 'Tap an item to put it in, and again to take it out.'}
        </p>
        <div className="row row-between">
          <span className="muted">In the bag: {packed.length}</span>
          <button type="button" className="btn btn-primary" onClick={() => (steps.length ? setStage('order') : end())}>
            {steps.length ? 'The bag is ready — what next?' : 'The bag is ready'}
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'order') {
    return (
      <div>
        <p>Here are some parts of an appointment day. Put them in an order that makes sense to you, using the arrows.</p>
        <ol className="order-list">
          {order.map((step, i) => (
            <li key={step}>
              <span className="n" aria-hidden="true">{i + 1}</span>
              <span className="grow">{step}</span>
              <button type="button" className="btn" disabled={i === 0} aria-label={`Move “${step}” earlier`} onClick={() => move(i, -1)}>▲</button>
              <button type="button" className="btn" disabled={i === order.length - 1} aria-label={`Move “${step}” later`} onClick={() => move(i, 1)}>▼</button>
            </li>
          ))}
        </ol>
        <div className="row row-end">
          <button type="button" className="btn btn-primary" onClick={() => setStage('compare')}>This order works for me</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p>There is more than one sensible order — yours is yours. For comparison, here is one that many people use:</p>
      <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="muted">Some people add things of their own: arranging a lift, telling a friend, planning something pleasant for afterwards.</p>
      <div className="row row-end">
        <button type="button" className="btn" onClick={() => setStage('order')}>Change my order</button>
        <button type="button" className="btn btn-primary" onClick={end}>Finish</button>
      </div>
    </div>
  );
}
