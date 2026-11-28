# PROJECT HOPE — Beyond the Diagnosis

A cozy pixel-art exploration game for people affected by cancer. A small world to explore when you have
energy, rest in when you are tired, learn in when you are curious — and where nothing is required.

> **Preview build.** The educational content is sample material that has **not** been reviewed by a
> clinician. This game is not a medical device, not medical advice and not therapy, and has not been
> clinically validated. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Play it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Control | Keys | Also |
|---|---|---|
| Walk | Arrow keys or W A S D | Click or tap where you want to go; on-screen buttons on touch screens |
| Use, talk, read | E or Enter | Click the yellow prompt, or click the thing itself |
| Pause / close | Escape | "Menu" button |

## What is in it

* **Five locations** — the Village of Voices, the Knowledge Library, the Garden of Small Things, the
  Circle of Friends and the Horizon — with nine characters to talk to.
* **20 optional quests**, every one skippable for the same keepsake.
* **20 activities** on one framework (instructions, three levels, pause, skip, leave, replay, no timers),
  including the ten mini-games in the brief.
* **The Quiet Corner** — a private journal with an emotion palette, gentle prompts and fiction.
* **The Knowledge Library** — 14 sample lessons in six modules, a glossary, myth-or-fact cards and
  picture guides, all behind a clinical review gate.
* **My Care Notebook** — appointment checklist, questions, notes, printable question sheet.
* **A room for resting** — breathing flower, soundscapes, grounding, quiet looking.
* **A personal garden** that appears beside your cottage.
* **Accessibility** — text size, high contrast, reduced motion, simple language, captions, full keyboard use.
* **Privacy** — no accounts, no network, no analytics; export and delete everything; works offline.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server (preview content channel) |
| `npm run build` | Typecheck, then build the preview-channel game into `dist/` with an offline service worker |
| `npm run build:production` | Same, but shows **only clinically approved** content (currently none) |
| `npm run preview` | Serve `dist/` on port 4317 |
| `npm test` | Unit tests |
| `npm run test:e2e` | Browser tests |
| `npm run shots` | Screenshot every location and panel (needs `npm run dev` running) |

The built game is a folder of static files. Host `dist/` anywhere, or open it from a local server.

## Where things are

| | |
|---|---|
| [docs/PRD.md](docs/PRD.md) | What it is, rules, decisions |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it is built; the React ↔ Phaser boundary |
| [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) | World, quests, design rules |
| [docs/CLINICAL_REVIEW.md](docs/CLINICAL_REVIEW.md) | Content approval workflow |
| [docs/PRIVACY.md](docs/PRIVACY.md) | Privacy and safeguarding |
| [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) | What is built, and the gaps |
| [docs/TEST_PLAN.md](docs/TEST_PLAN.md) | Tests, results, bug register, release checklist |
| [docs/ASSETS.md](docs/ASSETS.md) | Asset inventory and attribution |
| [docs/TASK_BOARD.md](docs/TASK_BOARD.md) | Workstreams and milestones |

## For the organisation deploying it

1. Have the educational content reviewed and approved ([docs/CLINICAL_REVIEW.md](docs/CLINICAL_REVIEW.md)).
2. Add verified local support contacts to `public/config/support-resources.json`.
3. Have a safeguarding lead review [docs/PRIVACY.md](docs/PRIVACY.md).
4. Build with `npm run build:production`.
