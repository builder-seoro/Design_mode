---
name: layout-audit
description: "Audits rendered pages with Playwright scripts for stray last lines, horizontal overflow, clipped or covered text, low WCAG AA contrast, broken links/buttons, missing content-map strings, and mock-vs-build parity. Use for /layout-audit, before publishing any preview, after porting a mock, or during build and verify."
disable-model-invocation: true
---

# Layout audit

Scripts catch in seconds what reading markup or eyeballing screenshots misses. Run the scripts, read every failing line, fix root causes, and re-run until clean. Apply the **principle-build-disposable-tools** skill.

For the full flag reference, non-site page rules, section-pager detection, flaky-rerun logic, and `content.js` index rules, read `references/scripts.md`. For lessons from past runs, read `references/run-notes.md`.

## Inputs

- Pages to check (local `.html` files or `http(s)` URLs).
- For parity: both the converged mock and the built page.
- Playwright installed in the project or on `NODE_PATH` (`CHROMIUM=/path` overrides the browser). All scripts exit `1` on findings and `2` if Playwright/inputs cannot run. Widths `<= 480` emulate a touch phone (`dpr: 3`).

## Quick script map

All scripts live in `scripts/` beside this file:

| Script | Checks | Typical use |
|---|---|---|
| `check-all.js [--quick [--motion]] [--production] [--out DIR] <pages…>` | Full suite in one browser (layout, stray-lines, interactions, contrast, content, assets, scrollers, environments, plus sections & flick on homes). Streams progress to stderr and flushes per-script raw logs incrementally to `--out` | `--quick` during converge rounds; full suite before previews, stage 08, 11, 12 |
| `layout.js <pages…>` | Overflow (`OUT`), clipping (`CUT`), overlap (`OVERLAP`), cramped vertical stack (`TIGHT`), occluded text (`COVERED`) at 1440, 1024, 720, 390, 360 | Standalone layout fix |
| `stray-lines.js <pages…>` | Orphan/widow last lines across 1440, 720, 390 | After copy or typography edits |
| `contrast.js <pages…>` | WCAG AA contrast (`4.5:1` normal, `3:1` large) with translucent compositing | Every stage from diverge on |
| `interactions.js <pages…>` | Dead buttons/links, missing anchors, broken relative routes, hover highlight offset (`HOVER=`, `HL=`) | Before clickable previews |
| `content.js <pages…> --map <content-map.md> [--markdown]` | Missing required strings (`MISSING`/`HIDDEN`), forbidden phrases (`NEVER`), unindexed labels (`UNINDEXED`) | Build, machine-page (`--markdown`), verify |
| `assets.js [--production] [--map .design/assets.md] <pages…>` | Missing `AssetSlot` files, unmapped slots, leftover debug labels | Build, release, verify |
| `sections.js <pages…>` | Home/landing sections shorter than `100svh` (`SHORT`) | Home/landing pages |
| `dom-parity.js <mock> <built> [widths]` | First tag/class/size/text divergences in document order | After porting each page |
| `shot-parity.js <mock> <built> <dir>` + `diff.py <dir>` | Pixel diff across 15 scroll positions | Scroll-driven pages |
| `shots.js [--out DIR] <pages…>` | Viewport-by-viewport screenshots at `1440×900` and `390×844` (never `fullPage`) | Visual inspection in build & verify |
| `params-literals.js <params.json> <src dirs…>` | Hardcoded tuned values that bypassed `.design/params.json` | Stage 11 production gate (must exit 0) |

Common env overrides: `SKIP='<selectors>'` (ignore known animated/decorative elements), `IGNORE='<selectors>'` (parity exceptions), `WIDTHS=720,390`. Give every stage its own `--out` folder so results are never overwritten.

## Steps

1. Choose the target pages and widths (always include the narrowest supported phone width, `390`/`360`).
2. Run `check-all.js` (`--quick` between rounds, full suite before showing or shipping), or run targeted scripts for an isolated change. Read every printed line; inspect raw files in `--out` when needed.
3. Classify each finding: real fault vs. intentional/script-blind exception (mid-animation scene, deliberate bleed). Fix all faults; document exceptions with `SKIP` and a reason.
4. Re-run until clean or every remaining line is explained.
5. After porting mocks to real code, run `dom-parity.js` (and `shot-parity.js` for scroll scenes), using `IGNORE` for intentional **Left for build** additions.
6. Visually inspect screenshots at one wide (`1440`) and one phone (`390`) width — scripts miss aesthetic flaws that measure cleanly.
7. Report exact commands run, findings, fixes, and anything left unchecked.

## Done when

- `check-all.js` (or the targeted scripts) exits `0`, or every remaining line has an explicit documented exception, and desktop + phone screenshots have been visually reviewed.
