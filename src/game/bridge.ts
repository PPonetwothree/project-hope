import type { LocationId } from '@/types/game';

/**
 * THE REACT ↔ PHASER BOUNDARY (see docs/ARCHITECTURE.md).
 *
 * State lives in the Zustand stores. This file carries only the handful of one-shot commands that are
 * not state, plus the touch D-pad's current direction. React never holds a Phaser object and Phaser
 * never touches the DOM; if you find yourself wanting either, add an event here instead.
 */
export interface BridgeEvents {
  /** Move the player to another location. Handled by GameRoot. */
  travel: { to: LocationId; spawn: string };
  /** The on-screen "interact" button was pressed. Handled by the active scene. */
  interact: undefined;
  /** Ask the active scene to write the player's exact position into the game store (before saving). */
  flush: undefined;
}

type Handler<K extends keyof BridgeEvents> = (payload: BridgeEvents[K]) => void;

class Bridge {
  private handlers: { [K in keyof BridgeEvents]?: Set<Handler<K>> } = {};

  on<K extends keyof BridgeEvents>(event: K, handler: Handler<K>): () => void {
    const set = (this.handlers[event] ??= new Set() as never) as Set<Handler<K>>;
    set.add(handler);
    return () => set.delete(handler);
  }

  emit<K extends keyof BridgeEvents>(event: K, ...payload: BridgeEvents[K] extends undefined ? [] : [BridgeEvents[K]]): void {
    const set = this.handlers[event] as Set<Handler<K>> | undefined;
    set?.forEach((h) => h(payload[0] as BridgeEvents[K]));
  }
}

export const bridge = new Bridge();

/** Written by the touch D-pad, read by MovementSystem every frame. Values are -1, 0 or 1. */
export const virtualInput = { x: 0, y: 0 };
