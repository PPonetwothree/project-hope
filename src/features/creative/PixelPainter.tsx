import { useEffect, useRef, useState } from 'react';
import type { ActivityProps } from '@/features/minigames/shared';
import { useJournalStore } from '@/state/journalStore';

export const PAINT_SIZE = 16;
export const PAINT_COLORS = [
  '#3d3b4f', '#fbf6ea', '#cf6f62', '#e8a35f', '#f1d06f', '#93c47d',
  '#3d7a48', '#86bcd6', '#3f6a9c', '#b9a3d6', '#f2a9bb', '#8c6444',
];
const COLOR_NAMES = ['Ink', 'Cream', 'Coral', 'Apricot', 'Yellow', 'Leaf', 'Forest', 'Sky', 'Sea', 'Lilac', 'Rose', 'Earth'];

/** Shows a saved painting. */
export function PaintingView({ pixels, size = 6 }: { pixels: number[]; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, PAINT_SIZE, PAINT_SIZE);
    pixels.forEach((c, i) => {
      if (c < 0 || !PAINT_COLORS[c]) return;
      ctx.fillStyle = PAINT_COLORS[c];
      ctx.fillRect(i % PAINT_SIZE, Math.floor(i / PAINT_SIZE), 1, 1);
    });
  }, [pixels]);
  return (
    <canvas ref={ref} className="pixel" width={PAINT_SIZE} height={PAINT_SIZE} role="img" aria-label="A painting you made"
      style={{ width: `${size}rem`, height: `${size}rem`, border: '2px solid var(--ink)' }} />
  );
}

/**
 * Paint at the easel — "draw something meaningful". Works by mouse or touch (drag to paint) and by
 * keyboard (arrow keys move, Space paints). Paintings are private and are never shown to anyone else.
 */
export function PixelPainter({ onDone }: ActivityProps) {
  const [pixels, setPixels] = useState<number[]>(() => Array(PAINT_SIZE * PAINT_SIZE).fill(-1));
  const [color, setColor] = useState(7);
  const [cursor, setCursor] = useState(0);
  const [kept, setKept] = useState(false);
  const painting = useRef(false);
  const save = useJournalStore((s) => s.save);

  const paint = (i: number) => {
    setKept(false);
    setPixels((p) => (p[i] === color ? p : p.map((v, j) => (j === i ? color : v))));
  };
  const cellAt = (e: React.PointerEvent): number | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const i = el?.dataset.cell;
    return i === undefined ? null : Number(i);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PAINT_SIZE, ArrowDown: PAINT_SIZE };
    if (moves[e.key] !== undefined) {
      e.preventDefault();
      e.stopPropagation();
      const next = cursor + moves[e.key];
      const sameRow = Math.floor(next / PAINT_SIZE) === Math.floor(cursor / PAINT_SIZE);
      if (next >= 0 && next < pixels.length && (Math.abs(moves[e.key]) > 1 || sameRow)) setCursor(next);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      paint(cursor);
    }
  };
  const empty = pixels.every((p) => p < 0);

  return (
    <div>
      <p>Paint anything you like — something meaningful, something silly, or just colours. Drag to paint, or use the arrow keys and Space.</p>
      <div
        className="paint-grid" tabIndex={0} role="application"
        aria-label={`Painting canvas, 16 by 16 squares. Arrow keys move, Space paints. Row ${Math.floor(cursor / PAINT_SIZE) + 1}, column ${(cursor % PAINT_SIZE) + 1}.`}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => { painting.current = true; const i = cellAt(e); if (i !== null) { setCursor(i); paint(i); } }}
        onPointerMove={(e) => { if (!painting.current) return; const i = cellAt(e); if (i !== null) paint(i); }}
        onPointerUp={() => { painting.current = false; }}
        onPointerLeave={() => { painting.current = false; }}
      >
        {pixels.map((c, i) => (
          <div
            key={i} data-cell={i} className="px"
            style={{ background: c >= 0 ? PAINT_COLORS[c] : 'transparent', outline: i === cursor ? '2px solid var(--focus)' : undefined, outlineOffset: '-2px' }}
          />
        ))}
      </div>
      <div className="swatches" role="radiogroup" aria-label="Paint colour" style={{ justifyContent: 'center', marginBottom: '0.7rem' }}>
        {PAINT_COLORS.map((hex, i) => (
          <button key={hex} type="button" role="radio" aria-checked={color === i} aria-label={COLOR_NAMES[i]} title={COLOR_NAMES[i]} className="swatch" style={{ background: hex }} onClick={() => setColor(i)} />
        ))}
        <button type="button" role="radio" aria-checked={color === -1} className="btn" onClick={() => setColor(-1)}>Eraser</button>
      </div>
      <div className="row row-end">
        <button type="button" className="btn" onClick={() => { setPixels(Array(PAINT_SIZE * PAINT_SIZE).fill(-1)); setKept(false); }}>Clear the canvas</button>
        <button
          type="button" className="btn" disabled={empty || kept}
          onClick={async () => { await save({ kind: 'painting', title: 'A painting', pixels, text: '' }); setKept(true); }}
        >
          {kept ? 'Kept in my collection ✓' : 'Keep this painting'}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => onDone('You step back from the easel. It is yours, whatever it is.')}>Finish</button>
      </div>
    </div>
  );
}
