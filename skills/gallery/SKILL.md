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

1. Build one page at `.design/gallery/index.html` that shows every variation as a cover: a screenshot of its first screen at desktop and phone width, its number, a short name, and the parts it was built from (from its `rationale.md`). Clicking a cover opens that variation's own page, the real HTML, not a picture. Each variation page gets a fixed "back to the list" button. Each also carries its tuning panel ("조정") from the **component-sources** kit, and the gallery says so in one line.
2. Add a way to open each variation at full size and step to the next and previous.
3. Add pinning. Pinned variations move to the top.
4. Persist pins and the user's notes to `.design/pins.json`.
5. Before publishing, run `skills/component-sources/scripts/environments.js` on every variation page and fix any DIFFERS line: the owner opens these in Claude's built-in browser, which reports reduce motion and blocks storage.
6. Publish the gallery and the variation pages together at one address (an artifact with each variation as a file beside it), so the owner opens one link on a laptop or a phone. Never show variations as a pasted screenshot sheet. Wait for them to pin.
7. Ask what they liked in each pin and record their words in `.design/pins.json`, including which parts they liked.

## Outputs

- `.design/gallery/index.html`
- `.design/pins.json`: pinned ids and the user's reason for each

## Best practices

Each of these comes from the run named beside it.

- **Let the user pin by section.** seoro-company-site: no variation was chosen whole. The owner pinned one for the loop and services, another for the opening, a third for motion. The pins file recorded which part of each was wanted, and convergence started from that.
- **Covers that open the real page.** seoro-company-site, replay test 2026-12-11: the variations were first shown as one screenshot sheet. The owner asked for a gallery of covers where a click opens each variation's own page.
