import { create } from 'zustand';
import { z } from 'zod';

export const SettingsSchema = z.object({
  fontScale: z.number().min(0.9).max(1.6),
  highContrast: z.boolean(),
  reducedMotion: z.boolean(),
  simpleLanguage: z.boolean(),
  shortActivities: z.boolean(),
  captions: z.boolean(),
  muted: z.boolean(),
  musicVolume: z.number().min(0).max(1),
  ambienceVolume: z.number().min(0).max(1),
  sfxVolume: z.number().min(0).max(1),
  touchControls: z.enum(['auto', 'on', 'off']),
  sharedDevice: z.boolean(),
  /** When on, journal entries live only until the page is closed and are never written to the device. */
  sessionOnlyJournal: z.boolean(),
  privacyNoticeSeen: z.boolean(),
});
export type Settings = z.infer<typeof SettingsSchema>;

const KEY = 'hope.settings';

function systemPrefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function defaultSettings(): Settings {
  return {
    fontScale: 1,
    highContrast: false,
    reducedMotion: systemPrefersReducedMotion(),
    simpleLanguage: false,
    shortActivities: false,
    captions: true,
    // Sound starts OFF: players may be in a waiting room or a shared space.
    muted: true,
    musicVolume: 0.5,
    ambienceVolume: 0.6,
    sfxVolume: 0.6,
    touchControls: 'auto',
    sharedDevice: false,
    sessionOnlyJournal: false,
    privacyNoticeSeen: false,
  };
}

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = SettingsSchema.safeParse({ ...defaultSettings(), ...JSON.parse(raw) });
      if (parsed.success) return parsed.data;
    }
  } catch {
    /* fall through to defaults */
  }
  return defaultSettings();
}

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void;
  resetToDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  ...load(),
  update: (patch) => {
    set(patch);
    persist(get());
  },
  resetToDefaults: () => {
    set(defaultSettings());
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
}));

export function settingsSnapshot(s: SettingsState = useSettingsStore.getState()): Settings {
  const { update: _u, resetToDefaults: _r, ...rest } = s;
  return rest;
}

function persist(s: SettingsState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settingsSnapshot(s)));
  } catch {
    /* storage unavailable — settings simply last for this session */
  }
}

/** Reflects the accessibility settings onto the document so plain CSS can respond to them. */
export function applySettingsToDocument(s: Settings): void {
  const root = document.documentElement;
  root.style.fontSize = `${Math.round(16 * s.fontScale)}px`;
  root.dataset.contrast = s.highContrast ? 'high' : 'normal';
  root.dataset.motion = s.reducedMotion ? 'reduced' : 'full';
}

export function touchControlsVisible(mode: Settings['touchControls']): boolean {
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
