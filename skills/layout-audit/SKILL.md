---
name: layout-audit
description: "Check pages with scripts instead of by eye: stray last lines, boxes off screen, cut text, overlaps, and whether a built page matches its mock. Use for /layout-audit, 'check the layout', before publishing a preview, and after porting a mock into the real codebase."
disable-model-invocation: true
---

# Layout audit

> Status: v0, written after one real run (seoro-company-site, 2026-12). Not in the video. Apply the **principle-build-disposable-tools** skill: these scripts are tools for you, not part of the site.

A person finds a broken line on their phone in seconds. You will not find it by reading the markup. Run the scripts, read what they print, fix, run again.

## Inputs

- Pages to check: files or URLs.
- For parity: the mock and the built page, both reachable.
- Playwright in the project or on `NODE_PATH`. `CHROMIUM=/path` uses an installed browser.

## Scripts

All are in `scripts/` beside this file.

| Script | Finds | When |
|---|---|---|
| `stray-lines.js <pages…>` | text blocks whose last line is a scrap of a word or two | after any change to wording or type size |
| `layout.js <pages…>` | boxes sticking out sideways, cut text, overlapping neighbours, stacked text with no gap, at 1440, 1024, 390 and 360 | before every publish |
| `sections.js <pages…>` (`SECTIONS=` optional) | sections of a landing page shorter than the screen, at 1440, 1024 and 390 | before every publish of a home or landing page |
| `interactions.js <pages…>` (`HOVER=` `HL=` optional) | links and buttons that do nothing when clicked, in-page links with no target, and (with HOVER and HL) hover highlights that land off their item | before every publish of a page people will click through |
| `dom-parity.js <mock> <built> [widths]` | the first elements whose tag, classes, size or text differ, in document order | after porting each page |
| `shot-parity.js <mock> <built> <dir>` then `diff.py <dir>` | share of pixels that differ at fifteen scroll positions | for pages driven by scroll |

`SKIP='<selectors>'` leaves moving scenes and decorative copies out of the first two. `IGNORE='<selectors>'` leaves known, intended differences out of the third.

## Steps

Copy these into the todo list before you start.

1. Decide which pages and which widths matter. Always include the narrowest phone you support.
2. Run `layout.js` and `stray-lines.js`. Read every line of output; do not summarise it to yourself.
3. For each finding, decide: a fault, or something the script cannot understand (a scene mid-animation, a deliberate bleed). Fix faults. Add the second kind to `SKIP` and say so in your notes.
4. Run again until the output is empty or every remaining line is explained.
5. After a port, run `dom-parity.js` for every page, and `shot-parity.js` for every page that moves with scroll. Every remaining difference is either fixed or written down with its reason.
6. Then look at screenshots yourself, at one wide and one narrow width. Scripts miss what looks wrong but measures right.
7. Report what you ran, what it found, what you fixed, and what you did not check.

## Outputs

- A clean run, or a list of explained exceptions, in the stage's notes.

## Best practices

Each of these comes from the run named beside it.

- **Run before the user looks, every time.** seoro-company-site: a stray syllable on a second line, laptops cut off at the right edge on wide screens, and a title 20px off a phone screen were each reported by the owner before any script existed. After the scripts, none were.
- **Element sizes catch what screenshots hide.** seoro-company-site: after the port every paragraph was 2px taller. No screenshot showed it; the size comparison printed forty lines at once, all paragraphs, which pointed straight at a global `p { line-height }` rule from the host app.
- **Compare scroll scenes at fixed positions, not as a video.** seoro-company-site: fifteen positions per page, both sides scrolled to the same pixel, gave 0.0 to 1.5% difference, all of it moving particles. Positions taken from each side's own height drifted when one footer was shorter.
- **A check that waits on your own stub is not a failure of the page.** seoro-company-site: a form check hung because a stubbed success response from an earlier step was still active. Clear stubs between steps.
- **Say which screens you did not look at.** seoro-company-site: the owner was told each time whether a change had been seen in a browser or only measured.
