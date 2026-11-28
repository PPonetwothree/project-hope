import { useState } from 'react';
import { Switch } from '@/components/forms/Controls';
import { CharacterPreview } from '@/components/PixelIcon';
import { CLOTH, CLOTH_NAMES, HAIR, HAIR_NAMES, SKIN, SKIN_NAMES } from '@/game/art/palette';
import { audio } from '@/game/systems/AudioSystem';
import { loadGame } from '@/services/persistence/saveService';
import { MEDICAL_REMINDER } from '@/services/privacy/safeguarding';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';
import { ACCESSORIES, HAIR_STYLES, type Appearance, type Direction } from '@/types/game';

const STYLE_NAMES: Record<(typeof HAIR_STYLES)[number], string> = {
  short: 'Short hair', long: 'Long hair', curly: 'Curly hair', bun: 'Hair in a bun', none: 'No hair',
  beanie: 'Beanie', headscarf: 'Headscarf', cap: 'Cap', sunhat: 'Sun hat',
};
const ACCESSORY_NAMES: Record<(typeof ACCESSORIES)[number], string> = {
  none: 'None', glasses: 'Glasses', scarf: 'Scarf', flower: 'Flower', star: 'Star badge',
};

function Swatches({ label, colors, names, value, onChange }: {
  label: string; colors: readonly string[]; names: readonly string[]; value: number; onChange: (i: number) => void;
}) {
  return (
    <div className="field" role="radiogroup" aria-label={label}>
      <div className="label">{label}: <span className="muted">{names[value]}</span></div>
      <div className="swatches">
        {colors.map((hex, i) => (
          <button key={hex} type="button" role="radio" aria-checked={value === i} aria-label={names[i]} title={names[i]} className="swatch" style={{ background: hex }} onClick={() => onChange(i)} />
        ))}
      </div>
    </div>
  );
}

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

/** Before the first game: a plain-language note about privacy and what the game is. */
function Welcome({ onContinue, onBack }: { onContinue: () => void; onBack: () => void }) {
  const s = useSettingsStore();
  return (
    <div className="creator">
      <div className="menu-card" style={{ margin: '0 auto', width: 'min(40rem, 100%)' }}>
        <h1>Before you begin</h1>
        <ul>
          <li><strong>This is your world.</strong> Nothing in it is required. You can skip anything, stop any time, and nothing is ever taken away.</li>
          <li><strong>It stays on this device.</strong> There is no account and nothing is sent anywhere. It is not locked or encrypted, so anyone who uses this browser could open it.</li>
          <li><strong>You do not need to share anything real.</strong> Use a nickname. The game never asks about your health.</li>
          <li><strong>It is not medical advice.</strong> {MEDICAL_REMINDER}</li>
        </ul>
        <Switch
          label="Other people use this device"
          hint="Adds a reminder wherever you can write."
          checked={s.sharedDevice}
          onChange={(sharedDevice) => s.update({ sharedDevice, sessionOnlyJournal: sharedDevice ? s.sessionOnlyJournal : false })}
        />
        {s.sharedDevice && (
          <Switch
            label="Do not keep my journal on this device"
            hint="Journal entries will last only until you close the game."
            checked={s.sessionOnlyJournal}
            onChange={(sessionOnlyJournal) => s.update({ sessionOnlyJournal })}
          />
        )}
        <div className="row row-end" style={{ marginTop: '1rem' }}>
          <button type="button" className="btn" onClick={onBack}>Back</button>
          <button type="button" className="btn btn-primary" onClick={() => { s.update({ privacyNoticeSeen: true }); onContinue(); }}>I understand — continue</button>
        </div>
      </div>
    </div>
  );
}

