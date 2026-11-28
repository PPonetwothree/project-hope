import { OverlayHost } from '@/components/dialogs/OverlayHost';
import { SafetyMessage } from '@/components/dialogs/SafetyMessage';
import { GameScreen } from '@/components/hud/GameScreen';
import { Toasts } from '@/components/hud/Toasts';
import { MainMenu } from '@/components/menus/MainMenu';
import { CharacterCreator } from '@/features/character/CharacterCreator';
import { CONTENT_CHANNEL } from '@/services/content-validation/contentGate';
import { useUiStore } from '@/state/uiStore';
import { Providers } from './providers';

export function App() {
  const screen = useUiStore((s) => s.screen);
  const blocked = useUiStore((s) => s.overlays.length > 0 || s.safetyOpen);
  const printText = useUiStore((s) => s.printText);

  return (
    <Providers>
      <div className="app">
        <a className="skip-link" href="#main">Skip to the game</a>
        {CONTENT_CHANNEL === 'preview' && (
          <div className="build-banner" role="note">
            Preview build · educational content is sample material and has not been clinically reviewed
          </div>
        )}
        <main id="main" className="app-main" tabIndex={-1} inert={blocked}>
          {screen === 'loading' && (
            <div className="menu-screen"><p role="status">Opening your world…</p></div>
          )}
          {screen === 'menu' && <MainMenu />}
          {screen === 'character' && <CharacterCreator />}
          {screen === 'game' && <GameScreen />}
        </main>
      </div>
      <OverlayHost />
      <SafetyMessage />
      <Toasts />
      {/* Only this element is visible when the player prints their own checklist or journal. */}
      <div className="print-area" aria-hidden="true">{printText}</div>
    </Providers>
  );
}
