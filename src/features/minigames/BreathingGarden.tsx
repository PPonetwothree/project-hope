import { useEffect, useState } from 'react';
import { Choice } from '@/components/forms/Controls';
import { useSettingsStore } from '@/state/settingsStore';
import type { ActivityProps } from './shared';

const PACES = [
  { value: 12, label: 'Slower' },
  { value: 10, label: 'Medium' },
  { value: 8, label: 'A little quicker' },
];

/**
 * The Gentle Breathing Garden — optional guided relaxation.
 * No breath-holding, no instruction to breathe deeply, no medical claims, and a way to stop that is
 * always on screen. With motion reduced the flower stays still and the activity becomes simple noticing.
 */
export function BreathingGarden({ onDone }: ActivityProps) {
  const reduced = useSettingsStore((s) => s.reducedMotion);
  const [running, setRunning] = useState(false);
  const [pace, setPace] = useState(10);
  const [word, setWord] = useState('');

  useEffect(() => {
    if (!running || reduced) {
      setWord('');
      return;
    }
    const started = performance.now();
    const tick = () => {
      const phase = ((performance.now() - started) / 1000 / pace) % 1;
      setWord(phase < 0.5 ? 'the flower opens… breathing in, if you like' : 'the flower closes… breathing out');
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [running, pace, reduced]);

  return (
    <div>
      <p>
        A flower by the pond opens and closes. You can breathe along with it, or just watch it.
        Breathe in whatever way is comfortable — there is no need to breathe deeply or hold your breath,
        and you can go back to your natural breathing at any moment.
      </p>
      <div className="breath-stage">
        <div
          className={`breath-flower${running && !reduced ? ' go' : ''}`}
          style={{ ['--breath' as string]: `${pace}s` }}
          role="img" aria-label="A pink flower"
        />
        <div className="breath-word" aria-hidden="true">{word}</div>
      </div>
      {reduced && (
        <p className="note">
          Motion is reduced in your settings, so the flower stays still. You might simply notice your breath as it is, without changing it — or rest your eyes on the flower for a while.
        </p>
      )}
      {!reduced && (
        <Choice label="Pace of the flower" value={pace} options={PACES} onChange={setPace} />
      )}
      <div className="row">
        {!reduced && (
          <button type="button" className="btn" onClick={() => setRunning((r) => !r)}>
            {running ? 'Stop the flower' : 'Start the flower'}
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={() => { setRunning(false); onDone('The pond is still. Thank you for sitting a while.'); }}>
          I’m finished
        </button>
      </div>
      <p className="small muted" style={{ marginTop: '0.7rem' }}>
        If you feel dizzy, uncomfortable or unsettled, stop and breathe normally. This is a quiet moment, not a treatment.
      </p>
    </div>
  );
}
