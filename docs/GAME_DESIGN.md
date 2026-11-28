# Game Design Document

Owners: Agent 1 (world), Agent 4 (emotional), Agent 5 (life skills).

## Pillars

1. **Nothing is required.** Every activity can be skipped, left, or ignored. Wandering is a valid way to play.
2. **No scores about the person.** Rewards are things for your garden, never judgements.
3. **Company, not coaching.** Characters listen, wonder, and share. They do not fix or cheerlead.
4. **Small sessions.** Every activity fits in 1–5 minutes and can be stopped mid-way.

## World map

```
                         THE HORIZON
                  (lighthouse · shore · deck)
                              │
   THE KNOWLEDGE LIBRARY ── VILLAGE OF VOICES ── GARDEN OF SMALL THINGS
     (door in the square)  (hub · your cottage)   (greenhouse · hidden glade)
                              │
                       CIRCLE OF FRIENDS
                 (café · campfire · picnic · centre)
```

All locations are open from the start. Visiting one for the first time records it as *discovered*.
A hidden glade in the Garden rewards curiosity.

## Locations

| Location | Theme | NPCs | Headline activities |
|---|---|---|---|
| Village of Voices | Identity, emotions, belonging | Mira, Theo, Rowan, Nia | Unfinished Story, Emotion Palette, Quiet Corner, personal garden, Village Map |
| Knowledge Library | Health literacy | Sage | Lessons A–F, Knowledge Cards, diagrams, glossary |
| Garden of Small Things | Everyday wellbeing, agency | Wren | Flower Match, Memory Garden, seed sorting, relaxation greenhouse, small-steps bench |
| Circle of Friends | Communication, companionship | Juno, Sol | Conversation Bridge, Question Box, Kindness Post, Support Map, Appointment Bag |
| The Horizon | Meaning, creativity | Marlow | Letter to yourself, memory collection, pixel painting, Story Weaver, Lost Objects |

## Core loop

Walk → notice something → interact (E / Enter / tap) → talk, read, collect, or open an activity →
receive a small keepsake → place it in your garden, or simply keep walking.

## Systems

* **Exploration.** Top-down, 4-direction walking, tile collision, signs, doors, collectibles, lantern checkpoints.
* **Dialogue.** Scripts with conditional entry points, choices and effects. NPCs rotate through small talk
  so they do not repeat one line.
* **Quests.** 20 data-driven quests in seven categories. States: available → active → completed | skipped.
  Skipping grants the same reward.
* **Mini-game framework.** One shell provides instructions, three difficulty levels (gentle / standard /
  fuller), pause, exit, skip and replay for every game. No timers anywhere.
* **Rewards.** Flowers, garden decorations, postcards, paintings, music boxes, accessories.
* **Personal garden.** A 8×6 plot beside your cottage where earned items can be placed and rearranged.
* **Quiet Corner.** Emotion palette, private journal, gentle prompts, fiction — or nothing at all.
* **Checkpoints.** The game autosaves constantly; lanterns give a visible, reassuring "saved" moment.

## Quest list

| ID | Title | Location | Category | Activity |
|---|---|---|---|---|
| village_001 | The Unfinished Story | Village | Emotional expression | Story feelings (fictional) |
| village_002 | Theo's Three Questions | Village | Exploration | Read three signs |
| village_003 | No Task Waiting | Village | Relaxation | Sit with Rowan |
| village_004 | Colours of the Day | Village | Emotional expression | Emotion Palette |
| village_005 | Nia's Lost Brushes | Village | Cognitive skills | Collect four brushes |
| village_006 | The Way to the Well | Village | Cognitive skills | Village Map |
| library_001 | The First Page | Library | Education | Read any knowledge card |
| library_002 | Myth or Fact? | Library | Education | Knowledge Cards |
| garden_001 | What Comes Next? | Garden | Cognitive skills | Flower Match |
| garden_002 | The Memory Beds | Garden | Cognitive skills | Memory Garden |
| garden_003 | A Breath of Green | Garden | Relaxation | Gentle Breathing Garden |
| garden_004 | The Hidden Glade | Garden | Exploration | Find the glade |
| friends_001 | The Conversation Bridge | Friends | Communication | Practice conversation |
| friends_002 | The Question Box | Friends | Communication | Question Builder |
| friends_003 | The Kindness Post | Friends | Emotional expression | Write or choose a note |
| friends_004 | The Support Map | Friends | Communication | Sorting |
| friends_005 | The Appointment Bag | Friends | Cognitive skills | Pack and sequence |
| horizon_001 | A Letter Across Time | Horizon | Creativity | Writing |
| horizon_002 | Shells on the Shore | Horizon | Cognitive skills | Lost Objects |
| horizon_003 | The Story Weaver | Horizon | Creativity | Story Weaver |

## Emotional design rules (Agent 4)

* Every emotional activity offers "answer for a character" alongside "answer for me", and "skip".
* There are no right answers in emotional activities — only "Thank you for choosing".
* NPC lines acknowledge feelings without immediately fixing them. No "stay positive", no "everything
  happens for a reason", no "you are so brave".
* The Horizon talks about "later", "another day" or "whenever you read this" — never a promised future.
* Social activities include players who have little or no family support.

## Life-skills design rules (Agent 5)

* Feedback describes the activity ("That pair matches"), never the person.
* A different answer gets "Let's look at that one together" plus the explanation — never "wrong".
* No timers, no counts of mistakes, no stored scores.
* None of these activities is described as training, therapy or rehabilitation.
