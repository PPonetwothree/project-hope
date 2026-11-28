import * as Phaser from 'phaser';
import { NPCS } from '@/data/npcs';
import { useGameStore } from '@/state/gameStore';
import { makeAllArtTextures, makeCharacterTexture } from '../art/textures';
import { npcTexture } from '../entities/NPC';
import { SCENE_KEYS } from '../GameConfig';
import { ensureStartingItems } from '../systems/InventorySystem';

/**
 * "Preloading" here means drawing: every sprite is generated from code into a texture.
 * There are no files to fetch, so this cannot fail offline and there are no missing assets.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  create(): void {
    makeAllArtTextures(this);
    for (const npc of NPCS) makeCharacterTexture(this, npcTexture(npc.id), npc.appearance);
    ensureStartingItems();
    this.scene.start(SCENE_KEYS[useGameStore.getState().location], { resume: true });
  }
}
