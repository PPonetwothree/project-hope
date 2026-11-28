import { PAL, R, blob, seeded, shade, type Ctx } from './palette';

export interface ArtDef {
  w: number;
  h: number;
  /** Tiles the object blocks at its base: [width, height]. [0,0] can be walked through. */
  foot: [number, number];
  /** Flat things (mats, lily pads) are always drawn beneath characters. */
  flat?: boolean;
  draw: (ctx: Ctx) => void;
}

/** Every object and item picture in the game. All original, all drawn by this file. */
export const ART: Record<string, ArtDef> = {};

function def(id: string, w: number, h: number, foot: [number, number], draw: (ctx: Ctx) => void, flat = false): void {
  ART[id] = { w, h, foot, draw, flat };
}

/* ---------- Plants ---------- */

def('tree', 32, 44, [1, 1], (c) => {
  blob(c, 16, 42, 9, 2, PAL.shadow);
  R(c, 13, 28, 6, 15, PAL.trunk);
  R(c, 13, 28, 2, 15, PAL.trunkDark);
  blob(c, 16, 17, 15, 14, PAL.leafDark);
  blob(c, 15, 15, 13, 12, PAL.leaf);
  blob(c, 11, 10, 7, 5, PAL.leafLight);
  blob(c, 21, 21, 5, 3, PAL.leafDark);
  R(c, 8, 20, 2, 1, PAL.leafLight);
  R(c, 19, 9, 2, 1, PAL.leafLight);
  R(c, 23, 14, 2, 1, PAL.leafLight);
});

def('pine', 28, 46, [1, 1], (c) => {
  blob(c, 14, 44, 8, 2, PAL.shadow);
  R(c, 12, 36, 4, 9, PAL.trunk);
  const tier = (top: number, height: number, half: number) => {
    for (let i = 0; i < height; i++) {
      const w = Math.max(1, Math.round((half * (i + 1)) / height));
      R(c, 14 - w, top + i, w * 2, 1, i > height - 3 ? PAL.pineDark : PAL.pine);
      if (i % 3 === 1) R(c, 14 - w + 1, top + i, 2, 1, PAL.leafLight);
    }
  };
  tier(2, 12, 7);
  tier(11, 13, 10);
  tier(22, 15, 13);
});

def('willow', 48, 50, [1, 1], (c) => {
  blob(c, 24, 48, 12, 2, PAL.shadow);
  R(c, 21, 26, 6, 23, PAL.trunk);
  R(c, 21, 26, 2, 23, PAL.trunkDark);
  blob(c, 24, 16, 22, 14, PAL.leaf);
  blob(c, 23, 14, 20, 12, PAL.willow);
  blob(c, 17, 9, 9, 5, PAL.grassLight);
  const rnd = seeded(77);
  for (let x = 3; x < 46; x += 3) {
    const len = 10 + Math.floor(rnd() * 14);
    const edge = Math.abs(x - 24) / 24;
    R(c, x, 20 - Math.round(edge * 4), 2, Math.round(len * (1 - edge * 0.3)), x % 2 ? PAL.willow : PAL.leaf);
  }
});

def('bush', 16, 14, [1, 1], (c) => {
  blob(c, 8, 9, 7, 5, PAL.leafDark);
  blob(c, 7, 8, 6, 4, PAL.leaf);
  R(c, 4, 5, 3, 1, PAL.leafLight);
  R(c, 10, 8, 1, 1, PAL.pink);
  R(c, 5, 10, 1, 1, PAL.pink);
});

function flower(id: string, petal: string, dark: string): void {
  def(id, 16, 16, [0, 0], (c) => {
    R(c, 7, 8, 2, 8, PAL.leaf);
    R(c, 4, 11, 3, 2, PAL.leafDark);
    R(c, 9, 10, 3, 2, PAL.leafDark);
    blob(c, 8, 5, 4, 4, dark);
    blob(c, 8, 4, 4, 3, petal);
    R(c, 7, 4, 2, 2, PAL.yellow);
  });
}
flower('flower_pink', PAL.pink, PAL.pinkDark);
flower('flower_yellow', PAL.yellow, PAL.yellowDark);
flower('flower_blue', PAL.blue, PAL.blueDark);
flower('flower_white', PAL.white, PAL.cream);

def('tulip', 16, 16, [0, 0], (c) => {
  R(c, 7, 8, 2, 8, PAL.leaf);
  R(c, 4, 9, 3, 5, PAL.leafDark);
  R(c, 9, 10, 3, 4, PAL.leafDark);
  R(c, 5, 3, 6, 5, PAL.coral);
  R(c, 6, 8, 4, 1, PAL.coral);
  R(c, 5, 2, 1, 1, PAL.coral);
  R(c, 7, 1, 2, 2, PAL.coral);
  R(c, 10, 2, 1, 1, PAL.coral);
  R(c, 7, 4, 2, 4, shade(PAL.coral, -24));
});

def('sunflower', 16, 22, [0, 0], (c) => {
  R(c, 7, 10, 2, 12, PAL.leaf);
  R(c, 3, 14, 4, 2, PAL.leafDark);
  R(c, 9, 16, 4, 2, PAL.leafDark);
  blob(c, 8, 6, 6, 6, PAL.yellowDark);
  blob(c, 8, 6, 5, 5, PAL.yellow);
  blob(c, 8, 6, 2, 2, PAL.trunk);
});

