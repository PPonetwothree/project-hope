import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { saveNow } from '@/services/persistence/autosave';
import { useUiStore } from '@/state/uiStore';
import type { PanelId } from '@/types/game';

const LINKS: { panel: PanelId; label: string; hint: string }[] = [
  { panel: 'quests', label: 'Quest log', hint: 'See, start or skip anything' },
  { panel: 'profile', label: 'My things', hint: 'Keepsakes, places, character' },
  { panel: 'garden', label: 'My garden', hint: 'Plant and rearrange' },
  { panel: 'quiet', label: 'The Quiet Corner', hint: 'Private journal and feelings' },
  { panel: 'notebook', label: 'My Care Notebook', hint: 'Questions and checklists' },
  { panel: 'library', label: 'Knowledge Library', hint: 'Open the catalogue from anywhere' },
  { panel: 'relax', label: 'A room for resting', hint: 'Breathing, sounds, grounding' },
  { panel: 'settings', label: 'Settings and accessibility', hint: 'Text size, contrast, sound' },
  { panel: 'privacy', label: 'Privacy and my data', hint: 'Export or delete' },
  { panel: 'support', label: 'Support and safety', hint: 'Who to contact' },
];

/** The world stops while this is open. Nothing is lost by leaving the game paused for as long as you like. */
export function PauseMenu({ onClose }: PanelProps) {
  const push = useUiStore((s) => s.push);
  const setScreen = useUiStore((s) => s.setScreen);

  return (
    <Modal title="Paused" onClose={onClose} closeLabel="Resume">
      <p className="muted">Take as long as you need. Nothing happens in the world while you are away.</p>
      <div className="stack">
        <button type="button" className="btn btn-primary btn-wide" onClick={onClose}>Resume</button>
        {LINKS.map((l) => (
          <button key={l.panel} type="button" className="btn btn-wide btn-left" onClick={() => push({ type: 'panel', panel: l.panel })}>
            <span className="grow"><strong>{l.label}</strong><br /><span className="small muted">{l.hint}</span></span>
          </button>
        ))}
        <button type="button" className="btn btn-wide" onClick={() => void saveNow(true)}>Save now</button>
        <button
          type="button" className="btn btn-wide"
          onClick={async () => { await saveNow(false); setScreen('menu'); }}
        >
          Save and return to the main menu
        </button>
      </div>
    </Modal>
  );
}
