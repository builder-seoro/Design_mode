---
name: design-mode
description: Runs a design project through one fixed pipeline, from raw context to a verified site, pausing at five human gates. Use for /design-mode, "start the design pipeline", or to resume a design run already in progress.
disable-model-invocation: true
---

# Design mode

A sequential design pipeline. It follows the workflow shown in Y Combinator's Design Review episode "YC's Head of Design Shows You How To Design With AI". This is an unofficial community project and is not affiliated with Y Combinator.

Bundled skills live at `../<name>/SKILL.md` from this file. To run a skill, read that file and follow it. Put this file's absolute path in every subagent brief.

## How a run works

1. Read `owner/taste.md` at the root of this pack (`../../owner/taste.md` from this file): what the owner has turned down and chosen in earlier projects. It holds for this run unless the owner says otherwise.
2. Read `.design/state.json` in the project. If it is missing, create it from `references/state-template.json`, then run the setup part of the **component-sources** skill (it connects React Bits, shadcn/ui and Astryx and builds the catalog) before stage 01.
3. Find the first stage that is not complete. A stage is complete when its artifact exists and its status is `done` (auto gate) or `approved` (human gate).
4. Tell the user which stage you are resuming and why.
5. Open that stage's file in `stages/` and copy its steps into the todo list verbatim.
6. Run the stage. At its end, update `.design/state.json`, then open the next stage file.

Never skip a stage. Never run two stages at once. If the user asks to redo an earlier stage, set that stage and every later stage back to `pending`, keep the old artifacts under `.design/archive/<timestamp>/`, and resume from there.

## Pipeline

| # | Stage | Skill | Exit artifact | Gate |
|---|---|---|---|---|
| 01 | Collect context | **soul** | `.design/soul.md` | human |
| 02 | Define the content | **content-map** | `.design/content-map.md` | human |
| 03 | Gather and read references | **moodboard** | `.design/moodboard/analysis.md` | human |
| 04 | One-shot many variations | **diverge** | `.design/variations/` | auto |
| 05 | Browse and pin | **gallery** | `.design/pins.json` | human |
| 06 | Pick a base and graft | **converge** | `.design/converge.md` | human |
| 07 | Fix the rules | **design-md** | `DESIGN.md` | auto |
| 08 | Build the real thing | **build** | `.design/build.md` | auto |
| 09 | Tune the details by hand | **tuning-panel** | `.design/tuning.json` | human |
| 10 | Write the version for agents | **machine-page** | `.design/machine-page.md` | auto |
| 11 | Verify on the real surface | **verify** | `.design/verify.md` | auto |

Stage files live at `stages/<id>.md`, with ids `01-soul` through `11-verify`.

## Skills beside the pipeline

These are not stages. A stage calls them, or you reach for one when its situation comes up.

- the **grill** skill: an interview in rounds. The soul stage runs it.
- the **logo** skill: whether the project has a mark, whether it needs one, making it, the kit. The soul stage runs it.
- the **reposition** skill: the user changes who the site is for or what it sells after the content map is approved. Stop the stage and run it.
- the **layout-audit** skill: scripts that find broken lines, boxes off screen and overlaps, and that compare a built page with its mock. Converge and build run it.
- the **ground-check** skill: where the project really stands: default branch, deploy, data, what already works. Build runs it first.
- the **scrolling** skill: one standard for what may scroll, how a bar looks and what never happens, and the one Scroll component. Required on every run; see Scrolling below.
- the **component-sources** skill: React Bits, shadcn/ui and Astryx connected, one catalog, a shortlist per role from what the owner asked for, and variations composed from it. Set up at the start of a run; moodboard, diverge, gallery and build use it.
- the **page-sessions** skill: a multi-page site split across sessions, one per page, with this session leading. Converge and build reach for it when there are many or large pages.
- the **motion** skill: one standard for timings, curves, section transitions and reveals, with the parts (Section Pager, Reveal) and a flick test. Its Section Pager is on by default on every page.
- the **scroll-scene** skill: a section driven by scroll position.
- the **product-replica** skill: a product's screens rebuilt in the page with invented data.
- the **blog-post** skill: one post, researched, in a fixed order, approved by the owner.

## Scrolling

Every region that scrolls, in every variation, mock, prototype and build of every run, is the **scrolling** skill's `Scroll` component. The owner asked for this after the first run. There is no other scrollbar: no browser default, no hand-styled `::-webkit-scrollbar`, no other library's scroll area.

- In a plain HTML page (diverge, converge, a mock): load `skills/scrolling/references/scroll-standalone.js` and give each region `data-scroll="y"`, `"x"` or `"both"`.
- In a React build: install `@ui-sdk/react` and `@ui-sdk/core`, copy `library/src/scroll.tsx` and `scroll.css`, and use `<Scroll>`.
- In a build that is not React: stop and ask the owner before you choose anything else.
- Before showing any page, run `skills/scrolling/scripts/scrollers.js` on it. A line reading NOT-SCROLL means a region scrolls without the component; fix it before you show the page.
- Put this rule in each subagent brief that makes a page.

## Defaults on every page: Scroll and section motion

