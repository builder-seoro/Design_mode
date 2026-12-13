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

Every script launches and opens pages through `scripts/_browser.js`, including `scrolling/scripts/scrollers.js`, `motion/scripts/flick.js` and `component-sources/scripts/environments.js`. A width of 480 or less opens as a real phone (touch, mobile viewport, device pixel ratio 3): the page sees a coarse pointer, so `PageScroll` is not rendered and the window scrolls, as on a phone. Every check script exits 1 when it prints a failing line and 2 when it cannot run.

## Scripts

All are in `scripts/` beside this file.

| Script | Finds | When |
|---|---|---|
| `stray-lines.js <pages…>` | text blocks whose last line is a scrap of a word or two | after any change to wording or type size |
| `layout.js <pages…>` | boxes sticking out sideways, cut text, overlapping neighbours and stacked text with no gap, in main, footer, header and nav; and COVERED: text something is drawn over (a fixed nav covering its own logo text), screen by screen, plus a fixed bar covering a heading on the first screen or right after a jump to an in-page link's target. At 1440, 1024, 720, 390 and 360 | before every publish |
| `contrast.js <pages…>` | text under WCAG AA contrast (4.5:1, 3:1 for large), at 1440, 720 and 390, against the background as painted (translucent layers and opacity composited); text over a picture is listed as UNSURE. aria-hidden copies, invisible or clipped text and the kit's tuning panel are left out | from the first variation on, not only at the end |
| `content.js <pages…> <content-map.md> [--page NAME\|auto\|all] [--section A,B] [--never "a,b"]` | the page's strings from the map's index section (one line per group, `Label:` then strings in backticks, “ ”, 「 」 or " ") missing from the rendered page (MISSING, or HIDDEN when only in a closed part), and anything from the map's never section found anywhere in it (NEVER). The map must have the three fixed sections of `content-map/references/content-map-template.md` (page list, strings index, never list; the Korean headings listed there count); without one it stops with exit 2. The page is found from the file's folder (`--page` to choose); Nav and Footer lines count on every page | after each page is built, and in verify |
| `check-all.js [--quick] [--production] [--out DIR] [--homes a,b] <pages…>` | runs layout, stray-lines, interactions, contrast, content, `scrollers.js`, `environments.js`, and on home pages sections and `motion/scripts/flick.js`, with one browser, several pages at once, and prints only failing lines plus a count per script. A script that exits with anything but 0, crashes or is killed is a failure (`ERROR`), never a pass. `--homes`: the home and landing pages (default: the index.html files in the shallowest folder); name them when checking only some pages. `HOVER`/`HL` are passed to interactions. `--quick`: 720 and 390, no environments | `--quick` each converge round; the full run before a preview is shown and in build and verify |
| `sections.js <pages…>` (`SECTIONS=` optional) | sections of a landing page shorter than the screen, at 1440, 1024, 720 and 390 | before every publish of a home or landing page |
| `interactions.js <pages…>` (`HOVER=` `HL=` optional) | links and buttons that do nothing when clicked, in-page links with no target, relative links to other pages that do not resolve (BROKEN: no such file, or HTTP status 400+), and (with HOVER and HL) hover highlights that land off their item | before every publish of a page people will click through |
| `dom-parity.js <mock> <built> [widths]` | the first elements whose tag, classes, size or text differ, in document order | after porting each page |
| `shot-parity.js <mock> <built> <dir>` then `diff.py <dir>` | share of pixels that differ at fifteen scroll positions of the page's own scroller (the PageScroll viewport when there is one); STUCK when a side cannot scroll | for pages driven by scroll |

`SKIP='<selectors>'` leaves moving scenes and decorative copies out of the first two. `IGNORE='<selectors>'` leaves known, intended differences out of the third. `WIDTHS=720,390` limits any script to those widths (the others load a blank page and report nothing).

`check-all.js` writes each script's raw output to `--out DIR/<script>.txt`. Give each stage its own folder (`.design/build-checks`, `.design/verify`), or verify overwrites build's results. With no `--out` it uses a new temp folder and prints where. On 11 pages it took about 3 minutes for the full run and 1.5 with `--quick`, against 12 running the scripts one after another (run-seoro-2, 4 CPUs).

## Steps

Copy these into the todo list before you start.

1. Decide which pages and which widths matter. Always include the narrowest phone you support.
2. Run `check-all.js` on every page (`--quick` between rounds), or `layout.js` and `stray-lines.js` alone for a small change. Read every line it prints; do not summarise it to yourself. The raw files hold the passing lines when you need them.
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

- **Check overlap in the header too, and contrast from the start.** AIMakingSpace test run (2026-12-11): a collapsed menu pill covered the logo text on phones and `layout.js` missed it (it only looked inside main and footer); white text on the brand blue (3.7:1) was found only at the last stage. `layout.js` now checks COVERED everywhere, and `contrast.js` runs with the diverge checks.
- **Compare words on the screen, not in the file.** AIMakingSpace test run: a bundled page stores Korean as escapes, so a file search reported every string missing. `content.js` reads the rendered page.
- **A link to where the page already is, is not dead.** AIMakingSpace test run: the logo's `#top` at the top of the page read DEAD in every variation. `interactions.js` now skips it.
- **Read the map's index of strings, not every quote in it.** run-seoro-2 (2026-12): `content.js` counted every double-quoted owner instruction in the content map as a page string, so a home page showed 112 MISSING and the never list was not read at all. It now reads the index section the content-map skill writes, keeps the strings of the page being checked, and checks the never section by itself.
- **Judge contrast only on text a person can see.** run-seoro-2: PillNav's aria-hidden hover copy, the kit's own 조정 button (a translucent background read as white) and text clipped out of view gave LOW 1.0:1 on every page, so "no LOW line" could never be met. `contrast.js` now skips those and composites translucent layers.
- **One browser, several pages at once, failing lines only.** run-seoro-2: the full suite over 11 pages took 15 minutes a round and wrote its raw output where build had written its own. `check-all.js` runs it in one go and takes an output folder per stage.
