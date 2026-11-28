import * as Phaser from 'phaser';
import { NPC_BY_ID } from '@/data/npcs';
import { GARDEN_SIZE, ITEM_BY_ID } from '@/data/world/items';
import { MAPS } from '@/data/world/maps';
import { useGameStore } from '@/state/gameStore';
import { useSettingsStore } from '@/state/settingsStore';
import { useUiStore, worldIsBlocked } from '@/state/uiStore';
import { TILE, type Direction, type LocationId, type MapDef, type MapObject } from '@/types/game';
import { ART } from '../art/objects';
import { artKey } from '../art/textures';
import { bakeGround, bakeSparkle } from '../art/tiles';
import { bridge } from '../bridge';
import { nearest, type Interactable } from '../entities/Interactable';
import { NPC } from '../entities/NPC';
import { PLAYER_SPEED, Player } from '../entities/Player';
import { audio } from '../systems/AudioSystem';
import { buildSolidGrid, footprintOf, interactionPoint, isRemovedWhenCollected, tileToFeet } from '../systems/collision';
import { promptFor, runInteraction } from '../systems/InteractionSystem';
import { MovementSystem } from '../systems/MovementSystem';

export interface SceneStart {
  spawn?: string;
  /** Resume exactly where the save left off. */
  resume?: boolean;
}

/** Where the player's personal garden plot sits on the village map. */
export const GARDEN_PLOT = { x: 8, y: 22 };

/**
 * One class drives all five locations; each location is a tiny subclass that names its map.
 * The scene draws the world and reports what the player is near. Everything the player reads
 * is rendered by React on top (see docs/ARCHITECTURE.md).
 */
export class WorldScene extends Phaser.Scene {
  private map!: MapDef;
  private player!: Player;
  private movement!: MovementSystem;
  private npcs: NPC[] = [];
  private interactables: Interactable[] = [];
  private focus: Interactable | null = null;
  private pending: Interactable | null = null;
  private startData: SceneStart = {};
  private leaving = false;
  private cleanup: Array<() => void> = [];
  private gardenSprites: Phaser.GameObjects.Image[] = [];
  private sinceFlush = 0;

  constructor(key: string, private readonly locationId: LocationId) {
    super(key);
  }

  init(data: SceneStart): void {
    this.startData = data ?? {};
    this.npcs = [];
    this.interactables = [];
    this.focus = null;
    this.pending = null;
    this.leaving = false;
    this.cleanup = [];
    this.gardenSprites = [];
  }

