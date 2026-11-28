# Agent Task Board

Workstreams and the interfaces between them. Status reflects the v0.1 build — see `PROJECT_STATUS.md`
for the live picture.

| Agent | Owns | Delivers to | Interface |
|---|---|---|---|
| 0 Product | PRD, architecture, this board, status | everyone | `docs/` |
| 1 Game design | Maps, quests, NPCs, rewards | 7 | `src/data/world`, `data/quests`, `data/npcs` (Zod-validated) |
| 2 Art | Palette, tiles, objects, characters | 7 | `src/game/art/*` → texture keys |
| 3 Clinical content | Lessons, glossary, myth/fact | 7 via content gate | `src/data/educational-content` (`LessonSchema`) |
| 4 Emotional design | Dialogue, prompts, emotion sets | 7 | `src/data/dialogues`, `data/minigames/emotions.ts` |
| 5 Life skills | Mini-game content + rules | 7 | `src/data/minigames`, `MiniGameProps` |
| 6 Accessibility | Settings, tokens, patterns | 7 | `settingsStore`, `styles/accessibility.css` |
| 7 Engineering | Everything in `src/game`, `src/features`, `src/app` | 9 | stores + `bridge.ts` |
| 8 Privacy | Persistence rules, export/delete, safeguarding | 7 | `src/services/privacy`, `services/export` |
| 9 QA | Tests, bug register, release checklist | 0 | `src/tests`, `e2e/`, `docs/TEST_PLAN.md` |

## Milestones

| M | Goal | Owner(s) | State |
|---|---|---|---|
| 0 | Discovery and planning | 0 | Done |
| 1 | Playable foundation | 2, 7 | Done |
| 2 | Village of Voices complete | 1, 4, 7 | Done |
| 3 | Knowledge Library + content gate | 3, 7 | Built — **content awaiting clinical review** |
| 4 | Cognitive and life-skills games | 5, 7 | Done |
| 5 | Emotional support and relaxation | 4, 7 | Done |
| 6 | My Care Notebook | 3, 7, 8 | Done |
| 7 | Privacy, accessibility, safeguarding testing | 6, 8, 9 | Automated checks done; human audits outstanding |
| 8 | Release candidate | 0, 9 | Blocked on external clinical, safeguarding and accessibility review |

## External dependencies (cannot be completed by the build team)

1. Qualified oncology reviewers to approve every lesson (Agent 3).
2. A safeguarding lead to approve the distress pathway and fill in local support resources (Agent 8).
3. Screen-reader and assistive-technology testing with real users (Agent 6).
4. Legal review of children's privacy and consent requirements for the deployment region (Agent 8).
