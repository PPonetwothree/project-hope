import { ITEM_BY_ID, STARTING_ITEMS } from '@/data/world/items';
import { useGameStore } from '@/state/gameStore';
import { useUiStore } from '@/state/uiStore';
import { audio } from './AudioSystem';

export function ownedCount(itemId: string): number {
  return useGameStore.getState().inventory[itemId] ?? 0;
}

/** How many of an item are still free to place in the garden. */
export function availableToPlace(itemId: string): number {
  const s = useGameStore.getState();
  const placed = s.garden.filter((g) => g.itemId === itemId).length;
  return (s.inventory[itemId] ?? 0) - placed;
}

export function giveItem(itemId: string, announce = true): void {
  const item = ITEM_BY_ID[itemId];
  if (!item) return;
  useGameStore.getState().addItem(itemId);
  if (announce) {
    useUiStore.getState().toast(`You received: ${item.name}${item.placeable ? ' — it can go in your garden.' : '.'}`);
    audio.sfx('collect');
  }
}

/** Gives a brand-new player a few flowers so the garden is usable immediately. */
export function ensureStartingItems(): void {
  const s = useGameStore.getState();
  if (s.flags.starting_items) return;
  for (const [id, n] of Object.entries(STARTING_ITEMS)) s.addItem(id, n);
  s.setFlag('starting_items', true);
}
