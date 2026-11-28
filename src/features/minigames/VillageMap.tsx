import { useMemo, useState } from 'react';
import { VILLAGE_MAP_PUZZLES } from '@/data/minigames/content';
import type { ActivityProps } from './shared';

interface Point { x: number; y: number }

function find(rows: string[], ch: string): Point {
  for (let y = 0; y < rows.length; y++) {
    const x = rows[y].indexOf(ch);
    if (x >= 0) return { x, y };
  }
  return { x: 0, y: 0 };
}

/** The Village Map — navigation and problem-solving. Walk a marker across the map to the well. */
export function VillageMap({ difficulty, onDone }: ActivityProps) {
  const rows = VILLAGE_MAP_PUZZLES[difficulty];
  const start = useMemo(() => find(rows, 'S'), [rows]);
  const goal = useMemo(() => find(rows, 'G'), [rows]);
  const [pos, setPos] = useState<Point>(start);
  const [seen, setSeen] = useState<string[]>([`${start.x},${start.y}`]);
  const [note, setNote] = useState('You are at the top-left corner. The well is at the bottom-right.');

  const move = (dx: number, dy: number, name: string) => {
    const x = pos.x + dx;
    const y = pos.y + dy;
    const cell = rows[y]?.[x];
    if (cell === undefined) { setNote(`That is the edge of the map. You cannot go ${name}.`); return; }
    if (cell === '#') { setNote(`There is water to the ${name === 'up' ? 'north' : name === 'down' ? 'south' : name}. Try another way.`); return; }
    setPos({ x, y });
    setSeen((s) => (s.includes(`${x},${y}`) ? s : [...s, `${x},${y}`]));
    if (cell === 'G') {
      setNote('You reached the well.');
      onDone('You found a way to the well. There was more than one route — yours was a good one.');
    } else {
      setNote(`Moved ${name}. Row ${y + 1}, column ${x + 1}. The well is at row ${goal.y + 1}, column ${goal.x + 1}.`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, [number, number, string]> = {
      ArrowUp: [0, -1, 'up'], ArrowDown: [0, 1, 'down'], ArrowLeft: [-1, 0, 'left'], ArrowRight: [1, 0, 'right'],
    };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    e.stopPropagation();
    move(m[0], m[1], m[2]);
  };

  return (
    <div onKeyDown={onKeyDown}>
      <p>Guide the marker from the cottage to the well. Blue squares are water. Use the arrow buttons, or the arrow keys.</p>
      <div className="route" style={{ gridTemplateColumns: `repeat(${rows[0].length}, auto)` }} aria-hidden="true">
        {rows.flatMap((row, y) =>
          Array.from(row).map((ch, x) => {
            const here = pos.x === x && pos.y === y;
            const cls = here ? 'you' : ch === '#' ? 'block' : ch === 'G' ? 'goal' : seen.includes(`${x},${y}`) ? 'seen' : '';
            return <div key={`${x}-${y}`} className={`cell ${cls}`}>{here ? 'YOU' : ch === 'G' ? 'WELL' : ''}</div>;
          }),
        )}
      </div>
      <p role="status" className="center">{note}</p>
      <div className="arrows" role="group" aria-label="Move the marker">
        <span />
        <button type="button" className="btn" aria-label="Move up" onClick={() => move(0, -1, 'up')}>▲</button>
        <span />
        <button type="button" className="btn" aria-label="Move left" onClick={() => move(-1, 0, 'left')}>◀</button>
        <button type="button" className="btn" aria-label="Move down" onClick={() => move(0, 1, 'down')}>▼</button>
        <button type="button" className="btn" aria-label="Move right" onClick={() => move(1, 0, 'right')}>▶</button>
      </div>
      <div className="row" style={{ justifyContent: 'center', marginTop: '0.8rem' }}>
        <button type="button" className="btn btn-quiet" onClick={() => { setPos(start); setSeen([`${start.x},${start.y}`]); setNote('Back at the start.'); }}>
          Start again from the cottage
        </button>
      </div>
    </div>
  );
}
