import { useId, type ReactNode } from 'react';

interface SwitchProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** An on/off setting. A real button with role="switch", so it works with keyboard and screen readers. */
export function Switch({ label, hint, checked, onChange }: SwitchProps) {
  const id = useId();
  return (
    <div className="toggle-row">
      <div className="text">
        <div id={id} style={{ fontWeight: 600 }}>{label}</div>
        {hint && <div className="hint small muted" id={`${id}-hint`}>{hint}</div>}
      </div>
      <button
        type="button"
        role="switch"
        className="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function Slider({ label, value, onChange, disabled }: SliderProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}: {Math.round(value * 100)}%</label>
      <input
        id={id} type="range" min={0} max={100} step={5} value={Math.round(value * 100)} disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
    </div>
  );
}

interface ChoiceProps<T extends string | number> {
  label: string;
  hint?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A small set of mutually exclusive options, shown as large buttons. */
export function Choice<T extends string | number>({ label, hint, value, options, onChange }: ChoiceProps<T>) {
  const id = useId();
  return (
    <div className="field" role="radiogroup" aria-labelledby={id}>
      <div className="label" id={id}>{label}</div>
      {hint && <div className="hint">{hint}</div>}
      <div className="row">
        {options.map((o) => (
          <button
            key={String(o.value)} type="button" role="radio" aria-checked={o.value === value}
            className={`btn${o.value === value ? ' is-on' : ''}`} onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

interface CheckProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}

export function Check({ checked, onChange, children }: CheckProps) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

interface TabsProps<T extends string> {
  label: string;
  value: T;
  tabs: { id: T; label: string }[];
  onChange: (id: T) => void;
}

export function Tabs<T extends string>({ label, value, tabs, onChange }: TabsProps<T>) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={t.id === value} className="btn" onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** The always-available route to support information from anywhere the player can write. */
export function SupportLink({ onOpen }: { onOpen: () => void }) {
  return (
    <button type="button" className="btn btn-quiet small" onClick={onOpen}>
      Need support right now?
    </button>
  );
}
