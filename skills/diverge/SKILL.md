---
name: diverge
description: "One-shot many different complete versions of a page from the same real content and references. Use for /diverge, 'give me 16 versions', or when one attempt would lock in the first idea."
disable-model-invocation: true
---

# Diverge

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

Many cheap, complete attempts, each in one shot. The video does this 16 times. Apply the **principle-real-content** skill.

## Inputs

- `.design/soul.md`
- `.design/content-map.md`
- `.design/moodboard/`
- the site's shape in `.design/state.json`
- `.design/components/picks.md`

## Steps

Copy these into the todo list before you start.

1. Set the count. Default 16.
2. Write the shared brief: the content map, the reference images, and the instruction to one-shot a complete page. Every variation gets the same brief. Every variation is wrapped in `PageScroll`, includes the kit's `TunedSectionPager` and uses Scroll for any inner scroll region; these are defaults, not choices. Point the brief at the records and quote them; do not restate a rule more narrowly than the owner said it, because the variations follow the brief over the records. For a multi-page site, each variation makes the home page and one inner page from the list (the one with the most different layout, often a post or a case), with the shared header and footer linking between them; the rest is built in converge.
3. Decide how the variations will differ. One axis is always the combination of parts from `.design/components/picks.md`: build each variation from them with the **component-sources** skill's kit, and list its parts in `rationale.md`. Record the method you used in the Outputs note so it can be judged after the run.
4. Fan out one subagent per variation, each with its own folder `.design/variations/<nn>/`. Follow the Subagents section of the **design-mode** skill.
5. Each variation is one self-contained page that opens from disk, plus a short rationale. Every region that scrolls uses the **scrolling** skill's component: in a variation built with the **component-sources** kit, `import { Scroll } from "@design-mode/scroll"`; in a hand-written HTML page, copy `references/scroll-standalone.js` into the folder and mark the region `data-scroll`. Put this in the shared brief.
6. When all return, open every variation at 1440, 720 (the width of a preview pane beside a chat, where the owner often looks first) and 390, run the **scrolling** skill's script on it, and check it renders, has no NOT-SCROLL line, has no SHORT line from `layout-audit/scripts/sections.js`, no COVERED line from `layout.js`, no LOW line from `contrast.js`, no MISSING line from `content.js`, a SAME line from `component-sources/scripts/environments.js` (the page behaves alike in a web browser and in Claude's built-in browser, where the owner looks first) (one screen per section, see the **design-mode** skill), every button and menu link goes somewhere when clicked (the 문의 button reaches the form), uses real content, and leaks nothing marked not public. Drop one that fails and say so. `skills/layout-audit/scripts/check-all.js` runs all of these in one go (`--quick` between rounds, the full run before showing).
7. Screenshot each variation's first screen at desktop and phone width for the gallery's covers. The owner sees variations only through the gallery.

## Outputs

- `.design/variations/<nn>/index.html` and `rationale.md` per variation
- `.design/variations/README.md`: the brief, how the variations were made to differ, and any dropouts

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
