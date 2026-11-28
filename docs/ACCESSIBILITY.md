# Accessibility and Inclusive Design

Owner: Agent 6. Target: WCAG 2.1 AA for the interface. **Not yet audited by a human or tested with
assistive technology users** — see "Gaps".

## What is built

| Need | Implementation |
|---|---|
| Adjustable text | Four sizes (100 / 115 / 130 / 150%). All interface sizes are in `rem`. |
| High contrast | Black surfaces, white text, yellow accents, thicker borders. |
| Reduced motion | One switch (defaulting to the system preference) removes interface animation, camera fades, water shimmer, the campfire flicker and the breathing animation. |
| Keyboard | Everything is reachable: walk (arrows / WASD), use (E / Enter), pause (Esc), Tab through every menu. Dialogs trap focus and return it on close. |
| Mouse only | Click anywhere to walk there; click a thing to walk to it and use it. |
| Touch | On-screen direction buttons and a "Use" button; tap-to-walk. |
| Large targets | Buttons are at least 2.75 rem (44 px at default size). |
| Screen readers | Menus, dialogue, activities, journal, library and notebook are ordinary HTML with roles, labels and live regions. What the player is standing near is announced. |
| Hearing | Sound is optional and off by default. Captions describe each sound. Nothing is conveyed by sound alone. |
| Audio control | Separate music, ambience and effects volumes, plus mute. Sound never starts by itself. |
| No time pressure | No timers anywhere. Memory cards stay face-up until the next choice. Dialogue waits. |
| Fatigue | Autosave on every change; pause anywhere; every activity has a gentle setting and a "shorter activities" preference; every activity can be left mid-way. |
| Simple language | A setting that shows the short version of lessons and glossary entries first, simpler activity instructions, and simpler dialogue where written. |
| Cognitive load | One thing on screen at a time; plain wording; no penalties; no scores. |
| Colour | Colour is never the only cue — emotions, flowers and states always carry words. |
| No disclosure required | Every emotional activity offers a fictional alternative and can be finished empty. |

Drag-and-drop was specified for some activities. It has been built as tap-to-place instead, because
drag-and-drop excludes keyboard, switch and many touch users.

## Checked automatically

`e2e/game.spec.ts`: text size, contrast and motion settings apply and persist; Escape pauses; focus stays
inside dialogs through 30 Tab presses; W/A/S/D/E type normally in text fields; on-screen controls move
the player; every activity exposes Pause, Skip and Leave and shows no timer.

## Gaps (honest list)

1. **No testing with NVDA, JAWS, VoiceOver or TalkBack**, and none with disabled players.
2. **The world itself is visual.** A blind player cannot explore the map. Mitigation: every quest,
   activity and panel can be opened from the quest log and pause menu without walking. A described,
   list-based "travel" mode would be the proper fix.
3. **Simple language covers lessons, glossary and activity instructions, but only some dialogue lines.**
4. **No formal contrast audit** of the default theme. Colours were chosen with AA in mind, not measured
   throughout. Pixel art in the canvas is exempt but unmeasured.
5. **English only.** No localisation framework yet.
6. **No dyslexia-friendly font option**, and no line-spacing control.
7. **Age-appropriate modes are limited** to audience labels on lessons and the simple-language setting;
   there is no separate child interface.
8. **Touch controls verified with mouse emulation only**, not on physical phones or tablets.
9. **The pixel painter** is operable by keyboard but is inherently visual.
