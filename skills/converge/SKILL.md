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

Copy these into the todo list before you start.

1. Read every pinned variation end to end, with the user's reason for pinning it.
2. Pick the base: the pin that carries the most of what the user said they liked.
3. From each other pin, name the one or two things worth carrying over. Not most of it.
4. Rebuild those parts inside the base by hand so the page stays coherent. Do not paste sections together.
5. Write the result to `.design/converged/index.html`. For a multi-page site, build every page in the content map's page list under `.design/converged/`, from one generator that shares the header, footer and styles. With many or large pages, use the **page-sessions** skill.
6. Write `.design/converge.md`: the base and why, each graft and its source, and what you left out and why. End it with a **Left for build** list: everything the converged pages stand in for or skip that the real site still needs (a handmade loader, a scroll scene, real product screens, mail sending), one line each with where it is described. Build works from this list.
7. Run the **layout-audit** skill on the result before you show it, and again before every later preview. Run the **scrolling** skill's script with it; every region that scrolls is the Scroll component (`data-scroll` with `scroll-standalone.js`), and no line reads NOT-SCROLL.
8. Log every round after that in `.design/converge.md`: what the user asked, what changed, what you decided on your own. If the user changes who the site is for or what it sells, stop and run the **reposition** skill.

## Outputs

- `.design/converged/index.html`
- `.design/converge.md`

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
