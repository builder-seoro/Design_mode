---
name: diverge
description: "Generates many structurally distinct complete page variations (default 8) in parallel from the same real content, references, and shortlisted component parts. Use for /diverge or stage 04 of design-mode."
disable-model-invocation: true
---

# Diverge

Produces a wide spread of complete, one-shot variations (default **8**, unless the owner requests another count) so the owner can compare and pin rather than lock into the first idea. Apply the **principle-real-content** skill.

## Inputs

- `.design/soul.md`, `.design/content-map.md`, `.design/assets.md`
- `.design/moodboard/` (`analysis.md`, `motion.json`, captures)
- `.design/state.json` (`shape`) and `.design/components/picks.md`

## Steps

1. **Set variation count** (8 by default).
2. **Write the shared brief** to `.design/variations/brief.md` (identical for every variation):
   - Point to and quote `.design/content-map.md` and `.design/moodboard/` directly — never paraphrase rules more narrowly than the owner stated.
   - Enforce content-map **Presets** (`page-scroll`, `section-pager`, `full-screen-sections`) and the **scrolling** skill (`Scroll` / `data-scroll`) as fixed settings.
   - Render `have` files from `.design/assets.md`, allowed `[derived]` marks, and `<AssetSlot>` for every missing file — never invent fake screens or stock photos.
   - For multi-page sites, build home + one contrasting inner page sharing header/footer, using real routes from the content map and marking unbuilt routes `data-unbuilt` (listed in `rationale.md`).
3. **Fix the divergence plan upfront** in `.design/variations/README.md` (one line per variation specifying its axis values and distinct component combination from `.design/components/picks.md`). If `picks.md` has too few parts, widen it from the catalog with citations — or use clean typography/photo heroes instead of repeating moving backgrounds.
4. **Generate variations in parallel (one subagent per variation)** into `.design/variations/<nn>/`, starting each brief with `Read <abs-path>/worker.md before anything else.`.
   - **Sequential fallback (no subagent tool):** build one at a time in isolation — re-read `brief.md` and the variation's plan line before each, never inspect sibling folders, finish one before starting the next, log build order in `rationale.md`, and remake duplicates from scratch rather than patching.
   - Each variation writes a self-contained `index.html` and `rationale.md` containing a `| Role | Part | Say |` table (or `보이는 말` in Korean): `Part` holds technical ids/props; `Say` describes what a visitor sees or feels in plain owner language (zero library names, file paths, or code syntax).
5. **Quick check only (show fast):** open each variation at `1440` only, confirm zero page errors and zero horizontal overflow, inspect one screenshot, and drop any broken variation or any page exposing `not public` material (recording dropouts in `README.md`). Full `check-all.js --allow-unbuilt` runs later on the owner's picks in stage 06.
6. **Capture cover screenshots** at desktop and phone widths (or hand off to **gallery** `--shots`) — always show variations through the gallery, never as a static screenshot collage.

## Outputs

- `.design/variations/brief.md` and `.design/variations/README.md` (plan, generation method, dropouts)
- `.design/variations/<nn>/index.html` and `rationale.md` per variation

## Done when

- All planned variations render cleanly at `1440` with zero page errors, real content only, valid `| Role | Part | Say |` tables, and `README.md` documents the spread and any dropouts.
