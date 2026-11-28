import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { Choice, Slider, Switch } from '@/components/forms/Controls';
import { audio } from '@/game/systems/AudioSystem';
import { useSettingsStore } from '@/state/settingsStore';

export function Settings({ onClose }: PanelProps) {
  const s = useSettingsStore();

  return (
    <Modal title="Settings and accessibility" onClose={onClose} wide>
      <h3>Reading and seeing</h3>
      <Choice
        label="Text size"
        value={s.fontScale}
        options={[{ value: 1, label: 'Standard' }, { value: 1.15, label: 'Large' }, { value: 1.3, label: 'Larger' }, { value: 1.5, label: 'Largest' }]}
        onChange={(fontScale) => s.update({ fontScale })}
      />
      <Switch label="High contrast" hint="Black background, white text, bright outlines." checked={s.highContrast} onChange={(highContrast) => s.update({ highContrast })} />
      <Switch label="Reduce motion" hint="Stops animation, fades and the shimmering water." checked={s.reducedMotion} onChange={(reducedMotion) => s.update({ reducedMotion })} />
      <Switch label="Simple language" hint="Shorter sentences where available, and the short version of each lesson first." checked={s.simpleLanguage} onChange={(simpleLanguage) => s.update({ simpleLanguage })} />
      <Switch label="Shorter activities" hint="Activities start on their gentlest, shortest setting." checked={s.shortActivities} onChange={(shortActivities) => s.update({ shortActivities })} />

      <h3 style={{ marginTop: '1.2rem' }}>Sound</h3>
      <p className="small muted">The game is fully playable without sound. Nothing is ever explained by sound alone.</p>
      <Switch label="Sound" hint="Off by default. Sound never starts by itself." checked={!s.muted} onChange={(on) => { s.update({ muted: !on }); audio.unlock(); }} />
      <Slider label="Music" value={s.musicVolume} disabled={s.muted} onChange={(musicVolume) => s.update({ musicVolume })} />
      <Slider label="Ambience (birds, rain, sea)" value={s.ambienceVolume} disabled={s.muted} onChange={(ambienceVolume) => s.update({ ambienceVolume })} />
      <Slider label="Interaction sounds" value={s.sfxVolume} disabled={s.muted} onChange={(sfxVolume) => s.update({ sfxVolume })} />
      <Switch label="Captions for sounds" hint="Shows a short description, such as [gentle rain], when a sound begins." checked={s.captions} onChange={(captions) => s.update({ captions })} />

      <h3 style={{ marginTop: '1.2rem' }}>Controls</h3>
      <Choice
        label="On-screen walking buttons"
        hint="For touch screens, or if a keyboard is uncomfortable. You can also click or tap where you want to go."
        value={s.touchControls}
        options={[{ value: 'auto', label: 'Automatic' }, { value: 'on', label: 'Always show' }, { value: 'off', label: 'Hide' }]}
        onChange={(touchControls) => s.update({ touchControls })}
      />
      <div className="card small">
        <strong>Keyboard</strong>
        <ul style={{ marginBottom: 0 }}>
          <li>Walk: arrow keys, or W A S D</li>
          <li>Use, talk, read: E or Enter</li>
          <li>Pause, or close what is open: Escape</li>
          <li>Move between buttons: Tab and Shift + Tab</li>
        </ul>
      </div>

      <h3 style={{ marginTop: '1.2rem' }}>Privacy on this device</h3>
      <Switch
        label="Other people use this device"
        hint="Adds a reminder wherever you can write, because anyone who opens this browser could read it."
        checked={s.sharedDevice}
        onChange={(sharedDevice) => s.update({ sharedDevice, sessionOnlyJournal: sharedDevice ? s.sessionOnlyJournal : false })}
      />
      {s.sharedDevice && (
        <Switch
          label="Do not keep my journal on this device"
          hint="New journal entries stay only until you close the game. Entries already saved are not affected."
          checked={s.sessionOnlyJournal}
          onChange={(sessionOnlyJournal) => s.update({ sessionOnlyJournal })}
        />
      )}
    </Modal>
  );
}
