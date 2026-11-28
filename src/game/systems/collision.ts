import { TILE, type MapDef, type MapObject } from '@/types/game';
import { ART } from '../art/objects';
import { isSolidTile } from '../art/tiles';

/** Pure helpers shared by the scenes and by the map tests (no Phaser in here). */

export function footprintOf(obj: MapObject): [number, number] {
  if (obj.solid) return obj.solid;
  if (obj.npc) return [1, 1];
  return (obj.art ? ART[obj.art]?.foot : undefined) ?? [0, 0];
}

export function isSolidObject(obj: MapObject): boolean {
  const [w, h] = footprintOf(obj);
  return w > 0 && h > 0;
}

/** Collected things vanish from the world unless they are solid landmarks (like the glade stone). */
export function isRemovedWhenCollected(obj: MapObject): boolean {
  return obj.interaction?.type === 'collect' && !isSolidObject(obj);
}

export function buildSolidGrid(map: MapDef, collected: readonly string[] = []): boolean[][] {
  const grid = map.ground.map((row) => Array.from(row, (ch) => isSolidTile(ch)));
  for (const obj of map.objects) {
    if (collected.includes(obj.id) && isRemovedWhenCollected(obj)) continue;
    const [fw, fh] = footprintOf(obj);
    for (let j = 0; j < fh; j++) {
      for (let i = 0; i < fw; i++) {
        const y = obj.y - j;
        const x = obj.x + i;
        if (grid[y]?.[x] !== undefined) grid[y][x] = true;
      }
    }
  }
  return grid;
}

/** The spot the player has to stand near to use an object, in pixels. */
export function interactionPoint(obj: MapObject): { x: number; y: number } {
  if (obj.npc) return { x: obj.x * TILE + 8, y: obj.y * TILE + 12 };
  const [fw, fh] = footprintOf(obj);
  if (fw > 0 && fh > 0) return { x: (obj.x + fw / 2) * TILE, y: (obj.y + 1) * TILE - 4 };
  return { x: obj.x * TILE + 8, y: obj.y * TILE + 10 };
}

/** Where a character stands when placed on a tile. */
export function tileToFeet(tx: number, ty: number): { x: number; y: number } {
  return { x: tx * TILE + 8, y: ty * TILE + 13 };
}
