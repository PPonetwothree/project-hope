import { useEffect, useRef } from 'react';
import { CHAR_H, CHAR_W, drawCharacter } from '@/game/art/character';
import { ART } from '@/game/art/objects';
import type { Appearance, Direction } from '@/types/game';

interface PixelIconProps {
  art: string;
  /** Height in rem. Width follows the picture's proportions. */
  size?: number;
  /** A text alternative. Leave empty when the icon sits beside a visible label. */
  label?: string;
}

/** Draws one of the game's pictures in the interface, using the same code as the world. */
export function PixelIcon({ art, size = 2.5, label }: PixelIconProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const def = ART[art];
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !def) return;
    ctx.clearRect(0, 0, def.w, def.h);
    def.draw(ctx);
  }, [art, def]);
  if (!def) return null;
  return (
    <canvas
      ref={ref}
      className="pixel"
      width={def.w}
      height={def.h}
      style={{ height: `${size}rem`, width: `${(size * def.w) / def.h}rem` }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    />
  );
}

interface CharacterPreviewProps {
  appearance: Appearance;
  direction?: Direction;
  size?: number;
  label?: string;
}

export function CharacterPreview({ appearance, direction = 'down', size = 8, label }: CharacterPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CHAR_W, CHAR_H);
    drawCharacter(ctx, appearance, direction, 0);
  }, [appearance, direction]);
  return (
    <canvas
      ref={ref}
      className="pixel"
      width={CHAR_W}
      height={CHAR_H}
      style={{ height: `${size}rem`, width: `${(size * CHAR_W) / CHAR_H}rem` }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    />
  );
}
