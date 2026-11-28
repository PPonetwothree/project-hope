# PROJECT HOPE — Product Requirements Document

**Beyond the Diagnosis.** A cozy pixel-art exploration game for people affected by cancer.

Owner: Agent 0 (Product Director). Version 0.1 — initial release scope.

## 1. Vision

A little world that belongs to the player. A place to explore when they have energy, rest when they are
tired, learn when they are curious, express themselves when they want to, and simply exist without having
to explain their illness. The game never tells a player how they ought to feel.

## 2. What this product is — and is not

| It is | It is not |
|---|---|
| An educational and supportive game | A medical device or clinical service |
| General, sample cancer education behind a clinical review gate | Personalised advice, diagnosis, prognosis or triage |
| A private, on-device journal and notebook | An electronic medical record |
| Optional activities that exercise everyday skills | Clinically validated cognitive rehabilitation or psychotherapy |

No claim of clinical validation or therapeutic benefit may be made anywhere in the product or its
marketing until the relevant research and review have actually happened.

## 3. Audience

Children, adolescents, adults and older adults; people in active treatment, survivors and people living
with cancer long term; people with fatigue, mobility, visual, hearing or treatment-related cognitive
difficulties. The game makes no assumption about prognosis, treatment goals, family support or energy level.

## 4. Release scope (v0.1)

| # | MVP requirement | Status in this build |
|---|---|---|
| 1 | Standalone browser game | Vite + Phaser 3 + React, static build |
| 2 | Original pixel-art identity | All art drawn procedurally from original code (see `ASSETS.md`) |
| 3 | One playable, customisable character | Character creator |
| 4 | The Village of Voices | Complete |
| 5 | ≥ 3 NPCs | 4 in the Village, 9 overall |
| 6 | ≥ 5 quests | 5 in the Village, 20 overall |
| 7 | Journal | Quiet Corner |
| 8 | Emotion palette | Quiet Corner + Emotion Palette activity |
| 9 | Personal garden | Garden editor |
| 10 | ≥ 3 mini-games | 10 |
| 11 | ≥ 5 educational sample modules | 6 modules (A–F), all *awaiting clinical review* |
| 12 | Local save | IndexedDB (Dexie) |
| 13 | Offline play | Service worker precache |
| 14 | Accessibility settings | Font size, contrast, motion, language, audio, captions, touch |
| 15 | Data export and deletion | Privacy & Data screen |
| 16 | Privacy documentation | `PRIVACY.md` + in-game explanation |

All five locations are explorable in v0.1. The Village is the deepest; the other four each have their
headline activities and are designed to grow.

## 5. Non-negotiable rules

**Medical.** No personalised recommendations, diagnosis, prognosis, triage, or suggestion to stop, change
or delay treatment. Generic information is never presented as applying to every patient. Concerning
symptoms → "contact your treating team"; potentially urgent → "seek prompt professional assessment
through local emergency services". Only content with status *Approved for publication* appears in a
production-content build.

**Emotional.** Everything is skippable. No forced disclosure — a fictional-character alternative is always
offered. No diagnosis of mood, no "positivity cures", no mandatory gratitude. Distress is never framed as failure.

**Progression.** No health score, no performance labels, no streaks, no leaderboards, no timers, no penalty
for skipping or for being away. Rewards are identical whether an activity is completed or skipped.

**Privacy.** No accounts, cloud, analytics, ads or trackers. No network requests after the app is loaded.
Nothing the player writes leaves the device. Local storage is never described as encrypted.

**Children.** No chat, messaging, public profiles, location sharing or social links.

## 6. Resolved requirement conflicts (Agent 0 decisions)

1. **"Only approved content in production" vs "ship sample modules now".** Two content channels.
   `preview` (default `npm run build` / `npm run dev`) shows *awaiting clinical review* content with a
   permanent "Sample material — not clinically reviewed" label and a build banner. `production`
   (`npm run build:production`) shows *approved* content only. Draft content is shown in neither.
2. **"Respond to writing that suggests immediate danger" vs "no automated sentiment analysis of
   journals".** No sentiment analysis, scoring, classification or storage. A short, transparent list of
   explicit phrases is checked on-device at the moment of saving; a match only opens the support message.
   The result is not stored or transmitted. A "Support" link is always visible in every writing space.
   This design needs sign-off from a safeguarding lead (see `PROJECT_STATUS.md`).
3. **"Rewards" vs "no negative consequence for skipping".** Skipping a quest grants its reward.
4. **"No hardcoded helplines" vs "explain how to access crisis support".** Generic guidance in the build;
   real contacts come from `public/config/support-resources.json`, filled in by the deploying organisation.
5. **Audio.** Sound is **off** by default (players may be in shared or clinical spaces) with a one-tap switch.
6. **Tailwind.** The stack lists "CSS/Tailwind"; plain CSS with design tokens was chosen to keep the
   dependency surface and offline bundle small.

## 7. Success criteria for v0.1

Game launches; the player can explore five locations; every interaction does something; progress persists
across refresh; every quest can be completed or skipped; journal entries can be saved, edited and deleted;
all data can be exported and deleted; the app loads offline after the first visit; the interface is
keyboard-operable; the clinical gate is enforced by automated tests.

## 8. Out of scope for v0.1

Accounts, sync, multiplayer, analytics, AI of any kind, additional languages, clinically approved content
(depends on external reviewers), native app packaging.