def('lavender', 16, 16, [0, 0], (c) => {
  for (const [x, top] of [[4, 4], [8, 2], [12, 5]] as const) {
    R(c, x, top + 5, 1, 16 - top - 5, PAL.leaf);
    R(c, x - 1, top, 3, 6, PAL.lilac);
    R(c, x, top + 1, 1, 1, PAL.lilacDark);
    R(c, x - 1, top + 3, 1, 1, PAL.lilacDark);
    R(c, x + 1, top + 4, 1, 1, PAL.lilacDark);
  }
});

def('veg', 16, 14, [0, 0], (c) => {
  for (const x of [1, 6, 11]) {
    blob(c, x + 2, 9, 2, 3, PAL.leafDark);
    R(c, x + 1, 5, 1, 4, PAL.leafLight);
    R(c, x + 3, 6, 1, 3, PAL.leaf);
    R(c, x + 2, 11, 1, 2, PAL.orange);
  }
});

def('lily', 16, 10, [0, 0], (c) => {
  blob(c, 8, 6, 6, 3, PAL.leaf);
  R(c, 8, 6, 5, 1, PAL.water);
  R(c, 5, 3, 3, 3, PAL.pink);
  R(c, 6, 4, 1, 1, PAL.yellow);
}, true);

def('plant_pot', 16, 22, [1, 1], (c) => {
  blob(c, 8, 20, 6, 1, PAL.shadow);
  blob(c, 8, 7, 6, 6, PAL.leafDark);
  blob(c, 7, 6, 5, 5, PAL.leaf);
  R(c, 5, 3, 2, 2, PAL.leafLight);
  R(c, 4, 13, 8, 2, shade(PAL.orange, -20));
  R(c, 5, 15, 6, 6, PAL.orange);
  R(c, 5, 15, 2, 6, shade(PAL.orange, 20));
});

/* ---------- Buildings ---------- */

function roofRows(c: Ctx, w: number, top: number, rows: number, slope: number, color: string): void {
  const dark = shade(color, -26);
  for (let r = 0; r < rows; r++) {
    const inset = Math.max(0, slope - r);
    R(c, inset, top + r, w - inset * 2, 1, r % 4 === 3 ? dark : color);
  }
  R(c, 0, top + rows, w, 2, dark);
}

function windowPane(c: Ctx, x: number, y: number, w = 8, h = 8): void {
  R(c, x, y, w, h, PAL.woodDark);
  R(c, x + 1, y + 1, w - 2, h - 2, PAL.glass);
  R(c, x + Math.floor(w / 2) - 1 + 1, y + 1, 1, h - 2, PAL.woodDark);
  R(c, x + 1, y + Math.floor(h / 2), w - 2, 1, PAL.woodDark);
  R(c, x + 1, y + 1, 2, 1, PAL.white);
}

function door(c: Ctx, x: number, y: number, w = 8, h = 14, color: string = PAL.wood): void {
  R(c, x - 1, y - 1, w + 2, h + 1, PAL.woodDark);
  R(c, x, y, w, h, color);
  R(c, x + 1, y + 1, w - 2, 4, shade(color, 18));
  R(c, x + w - 2, y + Math.floor(h / 2), 1, 1, PAL.yellow);
}

function house(id: string, roof: string, wall: string, boxes: string): void {
  def(id, 48, 52, [3, 2], (c) => {
    R(c, 2, 50, 44, 2, PAL.shadow);
    R(c, 36, 2, 6, 10, PAL.stoneDark);
    R(c, 35, 1, 8, 2, PAL.stone);
    R(c, 4, 26, 40, 24, wall);
    R(c, 4, 26, 40, 3, shade(wall, -28));
    R(c, 4, 48, 40, 2, PAL.stoneDark);
    roofRows(c, 48, 8, 17, 10, roof);
    door(c, 20, 36);
    R(c, 17, 50, 14, 2, PAL.stone);
    windowPane(c, 8, 33);
    windowPane(c, 32, 33);
    for (const x of [8, 32]) {
      R(c, x - 1, 42, 10, 2, PAL.wood);
      R(c, x, 40, 2, 2, boxes);
      R(c, x + 3, 40, 2, 2, PAL.leafLight);
      R(c, x + 6, 40, 2, 2, boxes);
    }
  });
}
house('house_coral', PAL.roofCoral, PAL.wall, PAL.yellow);
house('house_blue', PAL.roofBlue, PAL.cream, PAL.pink);
house('house_green', PAL.roofGreen, PAL.wall, PAL.lilac);
house('cottage', PAL.roofYellow, PAL.white, PAL.pink);