  create(): void {
    const map = (this.map = MAPS[this.locationId]);
    const game = useGameStore.getState();
    const reduced = () => useSettingsStore.getState().reducedMotion;
    const pxW = map.width * TILE;
    const pxH = map.height * TILE;

    // Ground, baked once per map.
    const groundKey = `ground_${map.id}`;
    if (!this.textures.exists(groundKey)) {
      const g = this.textures.createCanvas(groundKey, pxW, pxH)!;
      bakeGround(g.getContext(), map);
      g.refresh();
      const s = this.textures.createCanvas(`${groundKey}_sparkle`, pxW, pxH)!;
      bakeSparkle(s.getContext(), map);
      s.refresh();
    }
    this.add.image(0, 0, groundKey).setOrigin(0).setDepth(-1000);
    const sparkle = this.add.image(0, 0, `${groundKey}_sparkle`).setOrigin(0).setDepth(-999);
    if (!reduced()) {
      this.tweens.add({ targets: sparkle, alpha: 0.25, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    // Objects and people.
    for (const obj of map.objects) {
      if (game.collected.includes(obj.id) && isRemovedWhenCollected(obj)) continue;
      this.addObject(obj, reduced());
    }

    // Player.
    const start = this.resolveStart(map);
    this.player = new Player(this, start.x, start.y, start.facing, game.profile.appearance);
    this.movement = new MovementSystem(buildSolidGrid(map, game.collected), map.width, map.height);
    this.movement.onInteract = () => this.interact();
    if (this.movement.collides(this.player.x, this.player.y)) {
      const safe = map.spawns.default;
      const feet = tileToFeet(safe.x, safe.y);
      this.player.x = feet.x;
      this.player.y = feet.y;
    }

    // Camera.
    const cam = this.cameras.main;
    cam.setBackgroundColor(map.id === 'library' ? '#2b3442' : '#4c8856');
    cam.setRoundPixels(true);
    this.layoutCamera();
    cam.startFollow(this.player.sprite, true, 1, 1, 0, 10);
    this.scale.on('resize', this.layoutCamera, this);

    if (map.dusk) this.addDusk(pxW, pxH, reduced());
    if (map.id === 'village') this.drawGarden();
    if (!reduced()) cam.fadeIn(220, 20, 28, 40);

    // Input: click or tap to walk, or to use something.
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointer(p));

    // Wiring to the stores and the bridge.
    this.cleanup.push(
      bridge.on('interact', () => this.interact()),
      bridge.on('flush', () => this.flush()),
      useGameStore.subscribe((s, prev) => {
        if (s.profile.appearance !== prev.profile.appearance) this.player.setAppearance(s.profile.appearance);
        if (s.collected !== prev.collected) this.removeCollected(s.collected);
        if (s.garden !== prev.garden && map.id === 'village') this.drawGarden();
      }),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.flush();
      this.scale.off('resize', this.layoutCamera, this);
      this.movement.destroy();
      this.cleanup.forEach((off) => off());
      useUiStore.getState().setPrompt(null);
    });

    // Tell the rest of the game where we are.
    const firstVisit = !game.discovered.includes(map.id);
    game.setPosition(map.id, this.player.x, this.player.y, this.player.facing);
    game.discover(map.id);
    if (firstVisit) useUiStore.getState().toast(`${map.name} — ${map.tagline}`);
    audio.setAmbience(map.ambience);
  }

  private resolveStart(map: MapDef): { x: number; y: number; facing: Direction } {
    const game = useGameStore.getState();
    if (this.startData.resume && game.location === map.id && game.x > 0 && game.y > 0
      && game.x < map.width * TILE && game.y < map.height * TILE) {
      return { x: game.x, y: game.y, facing: game.facing };
    }
    const spawn = map.spawns[this.startData.spawn ?? 'default'] ?? map.spawns.default;
    return { ...tileToFeet(spawn.x, spawn.y), facing: spawn.facing };
  }

  private addObject(obj: MapObject, reduced: boolean): void {
    const parts: Phaser.GameObjects.GameObject[] = [];
    const point = interactionPoint(obj);
    let bounds: Phaser.Geom.Rectangle;

    if (obj.npc) {
      const def = NPC_BY_ID[obj.npc];
      if (!def) return;
      const feet = tileToFeet(obj.x, obj.y);
      const npc = new NPC(this, def, feet.x, feet.y, obj.facing ?? 'down');
      this.npcs.push(npc);
      parts.push(npc.sprite);
      bounds = new Phaser.Geom.Rectangle(feet.x - 9, feet.y - 22, 18, 24);
    } else {
      const art = obj.art ? ART[obj.art] : undefined;
      if (!art || !obj.art) return;
      const [fw] = footprintOf(obj);
      const px = obj.x * TILE + (Math.max(1, fw) * TILE - art.w) / 2;
      const py = (obj.y + 1) * TILE;
      const img = this.add.image(Math.round(px), py, artKey(obj.art)).setOrigin(0, 1);
      img.setDepth(art.flat ? -500 : py - 2);
      parts.push(img);
      bounds = new Phaser.Geom.Rectangle(px - 2, py - art.h - 2, art.w + 4, art.h + 6);

      if (obj.art === 'campfire_0' && !reduced) {
        let flip = false;
        this.time.addEvent({ delay: 260, loop: true, callback: () => img.setTexture(artKey((flip = !flip) ? 'campfire_1' : 'campfire_0')) });
      }
      if (obj.interaction?.type === 'collect' && isRemovedWhenCollected(obj)) {
        const glint = this.add.image(px + art.w / 2, py - art.h - 4, artKey('sparkle')).setDepth(py + 20);
        if (!reduced) this.tweens.add({ targets: glint, y: glint.y - 3, alpha: 0.4, duration: 900, yoyo: true, repeat: -1 });
        parts.push(glint);
      }
    }
    if (obj.npc || obj.interaction) this.interactables.push({ def: obj, cx: point.x, cy: point.y, parts, bounds });
  }

  private removeCollected(collected: string[]): void {
    let changed = false;
    this.interactables = this.interactables.filter((it) => {
      if (!collected.includes(it.def.id) || !isRemovedWhenCollected(it.def)) return true;
      it.parts.forEach((p) => p.destroy());
      changed = true;
      return false;
    });
    if (changed) this.focus = null;
  }

  /** Shows the player's own garden on the plot beside their cottage. */
  private drawGarden(): void {
    this.gardenSprites.forEach((s) => s.destroy());
    this.gardenSprites = [];
    for (const placed of useGameStore.getState().garden) {
      const item = ITEM_BY_ID[placed.itemId];
      const art = item ? ART[item.art] : undefined;
      if (!item || !art || placed.x >= GARDEN_SIZE.cols || placed.y >= GARDEN_SIZE.rows) continue;
      const scale = Math.min(1, 20 / Math.max(art.w, art.h));
      const px = (GARDEN_PLOT.x + placed.x) * TILE + 8;
      const py = (GARDEN_PLOT.y + placed.y + 1) * TILE - 1;
      const img = this.add.image(px, py, artKey(item.art)).setOrigin(0.5, 1).setScale(scale);
      img.setDepth(art.flat ? -500 : py - 6);
      this.gardenSprites.push(img);
    }
  }

  private addDusk(pxW: number, pxH: number, reduced: boolean): void {
    this.add.rectangle(-400, -400, pxW + 800, pxH + 800, 0x2e3a5c, 0.3).setOrigin(0).setDepth(90000);
    const rnd = new Phaser.Math.RandomDataGenerator(['horizon']);
    for (let i = 0; i < 46; i++) {
      const star = this.add.image(rnd.between(4, pxW - 4), rnd.between(2, 6 * TILE), artKey('star')).setDepth(90001).setAlpha(rnd.realInRange(0.5, 1));
      if (!reduced && i % 3 === 0) {
        this.tweens.add({ targets: star, alpha: 0.2, duration: rnd.between(1400, 3200), yoyo: true, repeat: -1 });
      }
    }
    // The lighthouse lamp glows through the dusk.
    const lamp = this.map.objects.find((o) => o.art === 'lighthouse');
    if (lamp) {
      const glow = this.add.circle((lamp.x + 1) * TILE, (lamp.y + 1) * TILE - 80, 14, 0xffe9a6, 0.35).setDepth(90002);
      if (!reduced) this.tweens.add({ targets: glow, alpha: 0.12, scale: 1.25, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  private layoutCamera = (): void => {
    const cam = this.cameras.main;
    const { width, height } = this.scale;
    const zoom = Math.max(2, Math.min(4, Math.floor(Math.min(width / 300, height / 190))));
    cam.setZoom(zoom);
    const viewW = width / zoom;
    const viewH = height / zoom;
    const mapW = this.map.width * TILE;
    const mapH = this.map.height * TILE;
    // Centre maps that are smaller than the screen.
    const bx = mapW < viewW ? -(viewW - mapW) / 2 : 0;
    const by = mapH < viewH ? -(viewH - mapH) / 2 : 0;
    cam.setBounds(bx, by, Math.max(mapW, viewW), Math.max(mapH, viewH));
  };

  private onPointer(p: Phaser.Input.Pointer): void {
    if (worldIsBlocked() || this.leaving) return;
    audio.unlock();
    const world = this.cameras.main.getWorldPoint(p.x, p.y);
    const hit = this.interactables.find((it) => it.bounds.contains(world.x, world.y)) ?? null;
    if (hit) {
      if (Math.hypot(hit.cx - this.player.x, hit.cy - this.player.y) < 28) {
        runInteraction(hit.def);
        return;
      }
      this.pending = hit;
      this.movement.target = { x: hit.cx, y: hit.cy + 8 };
      return;
    }
    this.pending = null;
    this.movement.target = { x: world.x, y: world.y };
  }

  private interact(): void {
    if (worldIsBlocked() || this.leaving) return;
    audio.unlock();
    const target = this.focus ?? nearest(this.interactables, this.player.x, this.player.y - 3);
    if (target) runInteraction(target.def);
  }

  /** Writes the player's exact position into the store so a save captures it. */
  private flush(): void {
    if (!this.player || this.leaving) return;
    useGameStore.getState().setPosition(this.map.id, this.player.x, this.player.y, this.player.facing);
    this.sinceFlush = 0;
  }

  private leave(to: LocationId, spawn: string): void {
    if (this.leaving) return;
    this.leaving = true;
    useUiStore.getState().setPrompt(null);
    const go = () => bridge.emit('travel', { to, spawn });
    if (useSettingsStore.getState().reducedMotion) {
      go();
    } else {
      this.cameras.main.fadeOut(180, 20, 28, 40);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, go);
    }
  }

  update(_time: number, deltaMs: number): void {
    if (this.leaving) return;
    const dt = Math.min(deltaMs, 50) / 1000;
    const moved = this.movement.step(this.player, dt, PLAYER_SPEED);
    this.player.sync(moved, dt);
    for (const npc of this.npcs) npc.lookAt(this.player.x, this.player.y);

    if (moved) {
      this.sinceFlush += dt;
      if (this.sinceFlush > 2) this.flush();
      const tx = Math.floor(this.player.x / TILE);
      const ty = Math.floor((this.player.y - 2) / TILE);
      for (const exit of this.map.exits) {
        if (tx >= exit.x && tx < exit.x + exit.w && ty >= exit.y && ty < exit.y + exit.h) {
          this.leave(exit.to, exit.spawn);
          return;
        }
      }
    } else if (this.sinceFlush > 0) {
      this.flush();
    }

    // Walking to something that was clicked: use it on arrival.
    if (this.pending && Math.hypot(this.pending.cx - this.player.x, this.pending.cy - this.player.y) < 24) {
      const target = this.pending;
      this.pending = null;
      this.movement.target = null;
      runInteraction(target.def);
    } else if (this.pending && !this.movement.target) {
      this.pending = null;
    }

    const blocked = worldIsBlocked();
    const focus = blocked ? null : nearest(this.interactables, this.player.x, this.player.y - 3);
    if (focus !== this.focus || blocked) {
      this.focus = focus;
      useUiStore.getState().setPrompt(focus ? promptFor(focus.def) : null);
    }
  }
}
