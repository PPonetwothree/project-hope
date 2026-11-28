# Privacy and Safeguarding

Owner: Agent 8.

## Summary

PROJECT HOPE is a static web page. It has no server, no accounts, no cloud, no analytics, no advertising
and no third-party scripts. After the page has loaded it makes no network requests except for its own
static files. Everything a player creates stays in their browser on their device.

## What is stored, and where

| Data | Where | Notes |
|---|---|---|
| Game save: nickname, character look, position, quest states, keepsakes, garden, small flags | IndexedDB `project-hope` → `kv['save']` | No health data, no scores |
| Journal entries, letters, lists, stories, paintings | IndexedDB → `journal` | Only if the player chooses to save |
| My Care Notebook: checklist ticks, questions, notes | IndexedDB → `kv['notebook']` | Free text, player-controlled |
| Settings | `localStorage['hope.settings']` | Preferences only |
| The game's own files | Cache Storage `project-hope-*` | No personal data |

**It is not encrypted.** The interface says so, and never claims otherwise. Anyone who can open the same
browser profile can open the game.

## What is never collected

Real names (a nickname is optional and described as such), contact details, location, medical record or
hospital numbers, diagnoses, treatment records. No field asks for any of these. A unit test checks that
the save format contains no such fields.

## Player controls

* **Export everything** — one JSON file, created in the browser.
* **Export the journal** — plain text.
* **Print or download the question sheet** — from My Care Notebook.
* **Delete everything** — with a confirmation that lists what will be removed. Removes the database and
  settings; leaves only the cached game files so the game still opens.
* **Delete single entries** — every journal entry, note and question can be removed individually.

## Shared devices

On first run the player is told plainly that the device is the only lock. If they say other people use
the device, a reminder appears wherever they can write, and they are offered "Do not keep my journal on
this device", which holds new journal entries in memory only until the page closes.

## Children

No chat, messaging, public profiles, leaderboards, location sharing, advertising or links to social
networks exist in the game. The game does not open external websites at all; lesson sources are shown
as plain text. **Not addressed by the software:** parental-consent and child-data requirements depend on
where and how the game is deployed and must be reviewed by the deploying organisation.

## Emotional safeguarding

* A "Need support right now?" link is visible wherever the player can write, and "Support and safety" is
  on the main menu and the pause menu.
* The support page says what the game cannot do (see or send anything, call for help), gives generic
  guidance, and lists local contacts from `public/config/support-resources.json`.
* **That file ships empty.** The game never invents helpline details. The deploying organisation adds
  contacts, each with who verified it and when.
* Journals are **not** analysed for sentiment, scored or classified. One narrow exception, required by
  the brief ("do not continue as if nothing happened"): at the moment an entry is saved, the text is
  compared on the device with a short list of explicit phrases about suicide and self-harm
  (`src/services/privacy/safeguarding.ts`). A match opens the support message. Nothing about the match is
  stored or transmitted, and the entry is saved unchanged.

  This check will miss things and will sometimes trigger on fiction. **It needs sign-off from a
  safeguarding lead before release**, including whether it should exist at all.

## Medical safety

The game gives general information only. Any character asked about the player's own health redirects to
the treating team, and to local emergency services for anything urgent. There is no symptom checker, no
triage, and no AI.

## How this is verified

| Claim | Check |
|---|---|
| No network calls in code | `systems.test.ts` scans the source for fetch, XHR, sockets, beacons and URLs |
| No requests to other servers at runtime | `game.spec.ts` "the game talks to no other server" |
| Delete removes everything | `persistence.test.ts` and `game.spec.ts` |
| Works with no connection | `offline.spec.ts` |
| A corrupt save is not silently wiped | `persistence.test.ts` |