def('library_building', 80, 70, [5, 2], (c) => {
  R(c, 2, 68, 76, 2, PAL.shadow);
  R(c, 4, 30, 72, 38, PAL.stoneLight);
  R(c, 4, 30, 72, 3, PAL.stoneDark);
  roofRows(c, 80, 6, 22, 14, PAL.roofBlue);
  // Gable sign: an open book.
  R(c, 32, 12, 16, 11, PAL.cream);
  R(c, 34, 14, 5, 7, PAL.white);
  R(c, 41, 14, 5, 7, PAL.white);
  R(c, 39, 14, 2, 7, PAL.roofCoral);
  R(c, 35, 16, 3, 1, PAL.stoneDark);
  R(c, 42, 16, 3, 1, PAL.stoneDark);
  R(c, 35, 18, 3, 1, PAL.stoneDark);
  R(c, 42, 18, 3, 1, PAL.stoneDark);
  // Columns.
  for (const x of [8, 24, 52, 68]) {
    R(c, x, 34, 5, 32, PAL.white);
    R(c, x + 4, 34, 1, 32, PAL.stoneDark);
    R(c, x - 1, 33, 7, 2, PAL.stone);
    R(c, x - 1, 65, 7, 2, PAL.stone);
  }
  windowPane(c, 14, 42, 8, 12);
  windowPane(c, 58, 42, 8, 12);
  door(c, 33, 46, 14, 20, PAL.roofBlue);
  R(c, 39, 46, 2, 20, shade(PAL.roofBlue, -30));
  R(c, 28, 66, 24, 2, PAL.stone);
  R(c, 26, 68, 28, 2, PAL.stoneDark);
});

def('greenhouse', 64, 52, [4, 2], (c) => {
  R(c, 2, 50, 60, 2, PAL.shadow);
  // Glass body and arched roof.
  R(c, 3, 22, 58, 28, PAL.glass);
  for (let r = 0; r < 14; r++) {
    const inset = Math.round(Math.pow((13 - r) / 13, 2) * 14);
    R(c, 3 + inset, 8 + r, 58 - inset * 2, 1, r < 3 ? PAL.white : PAL.glass);
  }
  // Plants seen through the glass.
  blob(c, 14, 40, 6, 7, PAL.leafLight);
  blob(c, 50, 38, 7, 8, PAL.leafLight);
  R(c, 12, 34, 2, 2, PAL.pink);
  R(c, 50, 31, 2, 2, PAL.yellow);
  R(c, 46, 36, 2, 2, PAL.lilac);
  // Frame.
  for (const x of [3, 17, 31, 45, 59]) R(c, x, 14, 2, 36, PAL.white);
  R(c, 3, 22, 58, 2, PAL.white);
  R(c, 3, 36, 58, 1, PAL.white);
  R(c, 3, 48, 58, 2, PAL.stoneDark);
  R(c, 6, 26, 3, 6, PAL.white);
  door(c, 27, 34, 10, 16, PAL.glassDark);
});

def('cafe', 64, 56, [4, 2], (c) => {
  R(c, 2, 54, 60, 2, PAL.shadow);
  R(c, 4, 22, 56, 32, PAL.cream);
  R(c, 4, 52, 56, 2, PAL.stoneDark);
  roofRows(c, 64, 4, 16, 8, PAL.roofTeal);
  // Striped awning.
  for (let i = 0; i < 14; i++) R(c, 4 + i * 4, 24, 4, 7, i % 2 ? PAL.white : PAL.pink);
  for (let i = 0; i < 14; i++) R(c, 4 + i * 4, 31, 4, 2, i % 2 ? PAL.cream : PAL.pinkDark);
  // Window with a cup.
  R(c, 8, 36, 24, 13, PAL.woodDark);
  R(c, 9, 37, 22, 11, PAL.glass);
  R(c, 16, 41, 7, 5, PAL.white);
  R(c, 23, 42, 2, 3, PAL.white);
  R(c, 17, 38, 1, 2, PAL.stoneDark);
  R(c, 20, 38, 1, 2, PAL.stoneDark);
  door(c, 42, 38, 10, 16, PAL.roofTeal);
  // Hanging sign.
  R(c, 52, 10, 9, 8, PAL.wood);
  R(c, 54, 12, 5, 4, PAL.cream);
});

def('centre', 64, 56, [4, 2], (c) => {
  R(c, 2, 54, 60, 2, PAL.shadow);
  R(c, 4, 22, 56, 32, PAL.wall);
  R(c, 4, 22, 56, 3, PAL.wallShade);
  R(c, 4, 52, 56, 2, PAL.stoneDark);
  roofRows(c, 64, 4, 16, 10, PAL.roofPurple);
  // Bunting.
  const flags = [PAL.pink, PAL.yellow, PAL.blue, PAL.leafLight, PAL.coral, PAL.lilac];
  for (let i = 0; i < 11; i++) {
    const x = 6 + i * 5;
    const sag = Math.round(Math.sin((i / 10) * Math.PI) * 3);
    R(c, x, 26 + sag, 4, 1, PAL.ink);
    R(c, x, 27 + sag, 4, 2, flags[i % flags.length]);
    R(c, x + 1, 29 + sag, 2, 1, flags[i % flags.length]);
  }
  windowPane(c, 9, 36, 10, 10);
  windowPane(c, 45, 36, 10, 10);
  door(c, 25, 36, 14, 18, PAL.roofPurple);
  R(c, 31, 36, 2, 18, shade(PAL.roofPurple, -30));
});

