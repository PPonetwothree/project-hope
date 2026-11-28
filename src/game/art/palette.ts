/**
 * PROJECT HOPE colour palette (Agent 2).
 * Soft greens, muted blues, warm yellows, pastel flowers, wood. No warning reds.
 */
export const PAL = {
  ink: '#3d3b4f',
  white: '#fbf6ea',
  cream: '#f3e6c8',

  grass: '#93c47d',
  grassDark: '#80b46c',
  grassLight: '#a8d390',
  tall: '#74a865',

  path: '#dcc69c',
  pathDark: '#c9b185',
  stone: '#cdc8bb',
  stoneDark: '#b6b0a2',
  stoneLight: '#dedacf',

  water: '#86bcd6',
  waterDark: '#6da7c6',
  waterLight: '#b3dbea',
  ocean: '#5f93bb',
  oceanDark: '#4f81aa',
  oceanLight: '#8db9d6',

  sand: '#eedfb2',
  sandDark: '#dfcc98',

  wood: '#b98d5f',
  woodDark: '#96693f',
  woodLight: '#d3aa7b',
  trunk: '#8c6444',
  trunkDark: '#6f4d33',

  wall: '#efe3cb',
  wallDark: '#d3c4a6',
  wallShade: '#bfae8d',

  roofCoral: '#d0857a',
  roofBlue: '#7493b8',
  roofGreen: '#74a283',
  roofYellow: '#dfb963',
  roofPurple: '#9d8aba',
  roofTeal: '#6fb1ab',

  leaf: '#62a268',
  leafDark: '#4c8856',
  leafLight: '#84be7c',
  willow: '#8dbb7a',
  pine: '#4f8c6a',
  pineDark: '#3f7458',

  soil: '#a07a57',
  soilDark: '#876342',

  floor: '#dabd90',
  floorDark: '#c7a877',
  rug: '#bd7f90',
  rugLight: '#d9a3ad',
  rugDark: '#a26879',
  indoorWall: '#cfd8c4',
  indoorWallDark: '#aab79f',

  pink: '#f2a9bb',
  pinkDark: '#dd8aa0',
  yellow: '#f1d06f',
  yellowDark: '#dcb44f',
  blue: '#8fb4e0',
  blueDark: '#7399c8',
  lilac: '#b9a3d6',
  lilacDark: '#9c85bd',
  coral: '#eb9d86',
  orange: '#e8a35f',
  glass: '#d5ecf0',
  glassDark: '#aad0d8',
  night: '#2e3a5c',
  glow: '#ffe9a6',
  ember: '#f0a04f',
  shadow: 'rgba(45, 55, 70, 0.22)',
} as const;

export const SKIN = ['#f8dcc0', '#efc6a0', '#dba777', '#bd8052', '#925e3a', '#633f28'] as const;
export const HAIR = [
  '#33302f', '#5c3d27', '#8f5d30', '#cb9342', '#e6d28f', '#b4b4bc', '#cf6f62', '#7493b8', '#9d8aba', '#f3eee2',
] as const;
export const CLOTH = [
  '#d0857a', '#dfb963', '#74a283', '#7493b8', '#9d8aba', '#dc93aa', '#ece0c8', '#55627a', '#e39d62', '#70c0b9',
] as const;

export const SKIN_NAMES = ['Light', 'Fair', 'Golden', 'Tan', 'Brown', 'Deep'] as const;
export const HAIR_NAMES = [
  'Black', 'Dark brown', 'Chestnut', 'Golden', 'Blond', 'Silver', 'Coral', 'Blue', 'Lilac', 'White',
] as const;
export const CLOTH_NAMES = [
  'Coral', 'Sunflower', 'Sage', 'Sky', 'Lilac', 'Rose', 'Cream', 'Slate', 'Apricot', 'Mint',
] as const;

/** Lightens (positive) or darkens (negative) a hex colour by a number of steps out of 255. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 0xff) + amount);
  const b = clamp((n & 0xff) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export type Ctx = CanvasRenderingContext2D;

/** Fills a rectangle of whole pixels. */
export function R(ctx: Ctx, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** A filled pixel ellipse with hard edges (no anti-aliasing). */
export function blob(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, color: string): void {
  ctx.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.01))));
    if (span <= 0 && Math.abs(dy) === ry) continue;
    ctx.fillRect(Math.round(cx - span), Math.round(cy + dy), Math.max(1, span * 2), 1);
  }
}

/** Small deterministic random generator so the same map always looks the same. */
export function seeded(seed: number): () => number {
  let s = (seed | 0) || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
