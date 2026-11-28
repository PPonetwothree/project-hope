import { SAFETY_MESSAGE } from '@/services/privacy/safeguarding';
import { useUiStore } from '@/state/uiStore';
import { Modal } from './Modal';

/**
 * Shown when something the player chose to save contained an explicit phrase about harming themselves.
 * It interrupts whatever was happening, says plainly what the game can and cannot do, and points to
 * real people. Nothing about this is recorded.
 */
export function SafetyMessage() {
  const open = useUiStore((s) => s.safetyOpen);
  const show = useUiStore((s) => s.showSafety);
  const push = useUiStore((s) => s.push);
  if (!open) return null;
  return (
    <div style={{ position: 'relative', zIndex: 60 }}>
      <Modal
        title={SAFETY_MESSAGE.title}
        onClose={() => show(false)}
        closeLabel="Close"
        footer={
          <div className="row row-end">
            <button
              type="button" className="btn btn-primary"
              onClick={() => { show(false); push({ type: 'panel', panel: 'support' }); }}
            >
              Show support information
            </button>
            <button type="button" className="btn" onClick={() => show(false)}>I’m alright for now</button>
          </div>
        }
      >
        {SAFETY_MESSAGE.body.map((p) => <p key={p}>{p}</p>)}
        <ul>
          {SAFETY_MESSAGE.steps.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <p className="note rose">{SAFETY_MESSAGE.footer}</p>
      </Modal>
    </div>
  );
}
