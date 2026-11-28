import { useEffect, useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Tabs } from '@/components/forms/Controls';
import { PixelIcon } from '@/components/PixelIcon';
import { GROUNDING_STEPS, OBSERVE_STEPS } from '@/data/minigames/content';
import { MAPS } from '@/data/world/maps';
import { BreathingGarden } from '@/features/minigames/BreathingGarden';
import { AMBIENCE_CAPTIONS, audio, type Soundscape } from '@/game/systems/AudioSystem';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

type Tab = 'breathing' | 'sounds' | 'grounding' | 'looking';

const SOUNDS: { id: Soundscape; label: string }[] = [
  { id: 'rain', label: 'Rain on the glass' },
  { id: 'ocean', label: 'The sea' },
  { id: 'forest', label: 'The forest' },
];

function Steps({ steps, intro }: { steps: string[]; intro: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <p>{intro}</p>
      <div className="card" style={{ fontSize: '1.15rem', minHeight: '6rem' }} role="status">
        <p className="small muted" style={{ marginBottom: '0.3rem' }}>Step {i + 1} of {steps.length}</p>
        {steps[i]}
      </div>
      <div className="row" style={{ marginTop: '0.7rem' }}>
        <button type="button" className="btn" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <button type="button" className="btn btn-primary" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next, when you are ready</button>
        <button type="button" className="btn btn-quiet" onClick={() => setI(0)}>Start over</button>
      </div>
    </div>
  );
}

/**
 * THE RELAXATION ROOM (the greenhouse). Everything is optional and can be stopped instantly by
 * closing the room. No medical claims are made, every sound has a silent, visual alternative,
 * and the breathing activity never asks anyone to hold their breath or breathe deeply.
 */
export function RelaxationRoom({ onClose }: PanelProps) {
  const [tab, setTab] = useState<Tab>('breathing');
  const [sound, setSound] = useState<Soundscape | null>(null);
  const muted = useSettingsStore((s) => s.muted);
  const update = useSettingsStore((s) => s.update);

  // Leaving the room always stops its sounds and puts the world's own ambience back.
  useEffect(() => () => {
    const inGame = useUiStore.getState().screen === 'game';
    audio.setAmbience(inGame ? MAPS[useGameStore.getState().location].ambience : null);
  }, []);

  const play = (id: Soundscape | null) => {
    setSound(id);
    audio.unlock();
    audio.setAmbience(id);
  };

  return (
    <Modal title="A room for resting" onClose={onClose} wide closeLabel="Stop and leave">
      <p className="muted">
        The greenhouse is warm and nobody needs anything from you here. Try something, try nothing, and leave whenever you like.
        These are quiet moments, not treatments.
      </p>
      <Tabs
        label="Ways to rest" value={tab} onChange={setTab}
        tabs={[{ id: 'breathing', label: 'The breathing flower' }, { id: 'sounds', label: 'Sounds' }, { id: 'grounding', label: 'Noticing what is around you' }, { id: 'looking', label: 'Just looking' }]}
      />

      {tab === 'breathing' && <BreathingGarden difficulty="gentle" simple={false} onDone={onClose} />}

      {tab === 'sounds' && (
        <div>
          <div className="rain-pane" aria-hidden="true">
            <PixelIcon art="plant_pot" size={4} /><PixelIcon art="sunflower" size={5} /><PixelIcon art="lavender" size={3.4} /><PixelIcon art="plant_pot" size={4.6} /><PixelIcon art="tulip" size={3.4} />
          </div>
          {muted && (
            <p className="note">
              Sound is switched off, so these will be silent.{' '}
              <button type="button" className="btn" onClick={() => { update({ muted: false }); audio.unlock(); }}>Turn sound on</button>
            </p>
          )}
          <div className="row" role="group" aria-label="Soundscapes">
            {SOUNDS.map((s) => (
              <button key={s.id} type="button" className={`btn${sound === s.id ? ' is-on' : ''}`} aria-pressed={sound === s.id} onClick={() => play(sound === s.id ? null : s.id)}>{s.label}</button>
            ))}
            <button type="button" className="btn" onClick={() => play(null)}>Silence</button>
          </div>
          <p role="status" style={{ marginTop: '0.8rem' }}>
            {sound ? `Now playing: ${AMBIENCE_CAPTIONS[sound].toLowerCase()}.` : 'Nothing is playing.'}
          </p>
          <p className="small muted">
            Prefer quiet, or cannot use sound? Picture it instead: {sound ? AMBIENCE_CAPTIONS[sound].toLowerCase() : 'rain tapping on the greenhouse roof, the smell of warm soil'}.
            The picture above works without any sound at all.
          </p>
        </div>
      )}

      {tab === 'grounding' && (
        <Steps
          steps={GROUNDING_STEPS}
          intro="A simple way to notice where you are, one sense at a time. Go at your own pace, skip any step, and stop whenever you wish. If a step does not suit you, move on."
        />
      )}

      {tab === 'looking' && (
        <div>
          <div className="rain-pane" role="img" aria-label="Potted plants and flowers on a greenhouse shelf">
            <PixelIcon art="lavender" size={3.4} /><PixelIcon art="plant_pot" size={4.6} /><PixelIcon art="flower_pink" size={3.2} /><PixelIcon art="sunflower" size={5} /><PixelIcon art="plant_pot" size={4} />
          </div>
          <Steps steps={OBSERVE_STEPS} intro="No sound, no movement, nothing to do with breathing. Only looking." />
        </div>
      )}
    </Modal>
  );
}
