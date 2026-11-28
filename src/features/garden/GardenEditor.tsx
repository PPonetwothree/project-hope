import { useState } from 'react';
import { Modal } from '@/components/dialogs/Modal';
import type { PanelProps } from '@/components/dialogs/OverlayHost';
import { PixelIcon } from '@/components/PixelIcon';
import { GARDEN_SIZE, ITEMS, ITEM_BY_ID } from '@/data/world/items';
import { useGameStore } from '@/state/gameStore';

/**
 * The personal garden. Choose something you own, then choose a bed to put it in.
 * Choosing a planted bed picks the item back up. What you arrange here appears on the plot
 * beside your cottage in the village.
 */
export function GardenEditor({ onClose }: PanelProps) {
  const garden = useGameStore((s) => s.garden);
  const inventory = useGameStore((s) => s.inventory);
  const setGarden = useGameStore((s) => s.setGarden);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState('Choose something below, then choose a bed.');

  const placeable = ITEMS.filter((i) => i.placeable && (inventory[i.id] ?? 0) > 0);
  const free = (id: string) => (inventory[id] ?? 0) - garden.filter((g) => g.itemId === id).length;

  const tapBed = (x: number, y: number) => {
    const existing = garden.find((g) => g.x === x && g.y === y);
    if (existing) {
      setGarden(garden.filter((g) => g !== existing));
      setNote(`Picked up: ${ITEM_BY_ID[existing.itemId]?.name ?? 'item'}.`);
      return;
    }
    if (!selected) { setNote('Choose something from the list below first.'); return; }
    if (free(selected) <= 0) { setNote(`All of your ${ITEM_BY_ID[selected].name} are already planted. Pick one up to move it.`); return; }
    setGarden([...garden, { itemId: selected, x, y }]);
    setNote(`Planted: ${ITEM_BY_ID[selected].name}.`);
  };

  return (
    <Modal title="My garden" onClose={onClose} wide>
      <p className="muted">This plot is beside your cottage. Arrange it however you like — there is no right way, and you can change it whenever you want.</p>
      <div className="plot" style={{ gridTemplateColumns: `repeat(${GARDEN_SIZE.cols}, auto)` }} role="group" aria-label="Garden beds">
        {Array.from({ length: GARDEN_SIZE.rows * GARDEN_SIZE.cols }, (_, i) => {
          const x = i % GARDEN_SIZE.cols;
          const y = Math.floor(i / GARDEN_SIZE.cols);
          const placed = garden.find((g) => g.x === x && g.y === y);
          const item = placed ? ITEM_BY_ID[placed.itemId] : null;
          return (
            <button
              key={i} type="button" className="bed"
              aria-label={`Row ${y + 1}, bed ${x + 1}: ${item ? `${item.name}. Press to pick it up.` : 'empty'}`}
              onClick={() => tapBed(x, y)}
            >
              {item && <PixelIcon art={item.art} size={2.2} />}
            </button>
          );
        })}
      </div>
      <p role="status" className="center">{note}</p>

      <h3>What you have</h3>
      {placeable.length === 0 ? (
        <p className="muted">Nothing to plant yet. Flowers and decorations turn up as you explore — or can be collected by skipping quests in the quest log.</p>
      ) : (
        <div className="item-list" role="radiogroup" aria-label="Choose something to plant">
          {placeable.map((i) => (
            <button
              key={i.id} type="button" role="radio" aria-checked={selected === i.id}
              className={`tile item-card${selected === i.id ? ' is-on' : ''}`}
              onClick={() => { setSelected(i.id); setNote(`${i.name} chosen. Now choose a bed.`); }}
            >
              <PixelIcon art={i.art} size={2.4} />
              <strong>{i.name}</strong>
              <span className="small">{free(i.id)} of {inventory[i.id]} left to place</span>
            </button>
          ))}
        </div>
      )}
      <div className="row row-end" style={{ marginTop: '0.8rem' }}>
        <button type="button" className="btn" disabled={garden.length === 0} onClick={() => { setGarden([]); setNote('Everything is back in your basket.'); }}>
          Pick everything up
        </button>
      </div>
    </Modal>
  );
}
