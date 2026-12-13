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
- `.design/content-map.md` and `.design/assets.md`
- `.design/moodboard/`
- the site's shape in `.design/state.json`
- `.design/components/picks.md`

## Steps

Copy these into the todo list before you start.

1. Set the count: eight unless the owner names another number (step 3).
2. Write the shared brief to `.design/variations/brief.md`: the content map, the reference images, and the instruction to one-shot a complete page. Every variation gets the same brief. Every variation follows the page presets in the content map's **Presets** section (see Page presets in the **design-mode** skill): with `page-scroll` on it is wrapped in `PageScroll`, with `section-pager` on it includes the kit's `TunedSectionPager`, with `full-screen-sections` on its home sections are one screen tall; and every variation uses Scroll for any inner scroll region. These are settings, not choices for a variation to make. Every client file in `.design/assets.md` (a product screen, a photo, a video) is the file when its status is `have`; a `derived allowed` mark may be drawn as the **logo** skill's `[derived]` mark; anything else is an `AssetSlot` from `"@design-mode/assets"` with its id, ratio and kind (`whenMissing="hide"` where its **If missing** column says `hide`); never a fake screen, a stock or generated picture, or a drawn stand-in. Point the brief at the records and quote them; do not restate a rule more narrowly than the owner said it, because the variations follow the brief over the records. For a multi-page site, each variation makes the home page and one inner page from the list (the one with the most different layout, often a post or a case), with the shared header and footer linking between them; the rest is built in converge. Nav links point at the real routes from the content map's Pages table, so the links carry over to converge; a link to a page this variation does not build carries `data-unbuilt` (keep the real `href`). Check variations with `check-all.js --allow-unbuilt`: those links print UNBUILT and do not fail, every other BROKEN line is a fault. List the unbuilt routes in each `rationale.md`. Converge removes every `data-unbuilt` as it builds the pages; its checks run without the flag, so one left behind fails as BROKEN.
3. Make **eight variations** unless the owner names another number. Many cheap one-shots are the point of this stage (the workflow it follows): the owner finds what they want by seeing a wide spread, and four leaves too little to pin across. The owner asked for eight after three runs came back with four (2026-12-13). Decide how the variations will differ. One axis is always the combination of parts from `.design/components/picks.md`: build each variation from them with the **component-sources** skill's kit, and list its parts in `rationale.md`. Write the plan before any variation is made: one line per variation in `.design/variations/README.md` with its value on each axis, so the spread is fixed up front and cannot drift toward the first one made. Record the method you used in the Outputs note so it can be judged after the run.

   When `picks.md` holds fewer parts for a role than there are variations, you may widen it: add parts from the catalog to `.design/components/picks.md`, each with the owner's words or taste line it answers and the reason ("added at diverge: eight variations, three navs"). When the records support no more moving backgrounds (one per page at most, turned-down parts dropped), give the remaining variations a still, type-led or photo first screen instead of reusing a background, and say so in their plan lines.
4. Fan out one subagent per variation, each with its own folder `.design/variations/<nn>/`, the brief file and its line of the plan. Follow the Subagents section of the **design-mode** skill.

   **Without subagents** (the environment has no way to start one), make the variations one at a time in this session, under this isolation rule, and say in the Outputs note that you did:
   - Each variation is made from `.design/variations/brief.md` and its own line of the plan only. Re-read both from the file before starting it; do not work from memory of the brief.
   - Do not open, read, list or copy from any other variation's folder while making one, and do not reuse its code, layout or wording. Shared parts come from the kit, never from a sibling.
   - Finish and close one variation (its page and `rationale.md`) before starting the next. Do not go back to change an earlier one because of a later one.
   - In each `rationale.md`, write the order it was made in and one sentence on how it follows its plan line.
   - List its parts as a `| Role | Part | 보이는 말 |` table (`Say` in an English project). The Part column is for the pipeline (`@react-bits/Antigravity`, props, files); the plain column is what the owner reads on the gallery card: what a visitor sees or feels, in the owner's language, written from what this variation actually does ("마우스를 따라 움직이는 파란 점 고리", "질문을 누르면 답이 펼쳐짐"). No library or part names, file paths, prop names, `@` or `/`, and no number that means nothing to the owner (their own figures, such as 92.2, are fine). The owner, a non-developer, said the cards must speak their language, not developer jargon (seoro-company-site, 2026-12-13). The gallery prints a warning for a table without that column.
   - Look at the variations side by side only in step 6, after all are made. If two came out alike, remake the later one from the brief and its plan line, not by editing it toward difference.
5. Each variation is one self-contained page that opens from disk, plus a short rationale. Every region that scrolls uses the **scrolling** skill's component: in a variation built with the **component-sources** kit, `import { Scroll } from "@design-mode/scroll"`; in a hand-written HTML page, copy `references/scroll-standalone.js` into the folder and mark the region `data-scroll`. Put this in the shared brief.
6. When all return, open every variation at 1440, 720 (the width of a preview pane beside a chat, where the owner often looks first) and 390, run the **scrolling** skill's script on it, and check it renders, has no NOT-SCROLL line, has no SHORT line from `layout-audit/scripts/sections.js` (when `full-screen-sections` is on), no COVERED line from `layout.js`, no LOW line from `contrast.js`, no MISSING line from `content.js`, a SAME line from `component-sources/scripts/environments.js` (the page behaves alike in a web browser and in Claude's built-in browser, where the owner looks first), every button and menu link goes somewhere when clicked (the 문의 button reaches the form), uses real content, and leaks nothing marked not public. Drop one that fails and say so. `skills/layout-audit/scripts/check-all.js --allow-unbuilt --out .design/variations/_checks` runs all of these in one go (`--quick` between rounds, the full run before showing; this stage's raw output goes to `.design/variations/_checks`).
7. Screenshot each variation's first screen at desktop and phone width for the gallery's covers. The owner sees variations only through the gallery.

## Outputs

- `.design/variations/<nn>/index.html` and `rationale.md` per variation
- `.design/variations/brief.md`: the shared brief
- `.design/variations/README.md`: the plan (each variation's place on each axis), how the variations were made (subagents, or one at a time under the isolation rule), and any dropouts

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
