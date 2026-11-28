import { useEffect, useRef, useState } from 'react';
import { bridge, virtualInput } from '@/game/bridge';
import { audio } from '@/game/systems/AudioSystem';
import { LOCATION_NAMES } from '@/data/world/maps';
import { useGameStore } from '@/state/gameStore';
import { touchControlsVisible, useSettingsStore } from '@/state/settingsStore';
import { useUiStore } from '@/state/uiStore';

/**
 * Mounts the Phaser game. This is the only React component that knows Phaser exists, and all it
 * does is hand it a <div>. Phaser is loaded on demand so the main menu appears quickly.
 */
function GameCanvas() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let root: { destroy: () => void } | null = null;
    let cancelled = false;
    import('@/game/GameRoot')
      .then(({ GameRoot }) => {
        if (cancelled || !host.current) return;
        root = new GameRoot(host.current);
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      root?.destroy();
      audio.setAmbience(null);
    };
  }, []);

  if (failed) {
    return (
      <div className="menu-screen" role="alert">
        <div className="menu-card">
          <h2>The world could not be opened</h2>
          <p>The game files may not have finished downloading. Check your connection once, then reload the page. After that it works offline.</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
        </div>
      </div>
    );
  }
  return (
    <div
      ref={host}
      className="game-canvas"
      role="img"
      aria-label="The game world. Use the arrow keys or W, A, S and D to walk, and E or Enter to interact. What you are near is announced below."
    />
  );
}

function TouchControls() {
  const hold = (x: number, y: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      virtualInput.x = x;
      virtualInput.y = y;
    },
    onPointerUp: () => { virtualInput.x = 0; virtualInput.y = 0; },
    onPointerLeave: () => { virtualInput.x = 0; virtualInput.y = 0; },
    onPointerCancel: () => { virtualInput.x = 0; virtualInput.y = 0; },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  useEffect(() => () => { virtualInput.x = 0; virtualInput.y = 0; }, []);
  return (
    <>
      <div className="dpad" role="group" aria-label="Walk. Press and hold a direction.">
        <button type="button" className="btn up" aria-label="Walk up" {...hold(0, -1)}>▲</button>
        <button type="button" className="btn left" aria-label="Walk left" {...hold(-1, 0)}>◀</button>
        <button type="button" className="btn right" aria-label="Walk right" {...hold(1, 0)}>▶</button>
        <button type="button" className="btn down" aria-label="Walk down" {...hold(0, 1)}>▼</button>
      </div>
      <button type="button" className="btn act-btn" onClick={() => bridge.emit('interact')}>Use</button>
    </>
  );
}

function Hud() {
  const location = useGameStore((s) => s.location);
  const hintDone = useGameStore((s) => Boolean(s.flags.hint_done));
  const prompt = useUiStore((s) => s.prompt);
  const caption = useUiStore((s) => s.caption);
  const push = useUiStore((s) => s.push);
  const muted = useSettingsStore((s) => s.muted);
  const captions = useSettingsStore((s) => s.captions);
  const touchMode = useSettingsStore((s) => s.touchControls);
  const update = useSettingsStore((s) => s.update);
  const touch = touchControlsVisible(touchMode);

  return (
    <div className={`hud${touch ? " has-touch" : ""}`}>
      <div className="hud-top">
        <div className="hud-place" aria-live="polite">{LOCATION_NAMES[location]}</div>
        <div className="hud-buttons">
          <button
            type="button" className="btn" aria-pressed={!muted}
            onClick={() => { update({ muted: !muted }); audio.unlock(); }}
          >
            {muted ? 'Sound: off' : 'Sound: on'}
          </button>
          <button type="button" className="btn" onClick={() => push({ type: 'panel', panel: 'quests' })}>Quests</button>
          <button type="button" className="btn" onClick={() => push({ type: 'pause' })}>Menu</button>
        </div>
      </div>

      <div className="hud-bottom">
        {captions && caption && <div className="caption" role="status">{caption}</div>}
        {prompt ? (
          <button
            type="button" className="btn prompt-btn"
            onClick={() => { useGameStore.getState().setFlag('hint_done', true); bridge.emit('interact'); }}
          >
            {!touch && <kbd>E</kbd>} {prompt}
          </button>
        ) : (
          !hintDone && (
            <div className="hint-line">
              {touch ? 'Hold a direction to walk, or tap where you want to go.' : 'Walk: arrow keys or W A S D · Use: E or Enter · Menu: Esc · or click where you want to go'}
            </div>
          )
        )}
        <div className="sr-only" role="status" aria-live="polite">{prompt ? `Nearby: ${prompt}` : ''}</div>
      </div>

      {touch && <TouchControls />}
    </div>
  );
}

export function GameScreen() {
  return (
    <div className="game-screen">
      <GameCanvas />
      <Hud />
    </div>
  );
}
