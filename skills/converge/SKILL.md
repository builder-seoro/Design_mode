---
name: converge
description: "Turn pinned variations into one design by picking a base and grafting the best parts of the others. Use for /converge, 'combine the ones I pinned', or after the user has pinned variations."
disable-model-invocation: true
---

# Converge

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

Take this piece from that one and put it together. The result must read as one design.

## Inputs

- `.design/pins.json`
- `.design/variations/`

## Steps

Copy these into the todo list before you start. A one-page site runs only phase 6a. A multi-page site (`shape` in `.design/state.json`) runs 6a, then 6b.

**Phase 6a: the base and two settled pages**

1. Read every pinned variation end to end, with the user's reason for pinning it.
2. Pick the base: the pin that carries the most of what the user said they liked.
3. From each other pin, name the one or two things worth carrying over. Not most of it.
4. Rebuild those parts inside the base by hand so the page stays coherent. Do not paste sections together. Apply the page presets from the content map's **Presets** section (see Page presets in the **design-mode** skill). A client file not yet supplied stays a slot, as in the variations (`AssetSlot` with `whenMissing` from its **If missing** column, or in hand-written HTML an element with `data-asset-slot="<id>" data-asset-state="missing"` at the asset's `aspect-ratio`); never a fake screen.
5. Write the result to `.design/converged/index.html`. For a multi-page site, build the home page and one inner page (the one with the most different layout, as in diverge) under `.design/converged/`, from one generator that shares the header, footer and styles. The generator is what 6b and the page sessions extend.
6. Write `.design/converge.md`: the base and why, each graft and its source, and what you left out and why.
7. Each round, show fast: open the page at 1440, confirm it renders with no page error and no sideways scroll, look at one screenshot, and show it (the owner's rule, 2026-12-14: "시안 단계는 빠르게 먼저 보여주는 걸로"). Run the full checks once, when the owner says the pages are nearly settled and before you record 6a settled: the **layout-audit** skill (`skills/layout-audit/scripts/check-all.js --out .design/converged/checks`) and the **scrolling** skill's script; every inner region that scrolls is the Scroll component (`data-scroll` with `scroll-standalone.js`), and no line reads NOT-SCROLL. A round that changes motion or scrolling itself (the pager, a scroll scene) also runs that part's own check (`skills/motion/scripts/flick.js`) on the changed page before showing, since a broken scroll cannot be seen in a screenshot.
8. Show the two pages and work with the owner until they say both are settled. When you show the owner choices (the base, the grafts, a part to keep or drop), name each by what a visitor sees or feels in the owner's language, as the gallery's plain column does, not by library or part names. Log every round in `.design/converge.md`: what the user asked, what changed, what you decided on your own. If the user changes who the site is for or what it sells, stop and run the **reposition** skill. When the owner says the two are settled, write "6a settled" with their words and the date in `.design/converge.md`, and set `"phase": "6b"` on `06-converge` in `.design/state.json`. Under a delegation, settle them from the records as Gates › delegated in the **design-mode** skill says.

**Phase 6b: the remaining pages (multi-page sites only)**

9. Build every other page in the content map's page list from the settled pages and the shared generator, changing only what each page's content needs. A change to the shared header, footer, styles or generator goes back to the two settled pages too, and is shown to the owner. With many or large pages, use the **page-sessions** skill: this session keeps the generator and the shared files, and each page session builds its pages from them. When the environment cannot open other sessions, build them all in this session and say so in `.design/converge.md`.
10. Run step 7's checks on every page and on the links between pages, without `--allow-unbuilt`: remove every `data-unbuilt` mark left from the variations as its page is built (6a keeps it on links to pages 6b has not built yet, and checks with the flag).
11. Log each round as in step 8.

**Part variations (after 6a, before 07)**

- When the owner calls one part weak, asks for options, or a diagram carries the page's main idea, run the **part-variations** skill on it: 6 to 8 structurally different versions of that one part in the real section, on a board where the owner pins, notes and mixes. Record the pick in `.design/parts/<part>.md` and link the board at the end of `.design/converge.md`.

**Close (both shapes)**

12. End `.design/converge.md` with a **Left for build** list: everything the converged pages stand in for or skip that the real site still needs (a handmade loader, a scroll scene, the client files still missing from `.design/assets.md` by id, mail sending), one line each with where it is described. Build works from this list.
13. Record the values the owner chose for anything tuned by feel (a part's props, the section move) in `.design/converge.md`, with their words; stage 07 carries them into `.design/params.json`. Under a delegation nothing is tuned by feel: record the values the records give (this project's note, picks.md, the pinned variations' props) and write "from the records, not tuned" beside them, so stage 09 knows they are untested by the owner.

## Outputs

- `.design/converged/index.html`, and for a multi-page site every page under `.design/converged/`
- `.design/converge.md`, with "6a settled" and the **Left for build** list

## Best practices

Each of these comes from the run named beside it.

- **Publish one preview and keep it at one address.** seoro-company-site: the converged pages went to a single link that was republished about a hundred and fifty times. The owner always looked at the same place, on a phone as often as a desktop.
- **One question at a time, and say what you changed that was not asked.** seoro-company-site: the owner asked for this early. Every reply then ended with at most one question, and listed separately anything the agent decided on its own (a split of one question into two, a word changed for grammar).
- **A rejected direction is recorded and not offered again.** seoro-company-site: a 3D laptop scene in the style of a component gallery was built, rejected in one sentence, and reverted. The note "do not propose this again" kept it from returning in later rounds.
- **Changes to who the site is for do not belong to this stage.** seoro-company-site: convergence absorbed a new business model, a new audience and a new headline without going back. The page stayed coherent only because each change was written into the soul file at once; the content map went stale. Run the **reposition** skill instead of carrying on.
- **Audit the pages with scripts, not by eye.** seoro-company-site: stray last words on a line, two titles visible at once during a transition, laptops cut off on wide screens and a phone menu bar inflated by the browser's minimum font size were each found by the owner first. After that the **layout-audit** skill's scripts ran before every publish.
- **Build the pages from one generator.** seoro-company-site: twelve pages shared a header, footer and styles through one small build script. A footer change was one edit. Before that, a shared block had been pasted into several files and drifted.
- **Publish the pages as files, not as one inlined document.** seoro-company-site: inlining the font into every page made each one about 6MB and the upload failed. Separate files with shared assets brought pages to under 200KB.
- **Read what sits between two markers before replacing it.** seoro-company-site: a style block replaced "between two comments" also held two unrelated rules, which vanished. They came back from version control. Commit after every round so that is possible.
