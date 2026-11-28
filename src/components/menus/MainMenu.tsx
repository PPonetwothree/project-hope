import { useState } from 'react';
import { ConfirmDialog } from '@/components/dialogs/Modal';
import { PixelIcon } from '@/components/PixelIcon';
import { audio } from '@/game/systems/AudioSystem';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

export function MainMenu() {
  const started = useGameStore((s) => s.started);
  const nickname = useGameStore((s) => s.profile.nickname);
  const muted = useSettingsStore((s) => s.muted);
  const update = useSettingsStore((s) => s.update);
  const setScreen = useUiStore((s) => s.setScreen);
  const push = useUiStore((s) => s.push);
  const notice = useUiStore((s) => s.notice);
  const setNotice = useUiStore((s) => s.setNotice);
  const [confirmNew, setConfirmNew] = useState(false);

  const beginNew = () => {
    useGameStore.getState().reset();
    setScreen('character');
  };

  return (
    <div className="menu-screen">
      <div className="menu-card">
        <div className="title-art" aria-hidden="true">
          <PixelIcon art="pine" size={4.6} />
          <PixelIcon art="cottage" size={5} />
          <PixelIcon art="tree" size={5.4} />
          <PixelIcon art="flower_pink" size={1.8} />
          <PixelIcon art="lighthouse" size={6.4} />
        </div>
        <h1 className="game-title">PROJECT HOPE</h1>
        <p className="game-sub">Beyond the Diagnosis</p>

        {notice && (
          <div className="note" role="alert" style={{ marginBottom: '0.8rem' }}>
            <p>{notice}</p>
            <button type="button" className="btn btn-quiet small" onClick={() => setNotice(null)}>Dismiss</button>
          </div>
        )}

        <nav className="stack" aria-label="Main menu">
          {started && (
            <button type="button" className="btn btn-primary btn-wide" onClick={() => { audio.unlock(); setScreen('game'); }}>
              Continue{nickname ? ` as ${nickname}` : ''}
            </button>
          )}
          <button
            type="button" className={`btn btn-wide${started ? '' : ' btn-primary'}`}
            onClick={() => (started ? setConfirmNew(true) : beginNew())}
          >
            {started ? 'Start a new world' : 'Begin'}
          </button>
          <button type="button" className="btn btn-wide" onClick={() => push({ type: 'panel', panel: 'settings' })}>Settings and accessibility</button>
          <button type="button" className="btn btn-wide" onClick={() => push({ type: 'panel', panel: 'privacy' })}>Privacy and my data</button>
          <button type="button" className="btn btn-wide" onClick={() => push({ type: 'panel', panel: 'support' })}>Support and safety</button>
          <button type="button" className="btn btn-wide" onClick={() => push({ type: 'panel', panel: 'about' })}>About this game</button>
          <button
            type="button" className="btn btn-wide" aria-pressed={!muted}
            onClick={() => { update({ muted: !muted }); audio.unlock(); }}
          >
            {muted ? 'Sound is off — turn on' : 'Sound is on — turn off'}
          </button>
        </nav>

        <p className="small muted center" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
          A place to explore, rest and learn at your own pace. Everything stays on this device.
          This game gives general information only and is not medical advice.
        </p>
      </div>

      {confirmNew && (
        <ConfirmDialog
          title="Start a new world?"
          confirmLabel="Start again"
          cancelLabel="Keep my world"
          onCancel={() => setConfirmNew(false)}
          onConfirm={() => { setConfirmNew(false); beginNew(); }}
        >
          <p>Your character, garden, keepsakes and quest log will start afresh.</p>
          <p>Your journal and My Care Notebook are kept. You can remove those separately under “Privacy and my data”.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
