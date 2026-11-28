import * as Phaser from 'phaser';
import type { Direction, NpcDef } from '@/types/game';
import { frameIndex } from '../art/character';

export const npcTexture = (id: string): string => `npc_${id}`;

/** A villager. They stay where they are and turn to face the player when the player comes close. */
export class NPC {
  readonly sprite: Phaser.GameObjects.Sprite;
  private home: Direction;

  constructor(scene: Phaser.Scene, readonly def: NpcDef, readonly x: number, readonly y: number, facing: Direction) {
    this.home = facing;
    this.sprite = scene.add.sprite(x, y, npcTexture(def.id), frameIndex(facing, 0)).setOrigin(0.5, 1).setDepth(y);
  }

  lookAt(px: number, py: number): void {
    const dx = px - this.x;
    const dy = py - this.y;
    if (Math.hypot(dx, dy) > 44) {
      this.sprite.setFrame(frameIndex(this.home, 0));
      return;
    }
    const dir: Direction = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    this.sprite.setFrame(frameIndex(dir, 0));
  }
}
