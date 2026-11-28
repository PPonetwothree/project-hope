import * as Phaser from 'phaser';
import type { Appearance, Direction } from '@/types/game';
import { frameIndex } from '../art/character';
import { makeCharacterTexture } from '../art/textures';

export const PLAYER_TEXTURE = 'player';
export const PLAYER_SPEED = 74;

/** The player's character. Position is the point between their feet. */
export class Player {
  readonly sprite: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  facing: Direction;
  private walkClock = 0;

  constructor(private scene: Phaser.Scene, x: number, y: number, facing: Direction, appearance: Appearance) {
    this.x = x;
    this.y = y;
    this.facing = facing;
    makeCharacterTexture(scene, PLAYER_TEXTURE, appearance);
    this.sprite = scene.add.sprite(x, y, PLAYER_TEXTURE, frameIndex(facing, 0)).setOrigin(0.5, 1);
    this.sync(false, 0);
  }

  /** Redraws the sprite after the player changes how they look. */
  setAppearance(appearance: Appearance): void {
    makeCharacterTexture(this.scene, PLAYER_TEXTURE, appearance);
    this.sprite.setTexture(PLAYER_TEXTURE, frameIndex(this.facing, 0));
  }

  sync(moving: boolean, dt: number): void {
    this.walkClock = moving ? this.walkClock + dt : 0;
    const cycle = [1, 0, 2, 0];
    const frame = moving ? cycle[Math.floor(this.walkClock / 0.15) % cycle.length] : 0;
    this.sprite.setFrame(frameIndex(this.facing, frame));
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y));
    this.sprite.setDepth(this.y);
  }
}