def('lighthouse', 32, 96, [2, 1], (c) => {
  blob(c, 16, 94, 13, 2, PAL.shadow);
  // Tapered tower with soft teal bands.
  for (let y = 22; y < 94; y++) {
    const half = 7 + Math.round(((y - 22) / 72) * 6);
    const band = Math.floor((y - 22) / 14) % 2 === 1;
    R(c, 16 - half, y, half * 2, 1, band ? PAL.roofTeal : PAL.white);
    R(c, 16 + half - 3, y, 3, 1, band ? shade(PAL.roofTeal, -24) : PAL.wallDark);
  }
  // Gallery and lamp room.
  R(c, 6, 20, 20, 3, PAL.ink);
  R(c, 9, 10, 14, 10, PAL.glow);
  R(c, 9, 10, 1, 10, PAL.ink);
  R(c, 15, 10, 2, 10, PAL.ink);
  R(c, 22, 10, 1, 10, PAL.ink);
  R(c, 11, 12, 3, 5, PAL.white);
  for (let r = 0; r < 7; r++) R(c, 15 - r, 3 + r, 2 + r * 2, 1, PAL.roofCoral);
  R(c, 8, 9, 16, 2, shade(PAL.roofCoral, -26));
  R(c, 15, 0, 2, 4, PAL.ink);
  windowPane(c, 13, 44, 6, 8);
  door(c, 12, 78, 8, 15, PAL.woodDark);
});

/* ---------- Village furniture ---------- */

def('sign', 16, 18, [1, 1], (c) => {
  R(c, 7, 9, 2, 9, PAL.woodDark);
  R(c, 1, 1, 14, 9, PAL.woodDark);
  R(c, 2, 2, 12, 7, PAL.woodLight);
  R(c, 4, 4, 8, 1, PAL.woodDark);
  R(c, 4, 6, 6, 1, PAL.woodDark);
});

def('noticeboard', 32, 28, [2, 1], (c) => {
  R(c, 4, 10, 2, 18, PAL.woodDark);
  R(c, 26, 10, 2, 18, PAL.woodDark);
  R(c, 1, 3, 30, 17, PAL.woodDark);
  R(c, 3, 5, 26, 13, PAL.cream);
  R(c, 5, 7, 6, 5, PAL.pink);
  R(c, 13, 6, 6, 7, PAL.yellow);
  R(c, 21, 8, 6, 6, PAL.blue);
  R(c, 6, 14, 5, 3, PAL.leafLight);
  R(c, 7, 7, 1, 1, PAL.ink);
  R(c, 15, 6, 1, 1, PAL.ink);
  R(c, 23, 8, 1, 1, PAL.ink);
  R(c, 0, 0, 32, 4, PAL.roofGreen);
  R(c, 0, 3, 32, 1, shade(PAL.roofGreen, -26));
});

def('bench', 32, 17, [2, 1], (c) => {
  R(c, 4, 15, 24, 2, PAL.shadow);
  R(c, 2, 1, 28, 2, PAL.wood);
  R(c, 2, 4, 28, 2, PAL.wood);
  R(c, 3, 1, 2, 9, PAL.woodDark);
  R(c, 27, 1, 2, 9, PAL.woodDark);
  R(c, 1, 8, 30, 3, PAL.woodLight);
  R(c, 1, 10, 30, 1, PAL.wood);
  R(c, 4, 11, 2, 5, PAL.woodDark);
  R(c, 26, 11, 2, 5, PAL.woodDark);
});

def('well', 32, 36, [2, 1], (c) => {
  blob(c, 16, 34, 12, 2, PAL.shadow);
  R(c, 6, 5, 2, 16, PAL.woodDark);
  R(c, 24, 5, 2, 16, PAL.woodDark);
  for (let r = 0; r < 6; r++) R(c, 3 + (5 - r), r, 26 - (5 - r) * 2, 1, PAL.roofGreen);
  R(c, 2, 6, 28, 2, shade(PAL.roofGreen, -26));
  R(c, 15, 8, 1, 8, PAL.ink);
  R(c, 13, 15, 5, 4, PAL.wood);
  R(c, 5, 20, 22, 14, PAL.stone);
  R(c, 5, 25, 22, 1, PAL.stoneDark);
  R(c, 5, 30, 22, 1, PAL.stoneDark);
  for (const x of [10, 18, 24]) R(c, x, 20, 1, 5, PAL.stoneDark);
  for (const x of [8, 14, 21]) R(c, x, 26, 1, 4, PAL.stoneDark);
  R(c, 4, 18, 24, 3, PAL.stoneLight);
  R(c, 7, 19, 18, 1, PAL.waterDark);
});

def('lantern', 16, 28, [1, 1], (c) => {
  blob(c, 8, 26, 5, 1, PAL.shadow);
  R(c, 7, 11, 2, 15, '#6f6c7e');
  R(c, 5, 25, 6, 2, '#6f6c7e');
  R(c, 3, 1, 10, 2, '#6f6c7e');
  R(c, 4, 3, 8, 8, '#6f6c7e');
  R(c, 5, 4, 6, 6, PAL.glow);
  R(c, 7, 5, 2, 4, PAL.white);
  R(c, 6, 0, 4, 1, '#6f6c7e');
});

def('fence', 16, 14, [1, 1], (c) => {
  R(c, 0, 4, 16, 2, PAL.white);
  R(c, 0, 9, 16, 2, PAL.white);
  R(c, 2, 1, 3, 13, PAL.cream);
  R(c, 11, 1, 3, 13, PAL.cream);
  R(c, 3, 0, 1, 1, PAL.cream);
  R(c, 12, 0, 1, 1, PAL.cream);
});

