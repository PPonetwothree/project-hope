import type { ComponentType } from 'react';
import { EMOTIONS } from '@/data/minigames/content';
import type { Difficulty } from '@/types/quest';

export interface ActivityProps {
  difficulty: Difficulty;
  simple: boolean;
  /** Call when the player reaches the end. The message is shown on the closing screen. */
  onDone: (message?: string) => void;
}

export interface ActivityDef {
  id: string;
  title: string;
  /** What the activity gently exercises. Never described as training, therapy or rehabilitation. */
  skill: string;
  intro: string;
  introSimple?: string;
  minutes: number;
  /** Whether the gentle / standard / a-little-more choice changes anything. */
  levels: boolean;
  Component: ComponentType<ActivityProps>;
}

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const byLevel = <T,>(difficulty: Difficulty, gentle: T, standard: T, fuller: T): T =>
  difficulty === 'gentle' ? gentle : difficulty === 'standard' ? standard : fuller;

interface EmotionGridProps {
  selected: string[];
  onToggle: (id: string) => void;
  label: string;
}

/** The visual emotion palette. Each colour always has its word beside it. */
export function EmotionGrid({ selected, onToggle, label }: EmotionGridProps) {
  return (
    <div className="emotion-grid" role="group" aria-label={label}>
      {EMOTIONS.map((e) => (
        <button
          key={e.id} type="button" className="emotion" aria-pressed={selected.includes(e.id)}
          onClick={() => onToggle(e.id)}
        >
          <span className="dot" style={{ background: e.color, color: '#3d3b4f' }} aria-hidden="true" />
          <span>{e.label}</span>
        </button>
      ))}
    </div>
  );
}

export const emotionLabels = (ids: string[]): string[] =>
  ids.map((id) => EMOTIONS.find((e) => e.id === id)?.label ?? id);

export function listWords(words: string[]): string {
  if (words.length <= 1) return words.join('');
  return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}
