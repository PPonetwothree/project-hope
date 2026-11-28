import type { MapDef, MapObject } from '@/types/game';
import { ART } from '@/game/art/objects';
import { seeded } from '@/game/art/palette';

const GRASS = new Set(['.', ',', ':']);

/**
 * Maps are built with small helper calls instead of hand-typed character grids, so rows can never
 * end up different lengths and scenery can never be scattered onto a path or in front of a door.
 */
export class MapBuilder {
  private grid: string[][];
  private objects: MapObject[] = [];
  private reserved = new Set<string>();

  constructor(public readonly w: number, public readonly h: number, fill = '.') {
    this.grid = Array.from({ length: h }, () => Array.from({ length: w }, () => fill));
  }

  private key(x: number, y: number): string {
    return `${x},${y}`;
  }

  private reserve(x: number, y: number, w: number, h: number): void {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.reserved.add(this.key(i, j));
  }

  set(x: number, y: number, ch: string): this {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.grid[y][x] = ch;
    return this;
  }

  rect(x: number, y: number, w: number, h: number, ch: string): this {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, ch);
    return this;
  }

  /** Draws only the outline of a rectangle. */
  outline(x: number, y: number, w: number, h: number, ch: string): this {
    this.rect(x, y, w, 1, ch).rect(x, y + h - 1, w, 1, ch);
    this.rect(x, y, 1, h, ch).rect(x + w - 1, y, 1, h, ch);
    return this;
  }

  /** Swaps some plain grass tiles for a decorative variety. */
  sprinkle(ch: string, count: number, seed: number): this {
    const rnd = seeded(seed);
    for (let n = 0, tries = 0; n < count && tries < count * 30; tries++) {
      const x = Math.floor(rnd() * this.w);
      const y = Math.floor(rnd() * this.h);
      if (this.grid[y][x] === '.') {
        this.grid[y][x] = ch;
        n++;
      }
    }
    return this;
  }

  add(obj: MapObject): this {
    this.objects.push(obj);
    const foot = obj.solid ?? (obj.art ? ART[obj.art]?.foot : undefined) ?? [1, 1];
    const fw = Math.max(1, foot[0]);
    const fh = Math.max(1, foot[1]);
    // Keep scattered scenery away from the object and clear of the space in front of it.
    this.reserve(obj.x - 1, obj.y - fh, fw + 2, fh + 3);
    return this;
  }

  /** Keeps an area free of scattered scenery (spawn points, clearings). */
  keepClear(x: number, y: number, w = 1, h = 1): this {
    this.reserve(x - 1, y - 1, w + 2, h + 2);
    return this;
  }

  /** Places scenery on free grass. Scattered objects never touch each other, so they cannot form a wall. */
  scatter(art: string, count: number, seed: number): this {
    const rnd = seeded(seed);
    for (let n = 0, tries = 0; n < count && tries < count * 60; tries++) {
      const x = 1 + Math.floor(rnd() * (this.w - 2));
      const y = 2 + Math.floor(rnd() * (this.h - 3));
      if (this.reserved.has(this.key(x, y))) continue;
      let clear = true;
      for (let j = y - 1; j <= y + 1 && clear; j++) {
        for (let i = x - 1; i <= x + 1; i++) {
          if (!GRASS.has(this.grid[j]?.[i] ?? '')) { clear = false; break; }
        }
      }
      if (!clear) continue;
      this.objects.push({ id: `${art}_${seed}_${n}`, art, x, y });
      this.reserve(x - 1, y - 1, 3, 3);
      n++;
    }
    return this;
  }

  build(meta: Omit<MapDef, 'width' | 'height' | 'ground' | 'objects'>): MapDef {
    return {
      ...meta,
      width: this.w,
      height: this.h,
      ground: this.grid.map((row) => row.join('')),
      objects: this.objects,
    };
  }
}
