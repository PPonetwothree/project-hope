import * as Phaser from 'phaser';
import type { MapObject } from '@/types/game';

/** Something in the world the player can walk up to and interact with. */
export interface Interactable {
  def: MapObject;
  /** The point the player needs to be near, in world pixels. */
  cx: number;
  cy: number;
  /** Anything drawn for this object, so it can be removed when collected. */
  parts: Phaser.GameObjects.GameObject[];
  /** Screen area that counts as "clicking on it". */
  bounds: Phaser.Geom.Rectangle;
}

export const INTERACT_RANGE = 25;

export function nearest(list: Interactable[], x: number, y: number): Interactable | null {
  let best: Interactable | null = null;
  let bestDist = INTERACT_RANGE;
  for (const it of list) {
    const d = Math.hypot(it.cx - x, it.cy - y);
    if (d < bestDist) {
      best = it;
      bestDist = d;
    }
  }
  return best;
}
