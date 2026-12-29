---
name: converge
description: "Combines pinned design variations into one coherent design by selecting a base, grafting the best parts of other pins by hand, settling home plus one inner page (6a), expanding remaining pages (6b), and recording Left-for-build items. Use for /converge or stage 06 of design-mode."
disable-model-invocation: true
---

# Converge

Merges pinned variations into one unified design. One-page sites run **Phase 6a** only; multi-page sites (`shape` in `.design/state.json`) run **6a**, then **6b**.

## Inputs

- `.design/pins.json` and `.design/variations/`
- `.design/content-map.md`, `.design/assets.md`, and `.design/state.json` (`shape`)

## Phase 6a — Base & settled anchor pages

1. **Read every pin and its owner rationale** end to end.
2. **Select the base** (the pin carrying the most of what the owner liked) and list the 1–2 specific elements worth grafting from each other pin.
3. **Rebuild grafted parts inside the base by hand** so typography, spacing, and motion feel like one design (never copy-paste mismatched sections). Apply the content map's **Presets** (`page-scroll`, `section-pager`, `full-screen-sections`) and keep missing client media as `<AssetSlot>` / `data-asset-slot="id" data-asset-state="missing"` slots.
4. **Build from one shared generator:** output `.design/converged/index.html` (plus one contrasting inner page for multi-page sites) sharing header, footer, and styles as separate files with shared assets (never inline huge fonts into every HTML file). Keep `data-unbuilt` on links to pages deferred to 6b.
5. **Log in `.design/converge.md`:** chosen base, each graft & source, what was dropped and why.
6. **Iterate fast, then run full checks before settling:**
   - **Each round:** quick-check at 1440 (renders, zero page errors, zero horizontal overflow, inspect screenshot) and republish to one stable preview URL. If motion or scrolling changed, run `motion/scripts/flick.js` too. Present options in plain owner language, end with at most one question, state unasked decisions, and commit/snapshot after each round. If positioning changes, stop and run **reposition**.
   - **Before settling 6a:** run the full **layout-audit** (`check-all.js --out .design/converged/checks`, with `--allow-unbuilt` for 6b routes) and **scrolling** check (zero `NOT-SCROLL`).
   - Record `"6a settled"` with the owner's words and date in `.design/converge.md`, and set `"phase": "6b"` in `.design/state.json` for multi-page sites.

## Phase 6b — Remaining pages (multi-page sites only)

7. **Generate all remaining pages** from the shared generator, changing only page-specific content (propagate any shared header/footer/style updates back to the 6a pages). Use the **page-sessions** skill when there are >4 or large pages (note in `converge.md` if built sequentially in one session).
8. **Remove all `data-unbuilt` attributes** and run full `check-all.js` (without `--allow-unbuilt`) across every page and inter-page link. Log each round in `.design/converge.md`.

## Optional side steps (after 6a, before stage 07)

- **Single weak part or key diagram:** run the **part-variations** skill (6–8 versions on a board) and link `.design/parts/<part>.md` in `.design/converge.md`.
- **Empty client asset slots:** run **Proposals for empty slots** in the **content-map** skill and review the asset board with the owner.

## Close (both shapes)

9. **Write the `## Left for build` list** at the end of `.design/converge.md`: every item deferred to stage 08 (handmade loader, scroll scene, missing `.design/assets.md` ids, real email/form backend) with a pointer to its spec.
10. **Record feel-tuned values** (part props, section-pager values) with owner words so stage 07 copies them into `.design/params.json`. Under delegation, mark values `"from the records, not tuned"` so stage 09 flags them as `_untuned`.

## Outputs

- `.design/converged/index.html` (and all subpages for multi-page sites)
- `.design/converge.md` (base, grafts, round log, `"6a settled"`, tuned values, `## Left for build`)

## Done when

- All pages render cleanly from one shared generator, pass full `check-all.js` (zero broken links, zero `NOT-SCROLL`), `.design/converge.md` includes `## Left for build` and tuned values, and the owner approves at the stage 06 gate.
