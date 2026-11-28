import { TILE, type MapDef } from '@/types/game';
import { PAL, R, seeded, shade, type Ctx } from './palette';

/**
 * Ground legend (one character per 16×16 tile):
 *   .  grass        ,  grass with wildflowers   :  tall grass
 *   =  dirt path    #  cobblestones             b  bridge planks     d  wooden deck
 *   ~  river/pond   o  sea                      s  sand              f  garden soil
 *   w  wood floor   r  rug                      W  indoor wall       h  hedge      ^  rock
 *   (space) nothing — outside an interior
 */
const SOLID = new Set(['~', 'o', 'W', 'h', '^', ' ']);
const GRASSY = new Set(['.', ',', ':']);
const WATERY = new Set(['~', 'o']);

export function isSolidTile(ch: string | undefined): boolean {
  return ch === undefined || SOLID.has(ch);
}

export function tileAt(map: MapDef, x: number, y: number): string | undefined {
  if (x < 0 || y < 0 || y >= map.height || x >= map.width) return undefined;
  return map.ground[y][x];
}

const FLOWER_DOTS = [PAL.pink, PAL.yellow, PAL.white, PAL.blue, PAL.lilac];

function drawTile(ctx: Ctx, map: MapDef, tx: number, ty: number): void {
  const ch = map.ground[ty][tx];
  const x = tx * TILE;
  const y = ty * TILE;
  const rnd = seeded((tx + 1) * 73856093 ^ (ty + 1) * 19349663);
  const n = (dx: number, dy: number) => tileAt(map, tx + dx, ty + dy);
  const dot = (c: string, w = 1, h = 1) => R(ctx, x + Math.floor(rnd() * (16 - w)), y + Math.floor(rnd() * (16 - h)), w, h, c);

  const grass = () => {
    R(ctx, x, y, 16, 16, PAL.grass);
    for (let i = 0; i < 3; i++) dot(PAL.grassDark, 1, 2);
    dot(PAL.grassLight, 2, 1);
    dot(PAL.grassLight, 1, 1);
  };

  switch (ch) {
    case '.':
      grass();
      break;
    case ',': {
      grass();
      for (let i = 0; i < 3; i++) {
        const fx = x + 1 + Math.floor(rnd() * 13);
        const fy = y + 1 + Math.floor(rnd() * 12);
        R(ctx, fx, fy + 1, 1, 2, PAL.leafDark);
        R(ctx, fx, fy, 1, 1, FLOWER_DOTS[Math.floor(rnd() * FLOWER_DOTS.length)]);
      }
      break;
    }
    case ':':
      // Longer grass: the same ground with more blades, so it blends instead of forming squares.
      grass();
      for (let i = 0; i < 7; i++) dot(PAL.tall, 1, 3);
      for (let i = 0; i < 3; i++) dot(PAL.grassDark, 1, 2);
      break;
    case '=': {
      R(ctx, x, y, 16, 16, PAL.path);
      for (let i = 0; i < 3; i++) dot(PAL.pathDark, 2, 1);
      dot(shade(PAL.path, 14), 2, 1);
      const edge = (t: string | undefined) => t !== undefined && GRASSY.has(t);
      if (edge(n(0, -1))) { R(ctx, x, y, 16, 1, PAL.grassDark); R(ctx, x + 3, y + 1, 4, 1, PAL.grassDark); }
      if (edge(n(0, 1))) { R(ctx, x, y + 15, 16, 1, PAL.pathDark); }
      if (edge(n(-1, 0))) { R(ctx, x, y, 1, 16, PAL.grassDark); R(ctx, x + 1, y + 9, 1, 3, PAL.grassDark); }
      if (edge(n(1, 0))) { R(ctx, x + 15, y, 1, 16, PAL.grassDark); R(ctx, x + 14, y + 4, 1, 3, PAL.grassDark); }
      break;
    }
    case '#':
      R(ctx, x, y, 16, 16, PAL.stone);
      R(ctx, x, y + 7, 16, 1, PAL.stoneDark);
      R(ctx, x, y + 15, 16, 1, PAL.stoneDark);
      R(ctx, x + 7, y, 1, 7, PAL.stoneDark);
      R(ctx, x + 15, y, 1, 7, PAL.stoneDark);
      R(ctx, x + 3, y + 8, 1, 7, PAL.stoneDark);
      R(ctx, x + 11, y + 8, 1, 7, PAL.stoneDark);
      dot(PAL.stoneLight, 2, 1);
      dot(PAL.stoneLight, 2, 1);
      break;
    case '~':
    case 'o': {
      const sea = ch === 'o';
      R(ctx, x, y, 16, 16, sea ? PAL.ocean : PAL.water);
      const above = n(0, -1);
      if (above !== undefined && !WATERY.has(above) && above !== 'b' && above !== 'd') {
        R(ctx, x, y, 16, 2, shade(PAL.soil, -6));
        R(ctx, x, y + 2, 16, 2, sea ? PAL.oceanDark : PAL.waterDark);
      }
      for (let i = 0; i < 2; i++) dot(sea ? PAL.oceanDark : PAL.waterDark, 4, 1);
      break;
    }
    case 'b': {
      R(ctx, x, y, 16, 16, PAL.woodLight);
      for (let i = 0; i < 16; i += 4) R(ctx, x + i, y, 1, 16, PAL.wood);
      if (WATERY.has(n(0, -1) ?? '')) { R(ctx, x, y, 16, 3, PAL.woodDark); R(ctx, x, y, 16, 1, PAL.wood); }
      if (WATERY.has(n(0, 1) ?? '')) { R(ctx, x, y + 13, 16, 3, PAL.woodDark); R(ctx, x, y + 13, 16, 1, PAL.wood); }
      break;
    }
    case 'd':
      R(ctx, x, y, 16, 16, PAL.woodLight);
      for (let i = 3; i < 16; i += 4) R(ctx, x, y + i, 16, 1, PAL.wood);
      R(ctx, x + Math.floor(rnd() * 12), y + 1, 1, 2, PAL.woodDark);
      break;
    case 's':
      R(ctx, x, y, 16, 16, PAL.sand);
      for (let i = 0; i < 4; i++) dot(PAL.sandDark, 1, 1);
      dot(shade(PAL.sand, 10), 2, 1);
      if (GRASSY.has(n(0, 1) ?? '')) R(ctx, x, y + 14, 16, 2, PAL.sandDark);
      break;
    case 'f':
      R(ctx, x, y, 16, 16, PAL.soil);
      R(ctx, x, y + 3, 16, 1, PAL.soilDark);
      R(ctx, x, y + 8, 16, 1, PAL.soilDark);
      R(ctx, x, y + 13, 16, 1, PAL.soilDark);
      dot(shade(PAL.soil, 16), 2, 1);
      break;
    case 'w':
      R(ctx, x, y, 16, 16, PAL.floor);
      R(ctx, x, y + 7, 16, 1, PAL.floorDark);
      R(ctx, x, y + 15, 16, 1, PAL.floorDark);
      R(ctx, x + (tx % 2 ? 4 : 11), y, 1, 7, PAL.floorDark);
      R(ctx, x + (tx % 2 ? 12 : 5), y + 8, 1, 7, PAL.floorDark);
      break;
    case 'r': {
      R(ctx, x, y, 16, 16, PAL.rug);
      const other = (t: string | undefined) => t !== 'r';
      if (other(n(0, -1))) { R(ctx, x, y, 16, 2, PAL.rugDark); R(ctx, x, y + 2, 16, 1, PAL.rugLight); }
      if (other(n(0, 1))) { R(ctx, x, y + 14, 16, 2, PAL.rugDark); R(ctx, x, y + 13, 16, 1, PAL.rugLight); }
      if (other(n(-1, 0))) { R(ctx, x, y, 2, 16, PAL.rugDark); R(ctx, x + 2, y, 1, 16, PAL.rugLight); }
      if (other(n(1, 0))) { R(ctx, x + 14, y, 2, 16, PAL.rugDark); R(ctx, x + 13, y, 1, 16, PAL.rugLight); }
      R(ctx, x + 7, y + 7, 2, 2, PAL.rugLight);
      break;
    }
    case 'W': {
      const below = n(0, 1);
      if (below !== undefined && below !== 'W' && below !== ' ') {
        R(ctx, x, y, 16, 16, PAL.indoorWall);
        R(ctx, x, y, 16, 2, PAL.indoorWallDark);
        R(ctx, x, y + 12, 16, 4, PAL.woodDark);
        R(ctx, x, y + 12, 16, 1, PAL.wood);
      } else {
        R(ctx, x, y, 16, 16, '#8e9c86');
        R(ctx, x, y, 16, 1, '#a5b29c');
      }
      break;
    }
    case 'h':
      R(ctx, x, y, 16, 16, PAL.leafDark);
      R(ctx, x, y, 16, 4, PAL.leaf);
      for (let i = 0; i < 4; i++) dot(PAL.leafLight, 2, 1);
      for (let i = 0; i < 3; i++) dot(shade(PAL.leafDark, -14), 2, 1);
      break;
    case '^':
      R(ctx, x, y, 16, 16, PAL.stoneDark);
      R(ctx, x + 1, y + 1, 14, 9, PAL.stone);
      R(ctx, x + 2, y + 2, 6, 2, PAL.stoneLight);
      R(ctx, x, y + 14, 16, 2, shade(PAL.stoneDark, -18));
      break;
    default:
      R(ctx, x, y, 16, 16, '#2b3442');
  }
}

/** Paints a whole map's ground into one canvas. Every tile varies a little, seeded by its position. */
export function bakeGround(ctx: Ctx, map: MapDef): void {
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) drawTile(ctx, map, tx, ty);
  }
}

/** A transparent layer holding only water glints. The scene fades it in and out for a gentle shimmer. */
export function bakeSparkle(ctx: Ctx, map: MapDef): void {
  for (let ty = 0; ty < map.height; ty++) {
    for (let tx = 0; tx < map.width; tx++) {
      const ch = map.ground[ty][tx];
      if (!WATERY.has(ch)) continue;
      const rnd = seeded((tx + 7) * 83492791 ^ (ty + 3) * 2654435);
      const c = ch === 'o' ? PAL.oceanLight : PAL.waterLight;
      for (let i = 0; i < 2; i++) {
        R(ctx, tx * TILE + Math.floor(rnd() * 11), ty * TILE + 4 + Math.floor(rnd() * 11), 3 + Math.floor(rnd() * 3), 1, c);
      }
    }
  }
}
