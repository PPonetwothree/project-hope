import { useUiStore } from '@/state/uiStore';

/** Short messages (a quest finished, an item received). Announced politely to screen readers. */
export function Toasts() {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <span className="grow">{t.text}</span>
          <button type="button" className="btn btn-quiet small" onClick={() => dismiss(t.id)} aria-label="Dismiss message">✕</button>
        </div>
      ))}
    </div>
  );
}
