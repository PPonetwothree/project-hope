# Clinical Review

Owner: Agent 3 (Oncology Education). **Status: no content has been clinically reviewed.**

Everything educational in this repository was drafted by the development team from widely available
patient information. It is sample material. It must not be presented to patients as reviewed, validated
or approved until the process below has actually been completed by qualified people.

## What needs review

| Set | File | Count | Status |
|---|---|---|---|
| Lessons, modules A–F | `src/data/educational-content/lessons.ts` | 14 | Awaiting clinical review |
| Draft lesson (clinical trials) | same file | 1 | Draft — never shown |
| Glossary | `src/data/educational-content/extras.ts` | 28 terms | Awaiting clinical review |
| Myth / fact cards | same file | 10 | Awaiting clinical review |
| Picture guides | same file | 2 | Awaiting clinical review |

Also to be read by a clinician, although they are not gated (they contain no medical facts, only prompts):

* Example appointment questions, checklist and support checklist — `src/data/minigames/content.ts`
* Sage's dialogue, including the "question about my own health" reply — `src/data/dialogues/world.ts`
* The medical reminder and safety message — `src/services/privacy/safeguarding.ts`
* Relaxation wording (breathing, grounding) — `BreathingGarden.tsx`, `content.ts`

## The three statuses

| Status | Meaning | Shown in preview build | Shown in production-content build |
|---|---|---|---|
| `draft` | Being written | No | No |
| `awaiting_clinical_review` | Written, unchecked | Yes, labelled "Sample material — not yet reviewed by a clinician" | No |
| `approved` | Checked and signed off | Yes | Yes, if reviewer role and approval date are present and the review date has not passed |

The gate is `src/services/content-validation/contentGate.ts`. Components may only obtain clinical content
from `src/data/educational-content/index.ts`, which applies the gate. Tests in
`src/tests/content-gate.test.ts` enforce every row of the table above, and also fail the build if any
shipped content is marked approved without a reviewer.

## Every item carries

Content ID · topic · learning objective · intended audience · three levels of text · knowledge check ·
source references · `evidenceDate` · `reviewerRole` · `reviewStatus` · `approvalDate` · `nextReviewDate` · `version`.

## How a reviewer approves an item

1. Read all three levels of the lesson, the knowledge check and its explanation.
2. Open each listed source and confirm the lesson reflects it. Replace or add sources as needed and set
   `verifiedByReviewer: true` on each one checked. (Several sources currently have no URL; these need
   locating or replacing.)
3. Edit the text where needed and increase `version`.
4. Set `reviewStatus: 'approved'`, `reviewerRole` (for example "Consultant medical oncologist"),
   `approvalDate`, `evidenceDate` and `nextReviewDate` (suggested: 12 months).
5. A second person merges the change. The development team never sets `approved` on a reviewer's behalf.

Content whose `nextReviewDate` has passed disappears from the game automatically until it is re-reviewed.

## Rules the content must keep to

Never: personalised recommendations; diagnosis; individual prognosis or survival statistics; experimental
treatment presented as standard care; any suggestion that attitude cures cancer; any suggestion to stop,
change or delay treatment; side-effect information presented as applying to everyone; emergency triage.

Always: "contact your treating team" for concerning symptoms; "seek prompt assessment through local
emergency services" for anything potentially urgent.

An automated check for a few forbidden phrasings exists, but it is a tripwire, not a substitute for review.

## Known limitation

In a production-content build, unapproved lessons are not displayed anywhere, but their text is still
present inside the JavaScript file. Before a public production release the build should strip unapproved
content entirely.

## Open questions for reviewers

* Is one lesson set right for children, young people and adults, or are separate child-specific texts needed?
* Should regional terminology (for example "radiotherapy" vs "radiation therapy") be configurable?
* Are the example appointment questions appropriate for the deploying service?
