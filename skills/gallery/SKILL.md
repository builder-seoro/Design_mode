---
name: gallery
description: "Build a throwaway page to flip through design variations and pin the good ones. Use for /gallery, 'let me compare these', or after generating variations."
disable-model-invocation: true
---

# Gallery

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

An internal tool, not part of the site. Apply the **principle-build-disposable-tools** skill.

## Inputs

- `.design/variations/`

## Steps

Copy these into the todo list before you start.

1. Build the gallery with the kit's template, from the project: `node <pack>/skills/component-sources/kit/gallery.mjs .design --shots` (Playwright through `NODE_PATH`, as in the **component-sources** setup; `--dpr <n>` takes both covers at pixel ratio n, for example 1 when they double as archive shots; by default desktop is 1 and phone 2). It writes `.design/gallery/index.html`: every built variation as a cover (its first screen at desktop and phone width, taken with Playwright by `--shots`; without it, whatever is in `.design/gallery/covers/`), its number, the short name from its `rationale.md` heading, and the parts from its `| Role | Part | 보이는 말 |` table: each card shows the role in the project's language and the plain column (what a visitor sees or feels, no library names), with the technical part only as a tooltip; the export's `parts_liked` records both (`{say, part}`). A table without the plain column falls back to the technical text and the build warns: add the column (the **diverge** skill's rationale rule) before showing the gallery. Clicking a cover opens the variation's own page, the real HTML, with `?back=<gallery>`: every preview built by `kit/build.mjs` shows a "back to the list" bar for that address, so the gallery never edits a variation's files and a rebuild keeps the bar. Each variation also carries its tuning panel from the kit, and the gallery says so in one line.
2. "Full size" shows a variation inside the gallery with previous and next; "open page" opens it on its own.
3. Pinning: pinned variations move to the top. A card shows only the cover, number, name, 핀, 크게 보기 and 메모; the note box and the liked-parts chips (short names only, the description on hover) open under 메모, and open by themselves once the card is pinned or has a note (the owner, 2026-12-16: "구구절절 있는것도 너무 별로야"). No separate section field: the owner says which part in the note. The export still carries `section` for older pins.
4. Pins, notes and liked parts live in the gallery's address (`#s=…`), so they survive a reload and the trip to a variation and back even in Claude's built-in browser, which blocks storage; storage is only a convenience where it works. A page cannot write `.design/pins.json` itself: "JSON 복사" gives the text (shown to select when the clipboard is blocked); the owner pastes it into the chat and you write it to `.design/pins.json`, adding their words. "붙여 넣기" loads a saved JSON back, and the build seeds the page from `.design/pins.json` (`--pins <file>`, `--pins none`) when the address and storage hold no pins, so a regenerated gallery shows the recorded pins. A pin's visible note (`owner_words`) holds only the owner's own words, quoted, and its `section` names the part of the page in plain language ("첫 화면 배경, 메뉴"); file names, part names and the reasoning behind a pin (`owner/taste.md` lines, which record it rests on) go in pins.json's machine fields (`rests_on`, `why`), which the gallery keeps hidden and returns unchanged in its export. The owner reads those notes on the cards (seoro-company-site, 2026-12-13: a delegated note full of "근거: taste.md Chosen …" was jargon in front of them). Do not patch the generated page; change `kit/gallery.mjs` if it lacks something, so every run gets it.
5. Before publishing, open the gallery page at 1440, confirm it renders with every cover and no page error, and look at one screenshot. That is all: the gallery is a draft stage and is shown fast (the owner's rule, 2026-12-14: "시안 단계는 빠르게 먼저 보여주는 걸로"). `skills/component-sources/scripts/environments.js` and the rest of the checks run in the **converge** stage on the picked variation.
6. Publish the gallery and the variation pages together at one address (an artifact with each variation as a file beside it, the same relative paths as on disk: `gallery/index.html`, `gallery/covers/…`, `variations/<id>/index.html`), so the owner opens one link on a laptop or a phone. Never show variations as a pasted screenshot sheet. Wait for them to pin.
   A run that may not publish (its brief or the owner says so): do not publish. Record in the run's notes, and in `.design/pins.json` when it is written, that the gallery was not published and the local path of `.design/gallery/index.html`, so the owner or a later session can open it and re-pin.
7. Ask what they liked in each pin and record their words in `.design/pins.json`, including which parts they liked.

## Outputs

- `.design/gallery/index.html`
- `.design/pins.json`: pinned ids and the user's reason for each

## Best practices

Each of these comes from the run named beside it.

- **Let the user pin by section.** seoro-company-site: no variation was chosen whole. The owner pinned one for the loop and services, another for the opening, a third for motion. The pins file recorded which part of each was wanted, and convergence started from that.
- **Pins live where the owner's browser can keep them.** design-mode review, 2026-12-13: the owner reviews in Claude's built-in browser, which blocks storage, and a static page cannot write `.design/pins.json`; each run also patched a back button into the variation files, which the next rebuild removed. The kit's template keeps pins in the address and exports JSON, and the back bar comes with every preview build. Tested with storage blocked: a pin and a note survived a reload and a round trip through a variation and its back bar.
- **Covers that open the real page.** seoro-company-site, replay test 2026-12-11: the variations were first shown as one screenshot sheet. The owner asked for a gallery of covers where a click opens each variation's own page.
- **The section goes with the pin, not only in the note.** 서로AI run 3, 2026-12: the export had no field for which section a pin was for, so the section went into the note and was copied into `pins.json` by hand. Each card now has a section field, exported as the pin's `section`.
