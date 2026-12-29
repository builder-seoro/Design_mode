---
name: moodboard
description: "Gathers owner-selected visual references, records and measures their real motion (springs, curves, pinned scroll structures), synthesizes shared design patterns, and builds a live component shortlist board. Use for /moodboard, 'analyze these references', or stage 03 of design-mode."
disable-model-invocation: true
---

# Moodboard

Turns visual examples into measurable design direction rather than vague adjectives. Apply the **principle-taste-from-references** skill.

For reference-curation templates (Awwwards, Dribbble, Pinterest prompt examples) and detailed motion-measurement commands, read `references/capture-and-measure.md`.

## Inputs

- `.design/content-map.md` and `.design/soul.md`
- `owner/taste.md` and `owner/projects/<project>.md` (only if matching this project)
- Owner-provided references (screenshots, boards, or live URLs)

## Steps

1. **Collect owner-picked references (required — never start without them).**
   - If the owner has not supplied references yet, prepare curated, pre-checked recommendations in the owner's language (Awwwards 5–8 live sites, Dribbble 4–6 shots + search links, Pinterest 4–6 English search links with plain explanations — see `references/capture-and-measure.md`). Verify every link opens before suggesting it; report blocked hosts honestly.
   - Wait for at least **3 live site URLs** (motion and scroll structure can only be measured on live pages, not stills) plus one line per link on what the owner likes. If a line is missing, ask one short question instead of guessing.
   - Record every link and the owner's words in `.design/owner-words.md` under `References`. Propose kept links for `owner/projects/<project>.md` via **Recording taste** in the **design-mode** skill.

2. **Capture every reference** under `.design/moodboard/`:
   - Run `node skills/moodboard/scripts/capture.mjs <url> .design/moodboard/<name>` (scroll frames at 1440 and 390, fonts, colours, heading sizes, failed hosts).
   - Inspect captures; mark any incomplete capture (blocked CDN/fonts) explicitly in `analysis.md`.

3. **Record and measure every live site reference** (never guess motion from screenshots):
   - `node skills/moodboard/scripts/record.mjs <url> .design/moodboard/<name>` (real wheel scroll recording at 1440×900; keep video out of git).
   - `node skills/moodboard/scripts/frames.mjs .design/moodboard/<name> [step=0.5]` → inspect every contact sheet (`motion/sheet-NN.jpg`) to document pinned sections, horizontal strips, and transitions.
   - `node skills/moodboard/scripts/measure.mjs <url> .design/moodboard/<name>` → `measure.json` (springs, cubic-beziers, scroll ratios).
   - `node skills/moodboard/scripts/motion.mjs .design/moodboard/motion.json <name>=.design/moodboard/<name>/measure.json …` → `.design/moodboard/motion.json` + draft motion table.
   - If a host is unreachable or blocked, record `<name>=-::<reason>` and leave values empty — never invent numbers.

4. **Synthesize the pattern** in `.design/moodboard/analysis.md`:
   - Lead with the shared direction across references (take patterns from each, never copy one site whole).
   - Add one concise entry per reference (layout, typography, colour, density, imagery, motion).
   - Include the **Motion numbers** (`움직임 숫자`) table using plain visitor-facing element descriptions (not CSS class names), exact measured values + dates, and one takeaway line per site.

5. **Shortlist components and build the live board:**
   - Run the Shortlist section of the **component-sources** skill (`.design/components/picks.md` + live `--board` page; shortlist up to 8 candidates for nav and hero when supported so stage 04 can vary them).
   - Run `skills/layout-audit/scripts/check-all.js --out .design/moodboard/board-checks` on the board.
   - Present both `analysis.md` and the live board for owner approval.

## Outputs

- `.design/moodboard/` captures, `analysis.md` (with motion numbers table), `motion.json`, and `measure.json` per site
- `.design/components/picks.md` and verified component board

## Done when

- At least 3 owner-approved live references are captured and measured (or network blocks honestly noted), `analysis.md` and `motion.json` are written, the component board passes `check-all.js`, and the owner approves both at the stage 03 gate.
