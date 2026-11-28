import * as Phaser from 'phaser';
import type { LocationId } from '@/types/game';
import { BootScene } from './scenes/BootScene';
import { FriendsScene } from './scenes/FriendsScene';
import { GardenScene } from './scenes/GardenScene';
import { HorizonScene } from './scenes/HorizonScene';
import { LibraryScene } from './scenes/LibraryScene';
import { PreloadScene } from './scenes/PreloadScene';
import { VillageScene } from './scenes/VillageScene';

export const SCENE_KEYS: Record<LocationId, string> = {
  village: 'VillageScene',
  library: 'LibraryScene',
  garden: 'GardenScene',
  friends: 'FriendsScene',
  horizon: 'HorizonScene',
};

export function createGameConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#2b3442',
    pixelArt: true,
    roundPixels: true,
    banner: false,
    disableContextMenu: true,
    // Sound is synthesised by AudioSystem; keyboard is read by MovementSystem (see its comment).
    audio: { noAudio: true },
    input: { keyboard: false, gamepad: false },
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    scene: [BootScene, PreloadScene, VillageScene, LibraryScene, GardenScene, FriendsScene, HorizonScene],
  };
}
