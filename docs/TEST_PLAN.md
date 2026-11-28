# Test Plan and Results

Owner: Agent 9.

## How to run

```bash
npm run typecheck     # TypeScript, whole project
npm test              # 57 unit tests (Vitest)
npm run test:e2e      # 24 browser tests (Playwright, in the Edge that ships with Windows)
npm run shots         # optional: saves screenshots of every location and panel (needs `npm run dev` running)
```

Browser tests start their own servers: the dev server on port 5173 for gameplay, and a fresh production
build on port 4317 for the offline test. On a machine without Edge, set `HOPE_BROWSER=chrome`, or
`HOPE_BROWSER=` (empty) after `npx playwright install chromium`.

## Latest regression run

| Suite | Result |
|---|---|
| Typecheck | Pass |
| Unit (4 files) | 57 / 57 pass |
| Browser — gameplay | 22 / 22 pass |
| Browser — offline build | 2 / 2 pass |
| Manual: production-content build | Library, glossary and picture guides all show "waiting for their books"; no preview banner |
| Manual: visual review of screenshots | All five locations, 9 panels, dialogue, phone layout, high contrast |

## What the automated tests cover

**Clinical gate** (`content-gate.test.ts`) — drafts never shown; awaiting-review shown only in preview;
approved needs a reviewer and a date; expired reviews withdrawn; a production build of the current data
shows nothing; nothing shipped claims approval; every module A–F has a sample lesson; tripwire for
forbidden phrasing.

**Data integrity** (`data-integrity.test.ts`) — every quest, item, NPC, script and map matches its
schema; every reference between them resolves; every quest can be completed; every dialogue link leads
somewhere; **every spawn, exit and interactive object on every map can be walked to**; every location
connects to the village and back; the ten named mini-games exist; no activity is described as therapy
or training; route puzzles are solvable.

**Systems** (`systems.test.ts`) — nothing is locked; skip grants the same reward once; nothing is ever
taken away; checklist quests complete; Rowan's "no task" quest; declining changes nothing; NPC lines
rotate; safeguarding phrases; exports; safe defaults; no identity or health fields in a save; no network
APIs in the source.

**Persistence** (`persistence.test.ts`) — save round-trip; malformed saves refused; unreadable saves
kept aside; journal and notebook storage; delete-all removes everything and nothing else.

**Browser** (`e2e/`) — launch and character creation; walking and collision; talking to a character;
travel between all five locations and by walking off the map edge; progress after refresh; skipping all
village quests; journal save / edit / persist / delete; using the Quiet Corner without writing; the
safety message; playing a mini-game to the end; Pause / Skip / Leave on all 20 activities; garden;
library labels, levels and knowledge check; notebook and download; accessibility settings; keyboard-only
use and focus trapping; typing in text fields; on-screen controls; export and delete; no outside
requests; full offline play from a production build.

## Bug register

| # | Found | Problem | Status |
|---|---|---|---|
| 1 | Offline test | Service worker missed its own cached scripts because of the server's `Vary` header, so the built game did not load offline | Fixed (`ignoreVary`) and covered by `offline.spec.ts` |
| 2 | Browser test (intermittent) | A new game closed within about half a second of starting was not yet saved | Fixed: the first save is immediate |
| 3 | Visual review | Notifications covered dialog content | Fixed: moved to the top edge; one at a time plus the newest |
| 4 | Visual review | Tall-grass tiles showed as dark squares | Fixed |
| 5 | Visual review | On phones the control hint overlapped the direction buttons | Fixed |
| 6 | Typecheck / build | Lighthouse roof drawn upside down; a stray line in the character painter | Fixed before first run |
| 7 | Review | Interacting again with the glade stone after collecting did nothing | Fixed: it now shows a line of text |

No open defects are known. That is a statement about what has been tested, not a guarantee.

## Not tested

* Any browser other than Chromium-based Edge (Firefox and Safari untested).
* Real phones and tablets; real assistive technology; real players.
* Printing (the print dialog cannot be automated here); the download path is tested instead.
* The "do not keep my journal on this device" mode (implemented, no automated test).
* Long play sessions and low-powered devices.
* The sound engine beyond "it starts and stops without errors" — nobody has listened critically.

## Release checklist

- [x] Typecheck, unit and browser tests pass
- [x] Game loads and plays offline from a production build
- [x] No requests to other servers
- [x] Draft and unreviewed content hidden in a production-content build
- [x] Data export and deletion work
- [x] No dead interactions found by map reachability and activity tests
- [ ] **Clinical review of all educational content** (external)
- [ ] **Safeguarding lead sign-off, and local support contacts added and verified** (external)
- [ ] **Accessibility audit with assistive technology and disabled players** (external)
- [ ] **Privacy / children's data review for the deployment region** (external)
- [ ] Cross-browser and real-device testing
- [ ] Unapproved content stripped from the production bundle