def('rock', 16, 12, [1, 1], (c) => {
  blob(c, 8, 7, 7, 4, PAL.stoneDark);
  blob(c, 7, 6, 6, 3, PAL.stone);
  R(c, 4, 4, 3, 1, PAL.stoneLight);
});

def('seed_table', 32, 24, [2, 1], (c) => {
  R(c, 3, 22, 26, 2, PAL.shadow);
  R(c, 3, 12, 2, 11, PAL.woodDark);
  R(c, 27, 12, 2, 11, PAL.woodDark);
  R(c, 1, 9, 30, 4, PAL.woodLight);
  R(c, 1, 12, 30, 1, PAL.wood);
  R(c, 4, 3, 5, 6, PAL.pink);
  R(c, 11, 2, 5, 7, PAL.yellow);
  R(c, 18, 3, 5, 6, PAL.blue);
  R(c, 5, 5, 3, 2, PAL.white);
  R(c, 12, 4, 3, 2, PAL.white);
  R(c, 19, 5, 3, 2, PAL.white);
  R(c, 25, 5, 4, 4, PAL.orange);
  R(c, 26, 2, 2, 3, PAL.leaf);
});

def('picnic_table', 32, 24, [2, 1], (c) => {
  R(c, 3, 22, 26, 2, PAL.shadow);
  R(c, 5, 10, 2, 12, PAL.woodDark);
  R(c, 25, 10, 2, 12, PAL.woodDark);
  R(c, 0, 16, 32, 3, PAL.wood);
  R(c, 2, 4, 28, 7, PAL.white);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) R(c, 2 + i * 4, 4 + j * 4, 4, 3, PAL.pink);
  R(c, 2, 10, 28, 1, PAL.cream);
  R(c, 13, 1, 6, 4, PAL.wood);
  R(c, 14, 0, 4, 1, PAL.woodDark);
});

def('mailbox', 16, 24, [1, 1], (c) => {
  blob(c, 8, 22, 5, 1, PAL.shadow);
  R(c, 7, 12, 2, 11, PAL.woodDark);
  R(c, 2, 3, 12, 9, PAL.blueDark);
  R(c, 3, 2, 10, 1, PAL.blueDark);
  R(c, 3, 4, 10, 7, PAL.blue);
  R(c, 5, 7, 6, 1, PAL.ink);
  R(c, 14, 3, 1, 5, PAL.yellowDark);
  R(c, 13, 3, 2, 2, PAL.yellow);
  // A small heart.
  R(c, 6, 9, 1, 1, PAL.pink);
  R(c, 8, 9, 1, 1, PAL.pink);
  R(c, 6, 10, 3, 1, PAL.pink);
});

def('question_box', 16, 24, [1, 1], (c) => {
  blob(c, 8, 22, 5, 1, PAL.shadow);
  R(c, 7, 13, 2, 10, PAL.woodDark);
  R(c, 2, 2, 12, 12, PAL.woodDark);
  R(c, 3, 3, 10, 10, PAL.yellow);
  // A question mark.
  R(c, 6, 4, 4, 1, PAL.ink);
  R(c, 9, 5, 1, 2, PAL.ink);
  R(c, 7, 7, 2, 1, PAL.ink);
  R(c, 7, 8, 1, 1, PAL.ink);
  R(c, 7, 10, 1, 1, PAL.ink);
  R(c, 4, 12, 8, 1, PAL.woodDark);
});

function campfire(id: string, tall: boolean): void {
  def(id, 24, 24, [1, 1], (c) => {
    blob(c, 12, 21, 11, 3, PAL.stoneDark);
    blob(c, 12, 20, 9, 2, '#5d5a66');
    R(c, 4, 17, 16, 3, PAL.trunk);
    R(c, 6, 15, 12, 3, PAL.trunkDark);
    const top = tall ? 3 : 5;
    blob(c, 12, 12, 5, 12 - top - (tall ? 2 : 3), PAL.ember);
    blob(c, tall ? 11 : 13, 13, 3, 5, PAL.yellow);
    R(c, tall ? 10 : 13, top, 2, 3, PAL.ember);
    R(c, 11, 14, 2, 2, PAL.white);
    R(c, tall ? 16 : 7, tall ? 5 : 7, 1, 1, PAL.yellow);
  });
}
campfire('campfire_0', false);
campfire('campfire_1', true);

def('log_seat', 32, 13, [2, 1], (c) => {
  R(c, 3, 11, 26, 2, PAL.shadow);
  R(c, 2, 3, 28, 8, PAL.trunk);
  R(c, 2, 3, 28, 2, shade(PAL.trunk, 22));
  R(c, 2, 9, 28, 2, PAL.trunkDark);
  blob(c, 4, 7, 3, 4, PAL.woodLight);
  R(c, 3, 6, 2, 2, PAL.wood);
  R(c, 12, 6, 5, 1, PAL.trunkDark);
  R(c, 20, 7, 4, 1, PAL.trunkDark);
});

