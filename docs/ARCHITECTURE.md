# Architecture

Owner: Agent 0 / Agent 7.

## Stack

TypeScript · Vite · Phaser 3 (world) · React (all interface) · Zustand (state) · Dexie/IndexedDB
(persistence) · Zod (runtime validation) · plain CSS with design tokens · Vitest · Playwright.

No server. No network requests after load. No third-party runtime services.

## The one rule: a single game state

```
            ┌────────────────────────── Zustand stores (single source of truth) ───────────────────────────┐
            │ gameStore      profile, position, quests, inventory, garden, flags      → IndexedDB          │
            │ journalStore   Quiet Corner entries                                     → IndexedDB          │
            │ notebookStore  My Care Notebook                                         → IndexedDB          │
            │ settingsStore  accessibility + audio preferences                        → localStorage       │
            │ uiStore        which screen / overlay is open (transient, never saved)                       │
            └──────────────▲───────────────────────────────────────────────▲──────────────────────────────┘
                           │ read + actions                                │ read + actions
                 ┌─────────┴─────────┐        bridge.ts (typed events)   ┌──┴───────────────┐
                 │ Phaser (canvas)   │◄─────────────────────────────────►│ React (DOM)      │
                 │ world, movement,  │   travel · virtual input · sfx    │ menus, dialogue, │
                 │ collisions, NPCs  │                                   │ activities, HUD  │
                 └───────────────────┘                                   └──────────────────┘
```

### React ↔ Phaser integration boundary

* **Phaser owns** the canvas: tiles, sprites, movement, collision, proximity detection, world audio.
* **React owns** every piece of text the player reads or types: dialogue, menus, mini-games, journal,
  library, notebook, settings. This keeps all of it reachable by keyboard and screen readers.
* **Neither touches the other's objects.** React never holds a Phaser object; Phaser never touches the DOM.
* They communicate in exactly two ways:
  1. **Stores.** Both read state and call store actions. Phaser subscribes to the few slices it needs
     (overlay open → freeze input; appearance → redraw sprite; collected items → hide; settings → audio/motion).
  2. **`src/game/bridge.ts`.** A small typed event emitter for one-shot commands that are not state:
     `travel`, `interact` (HUD button), `sfx`, plus a mutable `virtualInput` object written by the touch D-pad.
* An interaction flows: `InteractionSystem` finds the nearest interactable → `runInteraction()` →
  `DialogueSystem` / `QuestSystem` call store actions → React renders the result.

## Data-driven content

Everything the designers own is data in `src/data`, validated by Zod schemas in `src/types`:

| Data | File | Schema |
|---|---|---|
| Quests | `data/quests` | `QuestSchema` |
| Dialogue scripts | `data/dialogues` | `DialogueScriptSchema` |
| NPCs | `data/npcs` | `NpcSchema` |
| Maps | `data/world` | `MapSchema` |
| Items / rewards | `data/world/items.ts` | `ItemSchema` |
| Educational lessons | `data/educational-content` | `LessonSchema` |
| Mini-game content | `data/minigames` | per-game types |

`src/tests/data-integrity.test.ts` checks every cross-reference (quest → reward, dialogue → node,
map → NPC, activity → registry) so broken links fail the build rather than reach a player.

## Clinical content gate

`services/content-validation/contentGate.ts` is the **only** way lessons reach the interface.

| Channel | Set by | Shows |
|---|---|---|
| `preview` | default (`npm run dev`, `npm run build`) | `awaiting_clinical_review` — labelled as sample — and `approved` |
| `production` | `npm run build:production` (`VITE_CONTENT_CHANNEL=production`) | `approved` only, and only with reviewer role, approval date and an unexpired review date |

`draft` is never shown. See `CLINICAL_REVIEW.md`.

## Persistence

* Dexie database `project-hope`: tables `kv` (game save, notebook) and `journal`.
* The game store autosaves (debounced) on every change and on `pagehide` / `visibilitychange`.
* Saves carry a `schemaVersion` and are validated on load. An unreadable save is copied to
  `kv['save-backup']` and the player is told, instead of crashing or silently wiping.
* Settings use `localStorage` (small, non-sensitive preferences only).

## Offline

`vite.config.ts` contains a small build plugin that writes `dist/sw.js` with a precache list of every
emitted file. Art and sound are generated at runtime, so there are no asset downloads to miss.
The service worker is registered in built versions only.

## Rendering

All pixel art is drawn by code into canvas textures at boot (`src/game/art`). The camera uses an integer
zoom with `pixelArt: true` and `roundPixels`. Tile size is 16 px; characters are 16×20.

## Folder map

```
src/app          shell, screen routing, providers
src/game         Phaser: scenes, entities, systems, art, bridge
src/features     React feature modules (quests, minigames, journal, education, care-notebook, relaxation, garden, character, creative)
src/components   shared interface pieces (menus, dialogs, hud, accessibility, forms)
src/data         designer-owned content
src/services     persistence, content-validation, export, privacy
src/state        Zustand stores
src/types        interfaces + Zod schemas
src/tests        Vitest unit tests        e2e/  Playwright tests
```
