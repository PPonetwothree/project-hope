import * as Phaser from 'phaser';
import type { LocationId } from '@/types/game';
import { bridge } from './bridge';
import { SCENE_KEYS, createGameConfig } from './GameConfig';

/**
 * Owns the Phaser game instance. Created when the player enters the world and destroyed when they
 * return to the main menu. React mounts it through components/hud/GameCanvas and otherwise never
 * touches Phaser.
 */
export class GameRoot {
  readonly game: Phaser.Game;
  private off: Array<() => void> = [];

  constructor(parent: HTMLElement) {
    this.game = new Phaser.Game(createGameConfig(parent));
    this.off.push(bridge.on('travel', ({ to, spawn }) => this.travel(to, spawn)));
  }

  private travel(to: LocationId, spawn: string): void {
    const scenes = this.game.scene;
    for (const key of Object.values(SCENE_KEYS)) {
      if (scenes.isActive(key) || scenes.isPaused(key)) scenes.stop(key);
    }
    scenes.start(SCENE_KEYS[to], { spawn });
  }

  destroy(): void {
    this.off.forEach((f) => f());
    this.game.destroy(true);
  }
}
