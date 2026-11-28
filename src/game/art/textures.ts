import * as Phaser from 'phaser';
import type { Appearance } from '@/types/game';
import { CHAR_H, CHAR_W, DIRS, FRAMES_PER_DIR, drawCharacterSheet } from './character';
import { ART } from './objects';

/** Builds (or rebuilds) a 12-frame character sheet as a Phaser texture. */
export function makeCharacterTexture(scene: Phaser.Scene, key: string, appearance: Appearance): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, CHAR_W * FRAMES_PER_DIR, CHAR_H * DIRS.length);
  if (!tex) return;
  drawCharacterSheet(tex.getContext(), appearance);
  for (let i = 0; i < FRAMES_PER_DIR * DIRS.length; i++) {
    tex.add(i, 0, (i % FRAMES_PER_DIR) * CHAR_W, Math.floor(i / FRAMES_PER_DIR) * CHAR_H, CHAR_W, CHAR_H);
  }
  tex.refresh();
}

export const artKey = (id: string): string => `art_${id}`;

/** Turns every registered picture into a texture. Called once while the game boots. */
export function makeAllArtTextures(scene: Phaser.Scene): void {
  for (const [id, art] of Object.entries(ART)) {
    if (scene.textures.exists(artKey(id))) continue;
    const tex = scene.textures.createCanvas(artKey(id), art.w, art.h);
    if (!tex) continue;
    art.draw(tex.getContext());
    tex.refresh();
  }
}
