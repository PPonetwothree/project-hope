import type { Appearance, Direction } from '@/types/game';
import { CLOTH, HAIR, PAL, R, SKIN, shade, type Ctx } from './palette';

export const CHAR_W = 16;
export const CHAR_H = 20;
export const DIRS: Direction[] = ['down', 'up', 'left', 'right'];
export const FRAMES_PER_DIR = 3;

/** Frame index inside a character sheet. */
export function frameIndex(dir: Direction, frame: number): number {
  return DIRS.indexOf(dir) * FRAMES_PER_DIR + frame;
}

/**
 * Draws one 16×20 character frame. The same function draws the player, every villager and the
 * character-creator preview, so everyone in the world shares one consistent look.
 * frame: 0 standing, 1 and 2 walking steps.
 */
export function drawCharacter(ctx: Ctx, a: Appearance, dir: Direction, frame: number, ox = 0, oy = 0): void {
  const skin = SKIN[a.skin] ?? SKIN[2];
  const hair = HAIR[a.hairColor] ?? HAIR[1];
  const hairDark = shade(hair, -24);
  const top = CLOTH[a.top] ?? CLOTH[3];
  const topDark = shade(top, -26);
  const bottom = CLOTH[a.bottom] ?? CLOTH[7];
  const shoe = shade(bottom, -50);
  const p = (x: number, y: number, w: number, h: number, c: string) => R(ctx, ox + x, oy + y, w, h, c);
  const side = dir === 'left' || dir === 'right';
  const flip = (x: number, w: number) => (dir === 'right' ? 16 - x - w : x);

  // Soft ground shadow.
  p(3, 19, 10, 1, PAL.shadow);

  // Legs and shoes.
  const leg = (x: number, lifted: boolean) => {
    p(x, 15, 2, lifted ? 2 : 3, bottom);
    p(x, lifted ? 17 : 18, 2, 1, shoe);
  };
  if (side) {
    leg(frame === 1 ? 5 : 6, frame === 2);
    leg(frame === 1 ? 9 : 8, frame === 1);
  } else {
    leg(5, frame === 1);
    leg(9, frame === 2);
  }

  // Body.
  p(4, 9, 8, 6, top);
  p(4, 14, 8, 1, topDark);
  if (side) {
    p(7, 10, 2, 3, topDark);
    p(7, 13, 2, 1, skin);
  } else {
    p(3, 9, 1, 4, top);
    p(12, 9, 1, 4, top);
    p(3, 13, 1, 1, skin);
    p(12, 13, 1, 1, skin);
  }

  // Head.
  p(5, 2, 6, 1, skin);
  p(4, 3, 8, 5, skin);
  p(5, 8, 6, 1, skin);

  // Face.
  if (dir === 'down') {
    if (a.accessory === 'glasses') {
      p(5, 5, 2, 2, PAL.glass);
      p(9, 5, 2, 2, PAL.glass);
      p(7, 5, 2, 1, PAL.ink);
    }
    p(6, 5, 1, 2, PAL.ink);
    p(9, 5, 1, 2, PAL.ink);
    p(5, 7, 1, 1, 'rgba(230,120,120,0.35)');
    p(10, 7, 1, 1, 'rgba(230,120,120,0.35)');
  } else if (side) {
    if (a.accessory === 'glasses') p(flip(4, 3), 5, 3, 2, PAL.glass);
    p(flip(5, 1), 5, 1, 2, PAL.ink);
  }

  // Hair and headwear.
  const h = (x: number, y: number, w: number, hh: number, c: string = hair) => p(side ? flip(x, w) : x, y, w, hh, c);
  switch (a.hairStyle) {
    case 'none':
      break;
    case 'short':
    case 'bun':
      h(5, 1, 6, 1);
      h(4, 2, 8, 2);
      if (dir === 'down') { h(4, 4, 1, 1); h(11, 4, 1, 1); }
      if (dir === 'up') h(4, 4, 8, 4);
      if (side) h(8, 4, 4, 3);
      if (a.hairStyle === 'bun') { h(6, 0, 4, 1); h(7, 0, 2, 1, hairDark); }
      break;
    case 'long':
      h(5, 1, 6, 1);
      h(4, 2, 8, 2);
      if (dir === 'down') { h(3, 3, 1, 8); h(12, 3, 1, 8); h(4, 4, 1, 2); h(11, 4, 1, 2); }
      if (dir === 'up') { h(3, 3, 10, 8); h(4, 2, 8, 2); }
      if (side) h(8, 4, 5, 7);
      break;
    case 'curly':
      h(4, 0, 8, 1);
      h(3, 1, 10, 3);
      h(5, 0, 1, 1, hairDark);
      h(9, 1, 1, 1, hairDark);
      if (dir === 'down') { h(3, 4, 2, 2); h(11, 4, 2, 2); }
      if (dir === 'up') h(3, 4, 10, 4);
      if (side) h(8, 4, 5, 4);
      break;
    case 'beanie':
      h(5, 1, 6, 1);
      h(4, 2, 8, 2);
      h(4, 4, 8, 1, shade(hair, 30));
      h(7, 0, 2, 1, PAL.white);
      if (dir === 'up') h(4, 2, 8, 3);
      break;
    case 'headscarf':
      h(5, 1, 6, 1);
      h(4, 2, 8, 2);
      h(5, 2, 2, 1, shade(hair, 26));
      if (dir === 'down') { h(3, 3, 1, 5); h(12, 3, 1, 5); h(4, 4, 1, 1); h(11, 4, 1, 1); }
      if (dir === 'up') { h(3, 2, 10, 6); h(6, 8, 4, 2, hairDark); }
      if (side) { h(8, 2, 5, 6); h(11, 8, 2, 2, hairDark); }
      break;
    case 'cap':
      h(5, 1, 6, 1);
      h(4, 2, 8, 2);
      if (dir === 'down') h(4, 4, 8, 1, hairDark);
      if (dir === 'up') h(4, 2, 8, 3);
      if (side) h(1, 3, 4, 1, hairDark);
      break;
    case 'sunhat':
      h(5, 1, 6, 2, PAL.cream);
      h(5, 2, 6, 1, hair);
      h(2, 3, 12, 1, PAL.cream);
      h(2, 4, 12, 1, shade(PAL.cream, -24));
      break;
  }

  // Accessories.
  if (a.accessory === 'scarf') {
    p(4, 9, 8, 1, PAL.yellow);
    if (dir === 'down') p(5, 10, 2, 2, PAL.yellowDark);
    if (side) p(flip(9, 2), 10, 2, 2, PAL.yellowDark);
  }
  if (a.accessory === 'flower' && dir !== 'up') {
    const fx = side ? flip(9, 2) : 10;
    p(fx, 1, 2, 2, PAL.pink);
    p(fx, 1, 1, 1, PAL.yellow);
  }
  if (a.accessory === 'star' && dir === 'down') p(9, 10, 2, 2, PAL.yellow);
}

/** Draws the full 3×4 walking sheet (48×80). */
export function drawCharacterSheet(ctx: Ctx, a: Appearance): void {
  ctx.clearRect(0, 0, CHAR_W * FRAMES_PER_DIR, CHAR_H * DIRS.length);
  DIRS.forEach((dir, row) => {
    for (let f = 0; f < FRAMES_PER_DIR; f++) drawCharacter(ctx, a, dir, f, f * CHAR_W, row * CHAR_H);
  });
}