def('boat', 48, 22, [3, 1], (c) => {
  blob(c, 24, 20, 20, 2, PAL.shadow);
  for (let r = 0; r < 10; r++) {
    const inset = Math.round(Math.pow(r / 9, 2) * 9);
    R(c, 2 + inset, 8 + r, 44 - inset * 2, 1, r < 2 ? PAL.woodLight : r > 7 ? PAL.woodDark : PAL.roofBlue);
  }
  R(c, 5, 10, 38, 2, PAL.woodDark);
  R(c, 14, 9, 3, 4, PAL.wood);
  R(c, 30, 9, 3, 4, PAL.wood);
  R(c, 34, 3, 2, 8, PAL.wood);
  R(c, 33, 1, 4, 3, PAL.woodLight);
});

def('easel', 16, 28, [1, 1], (c) => {
  blob(c, 8, 26, 6, 1, PAL.shadow);
  R(c, 3, 12, 2, 15, PAL.woodDark);
  R(c, 11, 12, 2, 15, PAL.woodDark);
  R(c, 7, 0, 2, 4, PAL.woodDark);
  R(c, 1, 2, 14, 13, PAL.wood);
  R(c, 2, 3, 12, 11, PAL.white);
  R(c, 2, 10, 12, 4, PAL.leafLight);
  R(c, 2, 7, 12, 3, PAL.waterLight);
  R(c, 9, 4, 3, 3, PAL.yellow);
  R(c, 1, 15, 14, 2, PAL.woodLight);
});

def('telescope', 16, 26, [1, 1], (c) => {
  blob(c, 8, 24, 6, 1, PAL.shadow);
  R(c, 7, 11, 2, 13, '#6f6c7e');
  R(c, 4, 20, 2, 5, '#6f6c7e');
  R(c, 10, 20, 2, 5, '#6f6c7e');
  for (let i = 0; i < 10; i++) R(c, 2 + i, 10 - i, 4, 3, i > 7 ? PAL.yellowDark : PAL.blueDark);
  R(c, 12, 0, 3, 3, PAL.glass);
});

def('stone', 16, 26, [1, 1], (c) => {
  blob(c, 8, 24, 6, 1, PAL.shadow);
  blob(c, 8, 13, 6, 12, PAL.stoneDark);
  blob(c, 7, 12, 5, 11, PAL.stone);
  R(c, 5, 8, 5, 1, PAL.stoneLight);
  R(c, 5, 8, 1, 5, PAL.stoneLight);
  R(c, 5, 12, 4, 1, PAL.stoneLight);
  R(c, 8, 10, 1, 3, PAL.stoneLight);
  R(c, 7, 10, 2, 1, PAL.stoneLight);
  R(c, 4, 20, 3, 2, PAL.leaf);
  R(c, 10, 22, 3, 1, PAL.leafLight);
});

def('shell_pile', 16, 12, [0, 0], (c) => {
  blob(c, 5, 8, 3, 2, PAL.pink);
  R(c, 4, 7, 1, 2, PAL.white);
  R(c, 6, 7, 1, 2, PAL.white);
  blob(c, 11, 6, 2, 2, PAL.white);
  R(c, 11, 6, 1, 1, PAL.cream);
  blob(c, 10, 10, 2, 1, PAL.lilac);
});

/* ---------- Library interior ---------- */

function bookshelf(id: string, accent: string): void {
  def(id, 32, 40, [2, 1], (c) => {
    R(c, 0, 0, 32, 40, PAL.woodDark);
    R(c, 1, 1, 30, 3, accent);
    const colors = [PAL.roofCoral, PAL.roofBlue, PAL.roofGreen, PAL.yellow, PAL.lilac, PAL.cream, PAL.roofTeal, PAL.pink];
    const rnd = seeded(accent.charCodeAt(2) * 31 + accent.charCodeAt(4));
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = 6 + shelf * 11;
      R(c, 2, y, 28, 9, shade(PAL.woodDark, -22));
      let x = 2;
      while (x < 29) {
        const w = 2 + Math.floor(rnd() * 2);
        const h = 6 + Math.floor(rnd() * 3);
        if (rnd() > 0.12) {
          const col = colors[Math.floor(rnd() * colors.length)];
          R(c, x, y + 9 - h, Math.min(w, 30 - x), h, col);
          R(c, x, y + 9 - h + 2, Math.min(w, 30 - x), 1, shade(col, -30));
        }
        x += w + (rnd() > 0.8 ? 1 : 0);
      }
      R(c, 1, y + 9, 30, 2, PAL.wood);
    }
  });
}
bookshelf('bookshelf_a', PAL.roofCoral);
bookshelf('bookshelf_b', PAL.roofBlue);
bookshelf('bookshelf_c', PAL.roofGreen);
bookshelf('bookshelf_d', PAL.yellow);
bookshelf('bookshelf_e', PAL.lilac);
bookshelf('bookshelf_f', PAL.roofTeal);

def('table_round', 32, 26, [2, 1], (c) => {
  blob(c, 16, 24, 11, 2, PAL.shadow);
  R(c, 14, 12, 4, 12, PAL.woodDark);
  R(c, 10, 22, 12, 2, PAL.woodDark);
  blob(c, 16, 9, 15, 7, PAL.wood);
  blob(c, 16, 8, 15, 6, PAL.woodLight);
  R(c, 8, 5, 5, 6, PAL.white);
  R(c, 15, 4, 5, 6, PAL.yellow);
  R(c, 21, 6, 5, 6, PAL.pink);
  R(c, 9, 7, 3, 1, PAL.stoneDark);
  R(c, 16, 6, 3, 1, PAL.woodDark);
});

