import { worldIsBlocked } from '@/state/uiStore';
import { TILE, type Direction } from '@/types/game';
import { virtualInput } from '../bridge';

const MOVE_KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable;
}

function isControl(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return Boolean(el && el.tagName && (el.tagName === 'BUTTON' || el.tagName === 'A' || isTyping(el)));
}

export interface Mover {
  x: number;
  y: number;
  facing: Direction;
}

/**
 * Walking and collision. Keyboard is read with our own listeners rather than Phaser's, because
 * Phaser captures keys globally and would swallow the letters W, A, S, D and E while the player is
 * typing in their journal.
 */
export class MovementSystem {
  private held = new Set<string>();
  /** A point the player is walking towards after a click or tap. */
  target: { x: number; y: number } | null = null;
  private stuckFor = 0;
  onInteract: (() => void) | null = null;

  constructor(private solid: boolean[][], private cols: number, private rows: number) {
    window.addEventListener('keydown', this.keyDown);
    window.addEventListener('keyup', this.keyUp);
    window.addEventListener('blur', this.clear);
  }

  destroy(): void {
    window.removeEventListener('keydown', this.keyDown);
    window.removeEventListener('keyup', this.keyUp);
    window.removeEventListener('blur', this.clear);
  }

  private clear = (): void => {
    this.held.clear();
  };

  private keyDown = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (worldIsBlocked() || isTyping(e.target)) return;
    if (MOVE_KEYS[e.key]) {
      this.held.add(e.key);
      this.target = null;
      if (e.key.startsWith('Arrow')) e.preventDefault();
      return;
    }
    if (e.repeat) return;
    const interact = e.key === 'e' || e.key === 'E' || ((e.key === 'Enter' || e.key === ' ') && !isControl(e.target));
    if (interact) {
      e.preventDefault();
      this.onInteract?.();
    }
  };

  private keyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.key);
    // Letter keys can be released in a different case if Shift changed meanwhile.
    this.held.delete(e.key.toLowerCase());
    this.held.delete(e.key.toUpperCase());
  };

  private blockedAt(tx: number, ty: number): boolean {
    if (tx < 0 || ty < 0 || tx >= this.cols || ty >= this.rows) return true;
    return this.solid[ty][tx];
  }

  /** True if a player standing with their feet at (x, y) would overlap something solid. */
  collides(x: number, y: number): boolean {
    const left = Math.floor((x - 5) / TILE);
    const right = Math.floor((x + 4) / TILE);
    const top = Math.floor((y - 5) / TILE);
    const bottom = Math.floor((y - 1) / TILE);
    return this.blockedAt(left, top) || this.blockedAt(right, top) || this.blockedAt(left, bottom) || this.blockedAt(right, bottom);
  }

  /** Advances the mover. Returns true if they actually moved this frame. */
  step(m: Mover, dt: number, speed: number): boolean {
    if (worldIsBlocked()) {
      this.held.clear();
      this.target = null;
      return false;
    }
    let dx = virtualInput.x;
    let dy = virtualInput.y;
    for (const k of this.held) {
      dx += MOVE_KEYS[k][0];
      dy += MOVE_KEYS[k][1];
    }
    dx = Math.sign(dx);
    dy = Math.sign(dy);
    if (dx !== 0 || dy !== 0) this.target = null;

    if (dx === 0 && dy === 0 && this.target) {
      const tx = this.target.x - m.x;
      const ty = this.target.y - m.y;
      const dist = Math.hypot(tx, ty);
      if (dist < 2) {
        this.target = null;
        return false;
      }
      dx = tx / dist;
      dy = ty / dist;
    } else if (dx !== 0 && dy !== 0) {
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    }
    if (dx === 0 && dy === 0) return false;

    if (Math.abs(dx) > Math.abs(dy)) m.facing = dx > 0 ? 'right' : 'left';
    else m.facing = dy > 0 ? 'down' : 'up';

    const stepX = dx * speed * dt;
    const stepY = dy * speed * dt;
    let moved = false;
    if (stepX !== 0 && !this.collides(m.x + stepX, m.y)) {
      m.x += stepX;
      moved = true;
    }
    if (stepY !== 0 && !this.collides(m.x, m.y + stepY)) {
      m.y += stepY;
      moved = true;
    }
    if (this.target) {
      this.stuckFor = moved ? 0 : this.stuckFor + dt;
      if (this.stuckFor > 0.25) {
        this.target = null;
        this.stuckFor = 0;
      }
    }
    return moved;
  }
}
