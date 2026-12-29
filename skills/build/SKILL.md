---
name: build
description: "Implements an approved design in the real project codebase from DESIGN.md, params.json, and content-map.md: first on staging with tuning behind a flag (stage 08), then as the verified production build from final tuned values (stage 11). Use for /build, stage 08, or stage 11 of design-mode."
disable-model-invocation: true
---

# Build

Turns the approved design into real production code in two passes: **stage 08 (staging)** builds the working site with live tuning behind a flag; **stage 11 (production)** builds the final shippable artifact from `.design/params.json` with zero hardcoded tuned literals and the stage-10 machine pages attached.

For real-run engineering lessons (style isolation, form validation, legal-text parity, `params-literals.js` ignores), read `references/run-notes.md`.

## Inputs

- `DESIGN.md`, `.design/params.json`, `.design/content-map.md`
- `.design/converged/index.html` (visual reference) and `.design/converge.md` (**Left for build** list)
- `.design/logo/kit/` (if present) and `.design/assets.md` (client media slots)

## Stage 08 — Staging build

1. **Ground-check first.** Run the **ground-check** skill so you build on the real default branch, deploy pipeline, and existing features — never an outdated assumption.
2. **Read repo conventions & Left-for-build list.** Follow the codebase's architecture and plan every **Left for build** item from `.design/converge.md` (each ends the stage built, or explicitly deferred with reason).
3. **Plan small, verifiable units.** Match `shape` in `.design/state.json` (`one-page` vs `multi-page`). For large multi-page sites, use the **page-sessions** skill.
4. **Implement from single sources of truth:**
   - Copy from `.design/content-map.md`; tokens and rules from `DESIGN.md`; all tunable values read from `.design/params.json` (never hardcoded). Any newly chosen values for **Left for build** items go into `.design/params.json` under `_untuned`.
   - Gate the tuning panel behind a staging flag (`kit/build.mjs --site … --production --tune` activates only with `?tune`).
   - Follow `DESIGN.md`'s reduced-motion setting (`follow` or `show`).
   - Place client assets from `.design/assets.md`; render missing files as `<AssetSlot>` (`data-asset-slot`, with `whenMissing="hide"` where specified) — never fabricate stand-ins.
   - Copy vendored components from `.design/components/vendor/<Name>/` (with `SOURCE.md` & licence notices) using exact versions from `.design/kit/package.json`. Install `.design/logo/kit/` icons/meta tags if present.
   - Apply `DESIGN.md` page presets (`page-scroll`, `section-pager`, `full-screen-sections`) and the **scrolling** skill (`<Scroll>` on every inner scroller; ask owner first if non-React).
   - Build to staging/local preview only — never merge to the default branch or deploy live in stage 08.
5. **Verify staging:**
   - Run the project's tests/build plus **layout-audit** parity (`dom-parity.js`, `shot-parity.js` with `IGNORE` for intentional additions) and `check-all.js --out .design/build-checks`.
   - Run `component-sources/scripts/environments.js --production` with `?tune` off (must print `SAME`) and `layout-audit/scripts/assets.js` to capture missing client files.
6. **Write `.design/build.md`:** staging location, intentional diffs vs. converged mock, outcome of each **Left for build** item, vendored parts + licences, and missing-assets list.

## Stage 11 — Production build

Requires stage 09 (`approved`) and stage 10 (`done`).

1. **Re-check ground state.** Re-run **ground-check** steps 1 & 3 (unless greenfield) in case the default branch moved since stage 08.
2. **Enforce parameter single-source.** Run `skills/layout-audit/scripts/params-literals.js .design/params.json <src dirs>` (`--ignore` generated token files, vendor component defaults, and the tuning panel itself). Move every real `LITERAL` back to reading `.design/params.json` (`color-mix()` for tints). Must exit `0`.
3. **Confirm production hygiene:** tuning panel stripped or disabled in production; stage-10 machine pages (`index.md`, `llms.txt`, `<link rel="alternate" type="text/markdown">`) integrated in source (never post-patched).
4. **Build once cleanly** from the named commit (or greenfield source SHA-256 hash over site source + `.design/params.json` + `.design/kit/config.json` + `.design/kit/package*.json`). For kit sites: `kit/build.mjs --site … --production` (no `--tune`).
5. **Run full production gates:** project test/build suite, `skills/layout-audit/scripts/check-all.js --production --out .design/release-checks` (fails on missing `required` launch assets, `UNMAPPED`, or leftover `LABEL` unless delegated), and `component-sources/scripts/environments.js --production` (`SAME`). Fix any failures in source and rebuild.
6. **Write `.design/release.md`:** commit/source hash, build command, output/preview location, `.design/params.json` snapshot/hash, changes since staging, check results, and the **Swap list** (`MISSING-ASSET` lines enriched with chosen options from `.design/asset-decisions.json` & `.design/asset-proposals.md`). Merging or deploying to production always waits for explicit owner approval.

## Outputs

- **Stage 08:** staging build + `.design/build.md`
- **Stage 11:** production build + `.design/release.md`

## Done when

- **Stage 08:** staging builds cleanly, parity + `check-all.js` + `environments.js --production` pass, and `.design/build.md` accounts for every **Left for build** item and asset slot.
- **Stage 11:** `params-literals.js` exits `0`, tuning panel is absent in production, stage-10 machine pages are wired, `check-all.js --production` and `environments.js --production` pass, and `.design/release.md` is complete.