def('lectern', 16, 26, [1, 1], (c) => {
  blob(c, 8, 24, 6, 1, PAL.shadow);
  R(c, 6, 10, 4, 14, PAL.woodDark);
  R(c, 3, 23, 10, 2, PAL.wood);
  R(c, 1, 6, 14, 5, PAL.wood);
  R(c, 2, 3, 6, 5, PAL.white);
  R(c, 8, 3, 6, 5, PAL.cream);
  R(c, 7, 3, 2, 5, PAL.roofCoral);
  R(c, 3, 5, 3, 1, PAL.stoneDark);
  R(c, 10, 5, 3, 1, PAL.stoneDark);
});

def('diagram_stand', 32, 34, [2, 1], (c) => {
  blob(c, 16, 32, 11, 1, PAL.shadow);
  R(c, 5, 22, 2, 11, PAL.woodDark);
  R(c, 25, 22, 2, 11, PAL.woodDark);
  R(c, 1, 1, 30, 22, PAL.woodDark);
  R(c, 2, 2, 28, 20, PAL.white);
  blob(c, 9, 10, 4, 4, PAL.pink);
  blob(c, 22, 9, 4, 4, PAL.blue);
  blob(c, 16, 16, 3, 3, PAL.yellow);
  R(c, 12, 11, 7, 1, PAL.stoneDark);
  R(c, 4, 19, 10, 1, PAL.stoneDark);
});

def('armchair', 16, 20, [1, 1], (c) => {
  blob(c, 8, 18, 7, 1, PAL.shadow);
  R(c, 2, 2, 12, 12, PAL.roofTeal);
  R(c, 3, 3, 10, 3, shade(PAL.roofTeal, 22));
  R(c, 1, 8, 3, 9, shade(PAL.roofTeal, -22));
  R(c, 12, 8, 3, 9, shade(PAL.roofTeal, -22));
  R(c, 4, 11, 8, 5, PAL.cream);
  R(c, 3, 17, 2, 2, PAL.woodDark);
  R(c, 11, 17, 2, 2, PAL.woodDark);
});

def('globe', 16, 22, [1, 1], (c) => {
  blob(c, 8, 20, 5, 1, PAL.shadow);
  R(c, 7, 14, 2, 5, PAL.woodDark);
  R(c, 4, 19, 8, 2, PAL.wood);
  blob(c, 8, 8, 6, 6, PAL.water);
  blob(c, 6, 6, 2, 2, PAL.leafLight);
  blob(c, 10, 10, 2, 2, PAL.leafLight);
  R(c, 5, 4, 2, 1, PAL.waterLight);
});

def('door_mat', 32, 10, [0, 0], (c) => {
  R(c, 2, 1, 28, 8, PAL.roofGreen);
  R(c, 4, 3, 24, 4, shade(PAL.roofGreen, 26));
  R(c, 2, 1, 28, 1, shade(PAL.roofGreen, -26));
}, true);

/* ---------- Collectibles and markers ---------- */

def('brush', 12, 12, [0, 0], (c) => {
  for (let i = 0; i < 6; i++) R(c, 5 + i, 6 - i, 2, 2, PAL.wood);
  R(c, 4, 6, 2, 2, PAL.stoneLight);
  R(c, 3, 7, 2, 2, PAL.stoneLight);
  R(c, 1, 8, 3, 3, PAL.pink);
  R(c, 1, 10, 2, 1, PAL.pinkDark);
});

def('postcard', 12, 10, [0, 0], (c) => {
  R(c, 0, 0, 12, 10, PAL.woodDark);
  R(c, 1, 1, 10, 8, PAL.white);
  R(c, 2, 2, 5, 3, PAL.waterLight);
  R(c, 2, 5, 5, 2, PAL.leafLight);
  R(c, 5, 2, 1, 1, PAL.yellow);
  R(c, 8, 2, 2, 2, PAL.pink);
  R(c, 8, 6, 2, 1, PAL.stoneDark);
});

def('sparkle', 7, 7, [0, 0], (c) => {
  R(c, 3, 0, 1, 7, PAL.glow);
  R(c, 0, 3, 7, 1, PAL.glow);
  R(c, 2, 2, 3, 3, PAL.white);
});

def('star', 3, 3, [0, 0], (c) => {
  R(c, 1, 0, 1, 3, PAL.white);
  R(c, 0, 1, 3, 1, PAL.white);
});

/* ---------- Item icons (16×16) ---------- */

def('painting', 16, 16, [0, 0], (c) => {
  R(c, 1, 2, 14, 12, PAL.woodDark);
  R(c, 2, 3, 12, 10, PAL.waterLight);
  R(c, 2, 9, 12, 4, PAL.leafLight);
  blob(c, 8, 9, 3, 3, PAL.yellow);
  R(c, 2, 10, 12, 3, PAL.leafLight);
  R(c, 3, 4, 3, 1, PAL.white);
});

