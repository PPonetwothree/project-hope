# Asset Inventory and Attribution Register

Owner: Agent 2.

## Attribution

**There are no third-party assets in this project.** No images, sprite sheets, tilesets, fonts, music or
sound files were downloaded or copied. Everything visible and audible is produced at runtime by original
code in this repository. Nothing here reproduces the characters, artwork, music or maps of any existing
game; the references named in the brief were used only for general mood.

| Category | Source | Licence |
|---|---|---|
| Characters, tiles, objects, icons | `src/game/art/*.ts` (original) | Project's own |
| Sound and music | `src/game/systems/AudioSystem.ts` (synthesised) | Project's own |
| App icon | `public/icon.svg` (original) | Project's own |
| Fonts | The device's system font | Not distributed |

Open-source code libraries (not assets): Phaser 3 (MIT), React (MIT), Zustand (MIT), Dexie (Apache-2.0),
Zod (MIT). Confirm licences against `node_modules` before distribution.

If a hand-made or licensed asset is ever added, record here: file, author, source, licence, date added.

## Visual design guide

* **Palette** — `src/game/art/palette.ts`. Soft greens, muted blues, warm yellows, pastel flowers, wood.
  No warning reds; the warmest tones are coral and apricot.
* **Grid** — 16 × 16 px tiles. Characters are 16 × 20. The camera uses a whole-number zoom (2×–4×) with
  nearest-neighbour scaling so pixels stay square.
* **Light** — from the upper left: highlights top-left, shade bottom-right, soft ground shadows.
* **Shapes** — rounded, no hard black outlines; the darkest colour is a blue-grey ink.
* **Not a hospital** — no medical imagery anywhere in the world. Buildings are cottages, a library,
  a greenhouse, a café, a community centre and a lighthouse.
* **Adults too** — proportions and colours are gentle, not babyish.

## Inventory

**Characters** — one painter (`character.ts`) draws the player and all nine villagers: 6 skin tones,
9 hair and headwear styles (including no hair, beanie and headscarf), 10 hair colours, 10 clothing
colours for top and bottom, 5 accessories; 4 directions × 3 frames.

**Ground tiles (16)** — grass, flowered grass, long grass, path, cobbles, bridge, deck, river, sea, sand,
soil, wood floor, rug, indoor wall, hedge, rock. Every tile varies slightly by position, and edges
respond to their neighbours.

**Objects and icons (69)** — plants (tree, pine, willow, bush, 4 flowers, tulip, sunflower, lavender,
vegetables, lily, potted fern); buildings (4 houses, library, greenhouse, café, community centre,
lighthouse); furniture (sign, noticeboard, bench, well, lantern, fence, rock, seed table, picnic table,
postbox, question box, campfire × 2 frames, log seat, boat, easel, telescope, standing stone, shells);
library interior (6 bookshelves, round table, lectern, picture stand, armchair, globe, door mat);
collectibles (paintbrush, postcard, sparkle, star); keepsake icons (painting, music box, pin, book,
wind chime, bird bath, bird house, stepping stones, teacup, jar of lights, shell).

**Animation** — walking (3 frames), water shimmer, campfire flicker, collectible glint, lighthouse glow,
twinkling stars, camera fades, breathing flower. All of it stops when "Reduce motion" is on.

**Sound** — five location ambiences (village, library, garden, campfire, sea), three relaxation
soundscapes (rain, sea, forest), a sparse generative melody, and five interaction sounds. Each has a
text caption.

## Asset requirements still open

* A composer and sound designer should replace or refine the synthesised audio.
* PNG app icons (192 and 512 px) for platforms that do not accept an SVG icon when installing.
* A pixel artist's pass over the procedural art would add character; the code is structured so textures
  can be swapped for image files without touching gameplay.