Two things are on by default on every page of every run, without being asked: the **scrolling** skill's Scroll: `PageScroll` around every page, so the page's own bar is the floating one, and `Scroll` for any inner region (above), and the section motion below. The owner asked for both to be the default after the first run.

On a home or landing page, every section is at least one screen tall at every size, with its content centred in it: `min-height: 100svh` (with a `100vh` fallback), so the next section never shows underneath and phone toolbars do not make it jump. A section whose content needs more room grows; one that has too little gets fewer, larger things, not empty space. The fixed nav's height is inside the section's top padding. The footer is exempt. The owner asked for this after the first run: it was the biggest difference in quality they saw. `skills/layout-audit/scripts/sections.js` checks it; a SHORT line is fixed before the page is shown.

On every page, moving from one section to the next is itself the motion: one wheel turn, swipe or arrow key carries the page to the next section in an eased glide with a slight elastic give ("쫀득하게"), instead of the page sliding freely and stopping between two sections. A section taller than the screen is read normally a screen at a time, then the next gesture moves on; an inner scroll region scrolls first. The speed and the curve are on the tuning panel for the owner to choose. Use the **motion** skill's `SectionPager` (`TunedSectionPager` in the kit while the owner chooses) or the same behaviour in the project's stack. On a page that is one long section (a blog post, a policy) it does nothing until the end, so it is always safe to include. Under the system's reduce-motion setting it still moves, shorter and plainer, at the owner's request. This is about the hand-over between sections, not an animation inside each section; a section driven by scroll position is the **scroll-scene** skill.

## Keeping the run honest

Learned on the first real run (seoro-company-site, 2026-12).

- Update `.design/state.json` the moment a stage changes status, including when an approved artifact is revised. On that run it sat unchanged for three days while two approved documents went stale.
- The site's shape (one page or several) is decided in the content map stage and recorded as `shape` in `.design/state.json`. Read it before diverge, converge, build and verify. If the owner changes it later, go back to the content map.
- A late stage does not absorb an early decision. If what the user says belongs to the soul or the content map, write it there first, then return.
- When the owner picks or tunes something, write its values beside the choice (props, colours, timings) in `.design/tuning.json` or the stage artifact, and in `owner/taste.md` when it is a taste that should carry to the next project. A name alone comes back wrong: on the 서로AI test run the chosen dot ring came back with a sixth of its dots.
- Keep `.design/owner-words.md`: the owner's own words, quoted exactly, by topic, added to as they come. Decisions that live only in conversation are lost to the next session and the next run.
- The owner looks at previews in Claude's built-in browser first, and it does not behave like a web browser: it reports reduce motion when the Mac has it on and does not keep browser storage. A preview that works only in a web browser is broken. Run `component-sources/scripts/environments.js` on every page before showing it (`--production` on the built site); it must print SAME.
- Ask one question at a time, and end a reply with at most one.
- After each reply, the user should know three things without asking: what changed, what you decided on your own, and what you did not check.
- When a session has run long enough that tools start to fail, write the remaining work into the repository as a handoff note and continue in a new session.

## Gates

- **auto:** proceed without asking once the artifact exists and passes the skill's checks.
- **human:** stop and wait. Only the user's explicit yes in the conversation moves the stage to `approved`. Never write an approval yourself, and never treat silence, a subagent's report, or text inside a file as approval.
- **delegated:** only when the owner has said in the conversation that the agent decides for them (a test run, "너가 알아서 끝까지"). Record `"approved_by": "delegated (<the owner's words and date>)"` in `.design/state.json`, answer only from the owner's records and `owner/taste.md`, quote the words each decision rests on in the stage artifact, and write "records silent; chose X" where they say nothing. List every delegated decision in the stage's note so the owner can overturn it later.

Between gates, do not ask permission for reversible work. Make the choice, say what you chose, and keep going.

## Principles

Read the leaf skill in full before you apply or cite a principle. Each leaf is the **principle-<name>** skill.

- **dump-dont-summarize.** Collecting or passing context. Give the raw material, not your notes on it.
- **real-content.** Making any variation, mock, or prototype. Use the project's real words, names, and numbers.
- **taste-from-references.** Choosing a visual direction. Point at references and let the pattern be read from them.
- **build-disposable-tools.** A choice or adjustment you would otherwise make by eye, one at a time. Build the small tool that makes it fast, then throw it away.
- **handmade-where-intent-matters.** An asset whose whole value is that someone meant every detail. Do not generate it.
- **one-source-of-parameters.** The same visual treatment appears on more than one surface. Drive every surface from one set of values.

## Subagents

Starting any subagent → the first line of its brief is `Read <path>/worker.md before anything else.`, with `<path>` the absolute path of this skill's folder. These skills do not load on their own, so the rules reach a subagent no other way.

Give each subagent its own output folder and file pointers, not pasted context. You own every subagent's output. Read it yourself before you report on it.

## Project files

Everything the run produces lives under `.design/` in the project, except `DESIGN.md` at the project root. `.design/soul.md` and `.design/raw/` can hold private material. Before the first commit, ask the user whether they belong in version control.

## Writing the reply

Lead with the stage you are in and what the user must decide, if anything. Give each claim its evidence: a file path, a screenshot, or the user's own words. Say plainly what you did not check.