def('music_box', 16, 16, [0, 0], (c) => {
  R(c, 2, 8, 12, 7, PAL.wood);
  R(c, 2, 8, 12, 2, PAL.woodLight);
  R(c, 3, 3, 10, 5, PAL.lilac);
  R(c, 3, 3, 10, 1, PAL.lilacDark);
  R(c, 7, 11, 2, 2, PAL.yellow);
  R(c, 14, 10, 2, 1, PAL.ink);
  R(c, 6, 1, 1, 3, PAL.ink);
  R(c, 6, 1, 3, 1, PAL.ink);
  R(c, 5, 4, 2, 1, PAL.ink);
});

def('pin', 16, 16, [0, 0], (c) => {
  blob(c, 8, 7, 5, 5, PAL.pinkDark);
  blob(c, 8, 6, 5, 4, PAL.pink);
  R(c, 7, 5, 2, 3, PAL.yellow);
  R(c, 8, 12, 1, 4, PAL.stoneDark);
});

def('book', 16, 16, [0, 0], (c) => {
  R(c, 2, 2, 12, 12, PAL.roofBlue);
  R(c, 2, 2, 2, 12, shade(PAL.roofBlue, -30));
  R(c, 4, 12, 10, 1, PAL.white);
  R(c, 6, 5, 6, 3, PAL.cream);
  R(c, 7, 6, 4, 1, PAL.stoneDark);
});

def('windchime', 16, 16, [0, 0], (c) => {
  R(c, 7, 0, 2, 2, PAL.ink);
  R(c, 3, 2, 10, 2, PAL.wood);
  for (const [x, len] of [[4, 8], [7, 11], [10, 6], [12, 9]] as const) {
    R(c, x, 4, 1, len, PAL.glassDark);
    R(c, x, 4 + len - 2, 1, 2, PAL.stoneLight);
  }
});

def('birdbath', 16, 16, [0, 0], (c) => {
  R(c, 6, 7, 4, 7, PAL.stone);
  R(c, 4, 13, 8, 2, PAL.stoneDark);
  R(c, 1, 4, 14, 3, PAL.stoneLight);
  R(c, 3, 4, 10, 1, PAL.water);
  R(c, 9, 1, 3, 3, PAL.blue);
  R(c, 12, 2, 1, 1, PAL.yellow);
});

def('birdhouse', 16, 16, [0, 0], (c) => {
  R(c, 7, 10, 2, 6, PAL.woodDark);
  R(c, 3, 5, 10, 7, PAL.cream);
  for (let r = 0; r < 5; r++) R(c, 6 - r + 1, r, 2 + r * 2, 1, PAL.roofCoral);
  R(c, 1, 5, 14, 1, shade(PAL.roofCoral, -26));
  R(c, 7, 7, 2, 2, PAL.ink);
  R(c, 6, 10, 4, 1, PAL.wood);
});

def('stepping', 16, 16, [0, 0], (c) => {
  blob(c, 5, 5, 4, 2, PAL.stone);
  blob(c, 11, 9, 4, 2, PAL.stone);
  blob(c, 5, 13, 4, 2, PAL.stone);
  R(c, 3, 4, 3, 1, PAL.stoneLight);
  R(c, 9, 8, 3, 1, PAL.stoneLight);
  R(c, 3, 12, 3, 1, PAL.stoneLight);
}, true);

def('teacup', 16, 16, [0, 0], (c) => {
  R(c, 2, 12, 12, 2, PAL.cream);
  R(c, 3, 6, 9, 6, PAL.white);
  R(c, 4, 12, 7, 1, PAL.white);
  R(c, 12, 7, 2, 1, PAL.white);
  R(c, 13, 8, 1, 2, PAL.white);
  R(c, 12, 10, 2, 1, PAL.white);
  R(c, 4, 7, 7, 1, PAL.wood);
  R(c, 3, 9, 9, 1, PAL.pink);
  R(c, 6, 2, 1, 3, PAL.stoneLight);
  R(c, 9, 1, 1, 3, PAL.stoneLight);
});

def('star_jar', 16, 16, [0, 0], (c) => {
  R(c, 5, 1, 6, 2, PAL.wood);
  R(c, 3, 3, 10, 12, PAL.glass);
  R(c, 3, 3, 1, 12, PAL.glassDark);
  R(c, 12, 3, 1, 12, PAL.glassDark);
  R(c, 3, 14, 10, 1, PAL.glassDark);
  for (const [x, y] of [[5, 6], [9, 5], [7, 9], [10, 11], [5, 12]] as const) {
    R(c, x, y, 1, 1, PAL.yellow);
    R(c, x - 1, y, 3, 1, PAL.glow);
    R(c, x, y - 1, 1, 3, PAL.glow);
    R(c, x, y, 1, 1, PAL.yellowDark);
  }
});

def('shell', 16, 16, [0, 0], (c) => {
  blob(c, 8, 8, 6, 5, PAL.pinkDark);
  blob(c, 8, 7, 6, 4, PAL.pink);
  for (const x of [4, 6, 8, 10, 12]) R(c, x, 4 + Math.abs(x - 8) / 2, 1, 7 - Math.abs(x - 8) / 2, PAL.white);
  R(c, 6, 12, 4, 2, PAL.cream);
});

/** Draws a registered picture at an offset. Unknown names draw nothing rather than throwing. */
export function drawArt(ctx: Ctx, id: string, ox = 0, oy = 0): void {
  const art = ART[id];
  if (!art) return;
  ctx.save();
  ctx.translate(ox, oy);
  art.draw(ctx);
  ctx.restore();
}