export function CharacterCreator() {
  const game = useGameStore();
  const setScreen = useUiStore((s) => s.setScreen);
  const seen = useSettingsStore((s) => s.privacyNoticeSeen);
  const editing = game.started;
  const [welcome, setWelcome] = useState(!seen && !editing);
  const [nickname, setNickname] = useState(game.profile.nickname);
  const [look, setLook] = useState<Appearance>(game.profile.appearance);
  const [facing, setFacing] = useState<Direction>('down');
  const set = (patch: Partial<Appearance>) => setLook((l) => ({ ...l, ...patch }));

  const back = async () => {
    if (!editing) {
      // Starting a new world was cancelled: bring back the saved one, if there is one.
      const { save } = await loadGame();
      if (save) game.hydrate(save);
    }
    setScreen(editing ? 'game' : 'menu');
  };

  if (welcome) return <Welcome onContinue={() => setWelcome(false)} onBack={() => void back()} />;

  const surprise = () => setLook({
    skin: Math.floor(Math.random() * SKIN.length),
    hairStyle: pick(HAIR_STYLES),
    hairColor: Math.floor(Math.random() * HAIR.length),
    top: Math.floor(Math.random() * CLOTH.length),
    bottom: Math.floor(Math.random() * CLOTH.length),
    accessory: pick(ACCESSORIES),
  });

  const done = () => {
    audio.unlock();
    if (editing) game.setProfile(nickname, look);
    else game.startNewGame(nickname, look);
    setScreen('game');
  };

  return (
    <div className="creator">
      <div className="creator-inner">
        <div className="creator-preview">
          <h1>{editing ? 'Change your look' : 'Who will you be?'}</h1>
          <div className="preview-stage">
            <CharacterPreview appearance={look} direction={facing} size={11} label="Preview of your character" />
          </div>
          <div className="row" style={{ justifyContent: 'center', marginTop: '0.6rem' }}>
            <button type="button" className="btn" onClick={() => setFacing((f) => (f === 'down' ? 'left' : f === 'left' ? 'up' : f === 'up' ? 'right' : 'down'))}>Turn around</button>
            <button type="button" className="btn" onClick={surprise}>Surprise me</button>
          </div>
        </div>

        <div>
          <div className="field">
            <label htmlFor="nickname">A name for your character (optional)</label>
            <span className="hint">A nickname or a made-up name is perfect. It does not need to be your real one.</span>
            <input id="nickname" type="text" maxLength={24} autoComplete="off" value={nickname} onChange={(e) => setNickname(e.target.value)} />
          </div>

          <Swatches label="Skin" colors={SKIN} names={SKIN_NAMES} value={look.skin} onChange={(skin) => set({ skin })} />

          <div className="field" role="radiogroup" aria-label="Hair or headwear">
            <div className="label">Hair or headwear</div>
            <div className="row">
              {HAIR_STYLES.map((h) => (
                <button key={h} type="button" role="radio" aria-checked={look.hairStyle === h} className={`btn${look.hairStyle === h ? ' is-on' : ''}`} onClick={() => set({ hairStyle: h })}>
                  {STYLE_NAMES[h]}
                </button>
              ))}
            </div>
          </div>
          {look.hairStyle !== 'none' && (
            <Swatches label="Hair or headwear colour" colors={HAIR} names={HAIR_NAMES} value={look.hairColor} onChange={(hairColor) => set({ hairColor })} />
          )}
          <Swatches label="Top" colors={CLOTH} names={CLOTH_NAMES} value={look.top} onChange={(top) => set({ top })} />
          <Swatches label="Trousers or skirt" colors={CLOTH} names={CLOTH_NAMES} value={look.bottom} onChange={(bottom) => set({ bottom })} />

          <div className="field" role="radiogroup" aria-label="Accessory">
            <div className="label">Accessory</div>
            <div className="row">
              {ACCESSORIES.map((a) => (
                <button key={a} type="button" role="radio" aria-checked={look.accessory === a} className={`btn${look.accessory === a ? ' is-on' : ''}`} onClick={() => set({ accessory: a })}>
                  {ACCESSORY_NAMES[a]}
                </button>
              ))}
            </div>
          </div>

          <div className="row row-end" style={{ marginTop: '1rem', paddingBottom: '1rem' }}>
            <button type="button" className="btn" onClick={() => void back()}>{editing ? 'Cancel' : 'Back'}</button>
            <button type="button" className="btn btn-primary" onClick={done}>{editing ? 'Save and return' : 'Start exploring'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
