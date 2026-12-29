---
name: part-variations
description: "Builds 6 to 8 structurally different versions of a single page part inside its real section at desktop and phone widths on an interactive comparison board where the owner pins, notes, and mixes them. Use for /part-variations, when one part is in the right place but needs better form, or after converge."
disable-model-invocation: true
---

# Part variations

Explores one component (a diagram, hero visual, card row, CTA, or nav) in 6–8 genuinely different structural forms inside its real section so the owner can compare, pin, or mix without rebuilding the whole page.

Runs as a sub-step of stage 06 (after 6a settles, before stage 07), from **detail-pass** when the owner asks for alternatives, or standalone on any built page. For board modes (`--mode small`, `--scroll`, `--mode page`), `@from` annotations, and asset-gallery commands, read `references/board-spec.md`.

## Inputs

- Built page holding the part + exact real section copy
- `DESIGN.md`, `.design/params.json`, `.design/kit/config.json` (`reducedMotion`)
- `owner/taste.md`, `owner/projects/<project>.md` (if present), `.design/owner-words.md`
- `.design/moodboard/motion.json` and the motion numbers table in `.design/moodboard/analysis.md`

## Steps

1. **Scope one part.** Name the section it lives in and lock the surrounding copy (heading, lead, pricing) unchanged.
2. **Write a one-line brief** (`site/src/parts/<part>/brief.md`) in the owner's language stating what the part must communicate, taken directly from the approved content map / FAQ.
3. **Gather real source material first (`sources.md`).** Never invent motion or geometry from a text brief alone:
   - Pull measured springs, curves, and scroll structures from `.design/moodboard/motion.json` and `analysis.md` (run `moodboard/scripts/measure.mjs` + `motion.mjs` first if a new reference was named; never fabricate numbers for blocked hosts).
   - Pull project tokens from `.design/params.json` and copy exact geometry/timings from any existing version or reference the owner pointed to.
4. **Extract shared wrapper (`section.tsx` and `frame.tsx`).** Both the real page and the board render `section.tsx`. `frame.tsx` imports every global stylesheet the page imports (including design-system CSS) so buttons and type match the real page exactly.
5. **Create 6–8 versions in parallel (`v01.tsx` … `v08.tsx`).** Fan out across 2–3 helper subagents (each owning its own version files, reading `brief.md`, `sources.md`, and shared wrapper) while you keep `index.tsx` and the board:
   - `v01.tsx` is the current baseline unchanged (`// @from: current page`).
   - `v02`–`v08` are genuinely different structures (not recolours/resizes), using only real copy and project tokens.
   - Header comments on every file: `// @name`, `// @say` (plain 1-line description in the owner's language), `// @moving yes|no`, and `// @from` (exact source & measured values, or explicitly `"new structure"`).
   - Under reduced motion, every version renders a complete, legible still state.
6. **Wire staging switcher (`index.tsx`).** Render the chosen version by default; when `__DM_TUNE__` is true (staging build), allow `?part=<part>:<n>`. Ensure production builds tree-shake unpicked versions (`const ALL = __DM_TUNE__ ? [...] : null` with side-effect-free modules).
7. **Build the comparison board** (`node skills/component-sources/kit/part-board.mjs <project> --part <part> --anchor <id> --no-home --title "<plain title>"`). Choose the right board mode (`references/board-spec.md`: default, `--mode small`, `--scroll`, or `--mode page`). Also build the per-part asset gallery (`part-assets.mjs`).
8. **Quick check, then show.** Quick-check at 1440 only (renders cleanly, zero page errors, zero horizontal overflow, every card displays `@from`, inspect screenshot). Publish the board folder and ask one question: which version to keep or mix.
9. **Record and verify the pick.** Save owner JSON to `.design/parts/<part>.json` and notes to `.design/parts/<part>.md`. Set the pick in `index.tsx` (a mix becomes a new version shown once more), move tunable values into `.design/params.json`, rebuild staging with `--home` on the board, and run full checks (`1440, 720, 390, 360`, reduced motion, `check-all.js --quick`) on the chosen version. Keep unpicked versions in the folder (excluded from production).

## Rules

- Ground motion and structure in measured/copied sources (`@from`). No invented durations, fake statistics, fake client names, or unrequested decorative filler.
- Keep all owner-facing labels (`--title`, `@say`, board UI, report) in plain owner language — no file paths or library names.
- Always 6–8 versions per board (fewer is not a real choice; more is noise).

## Outputs

- `site/src/parts/<part>/` (`brief.md`, `sources.md`, `section.tsx`, `frame.tsx`, `v01…vNN.tsx`, `index.tsx`)
- Board folder (`.design/parts/<part>/board/`) and asset gallery
- After pick: `.design/parts/<part>.json` and `.design/parts/<part>.md`

## Done when

- The board shows 6–8 verified, structurally distinct versions grounded in `sources.md`, the owner's pick is recorded and passes full desktop/mobile checks, and production bundles exclude unpicked versions.
