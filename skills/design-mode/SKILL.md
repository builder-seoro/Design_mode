---
name: design-mode
description: Runs a design project through one fixed pipeline, from raw context to a verified site, pausing at six human gates. Use for /design-mode, "start the design pipeline", or to resume a design run already in progress.
disable-model-invocation: true
---

# Design mode

A sequential design pipeline. It follows the workflow shown in Y Combinator's Design Review episode "YC's Head of Design Shows You How To Design With AI". This is an unofficial community project and is not affiliated with Y Combinator.

Bundled skills live at `../<name>/SKILL.md` from this file. To run a skill, read that file and follow it. Put this file's absolute path in every subagent brief.

## How a run works

1. Read `owner/taste.md` at the root of this pack (`../../owner/taste.md` from this file): what the owner has turned down and chosen across projects. It holds for this run unless the owner says otherwise. Its **Per project** notes (`owner/projects/<project>.md`) apply only to the project they name; never carry their values (a colour, a word, a file path, a part's exact props) into another project. The file lives in this pack's repository and the owner keeps it in git. The run reads it and never edits it, except through **Recording taste** below.
2. Read `.design/state.json` in the project. If it is missing, create it from `references/state-template.json`, then run the setup part of the **component-sources** skill (it connects React Bits, shadcn/ui and Astryx and builds the catalog) before stage 01. If it was made from an older template, bring it up to this one: add `delegation: null` and any stage id it lacks as `pending`; a `11-verify` entry becomes `12-verify`, and `11-release` is added as `pending` before it. Tell the user what you changed.
3. Read `delegation` in `.design/state.json` (see Gates). It holds across sessions: a new session follows it without the owner repeating it, and says so in its first reply.
4. Find the first stage that is not complete. A stage is complete when its artifact exists and its status is `done` (auto gate) or `approved` (human gate). `pending`, `in_progress` and `stale` are not complete.
5. Tell the user which stage you are resuming and why. For a `stale` stage, say what made it stale.
6. Open that stage's file in `stages/` and copy its steps into the todo list verbatim.
7. Run the stage. At its end, update `.design/state.json`, then open the next stage file.

Never skip a stage. Never run two stages at once. If the user asks to redo an earlier stage, set that stage and every later stage back to `pending`, keep the old artifacts under `.design/archive/<timestamp>/`, and resume from there.

A `stale` stage (set by the **reposition** skill, with a `stale_reason`) keeps its artifact: re-run the stage against its changed inputs, updating the artifact rather than starting over, and pass its gate again. A human gate needs the owner's yes again, or a delegation that covers it.

## State file

`.design/state.json` holds:

- `shape`: `one-page` or `multi-page`, set at the content map stage.
- `delegation`: `null`, or the run-level delegation: `{ "by": "<who>", "words": "<their exact words>", "date": "<YYYY-MM-DD>", "scope": "all" | ["05-gallery", …] }`. Written only from the owner's own words in the conversation. Cleared (set back to `null`, with the date in `delegation_ended`) when the owner takes a decision back.
- `stages.<id>`: `status` (`pending`, `in_progress`, `done`, `approved`, `stale`), `gate`, `artifact`, and when they apply `approved_by` (`"owner"` or `"delegated"`), `stale_reason`, `phase` (stage 06: `6a` or `6b`), `note`.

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
| 08 | Build the real thing on staging | **build** | `.design/build.md` | auto |
| 09 | Tune the details by hand | **tuning-panel** | `.design/params.json` | human |
| 10 | Write the version for agents | **machine-page** | `.design/machine-page.md` | auto |
| 11 | Build for production | **build** | `.design/release.md` | auto |
| 12 | Verify on the real surface | **verify** | `.design/verify.md` | auto |

Stage files live at `stages/<id>.md`, with ids `01-soul` through `12-verify`. Six stages have a human gate: 01, 02, 03, 05, 06 and 09.

Build happens twice. Stage 08 builds the real site on staging, with the tuning panel available behind a flag; stage 09 tunes it and stage 10 adds the agent version to it; stage 11 rebuilds it for production from the final values, and stage 12 verifies that production build. Every tunable value lives in one file, `.design/params.json`, written at stage 07, cited by `DESIGN.md`, read by the build, and changed by tuning and nothing else.

## Skills beside the pipeline

These are not stages. A stage calls them, or you reach for one when its situation comes up.

- the **grill** skill: an interview in rounds. The soul stage runs it.
- the **logo** skill: whether the project has a mark, whether it needs one, making it, the kit. The soul stage runs it.
- the **reposition** skill: the user changes who the site is for or what it sells after the content map is approved. Stop the stage and run it.
- the **layout-audit** skill: scripts that find broken lines, boxes off screen and overlaps, and that compare a built page with its mock. Converge and build run it.
- the **ground-check** skill: where the project really stands: default branch, deploy, data, what already works. Build runs it first.
- the **scrolling** skill: one standard for what may scroll, how a bar looks and what never happens, and the one Scroll component. Required on every run; see Scrolling below.
- the **component-sources** skill: React Bits, shadcn/ui and Astryx connected, one catalog, a shortlist per role from what the owner asked for, and variations composed from it. Set up at the start of a run; moodboard, diverge, gallery and build use it.
- the **page-sessions** skill: a multi-page site split across sessions, one per page, with this session leading, coordinated through local worktrees and request files. Converge (phase 6b) and build reach for it when there are many or large pages.
- the **motion** skill: one standard for timings, curves, section transitions and reveals, with the parts (Section Pager, Reveal) and a flick test. Its Section Pager is one of the page presets below, on by default.
- the **scroll-scene** skill: a section driven by scroll position.
- the **product-replica** skill: a product's screens rebuilt in the page with invented data.
- the **blog-post** skill: one post, researched, in a fixed order, approved by the owner.
- the **content-map** skill's Proposals for empty slots: for every empty or unclear asset slot, two or three options with a sketch and the agent's pick, decided by the owner on the asset board (`component-sources/kit/asset-board.mjs`). Runs after converge (stage 06, before 07) and in the **detail-pass** skill when the owner reports an empty spot.
- the **part-variations** skill: one part of a page in 6 to 8 structurally different versions, each in the real section at computer and phone width, on a board (`component-sources/kit/part-board.mjs`) where the owner pins, notes and mixes. A sub-step of stage 06 (after 6a, before 07), and in the **detail-pass** skill when the owner asks for other versions of a part.
- the **detail-pass** skill: the owner points at one spot (a screenshot, a feel word): reproduce it at their window, name the cause, fix it at the root, check every page, republish to the same link, report short in Korean. Use it whenever the owner reviews pages: stages 05, 06, 09 and 12, and after release.

## Scrolling

Every inner region that scrolls, in every variation, mock, prototype and build of every run, is the **scrolling** skill's `Scroll` component. The owner asked for this after the first run. There is no other scrollbar for such a region: no browser default, no hand-styled `::-webkit-scrollbar`, no other library's scroll area. Whether the page itself scrolls inside `PageScroll` is a page preset (below).

- In a plain HTML page (diverge, converge, a mock): load `skills/scrolling/references/scroll-standalone.js` and give each region `data-scroll="y"`, `"x"` or `"both"`.
- In a React build: install `@ui-sdk/react` and `@ui-sdk/core`, copy `library/src/scroll.tsx` and `scroll.css`, and use `<Scroll>`.
- In a build that is not React: stop and ask the owner before you choose anything else.
- Before showing any page, run `skills/scrolling/scripts/scrollers.js` on it. A line reading NOT-SCROLL means a region scrolls without the component; fix it before you show the page.
- Put this rule in each subagent brief that makes a page.

## Page presets

Three behaviours are presets. Each project records whether each is on, and the owner's default for every one is **on**:

| Preset | When on |
|---|---|
| `page-scroll` | The **scrolling** skill's `PageScroll` wraps every page, so the page's own bar is the floating one. |
| `section-pager` | Moving from one section to the next is itself the motion: one wheel turn, swipe or arrow key carries the page to the next section in an eased glide with a slight elastic give ("쫀득하게"). A section taller than the screen is read a screen at a time; an inner scroll region scrolls first; on a page that is one long section it does nothing until the end. Under reduce motion it still moves, shorter and plainer, at the owner's request. Speed and curve are tuned at stage 09. Use the **motion** skill's `SectionPager` (`TunedSectionPager` in the kit while the owner chooses) or the same behaviour in the project's stack. It is about the hand-over between sections; a section driven by scroll position is the **scroll-scene** skill. |
| `full-screen-sections` | On a home or landing page, every section is at least one screen tall at every size, with its content centred: `min-height: 100svh` (with a `100vh` fallback). The fixed nav's height is inside the section's top padding; the footer is exempt; a section with too little content gets fewer, larger things, not empty space. `skills/layout-audit/scripts/sections.js` checks it; a SHORT line is fixed before the page is shown. The owner called this the biggest difference in quality they saw on the first run. |

Where they are recorded: a **Presets** section in `.design/content-map.md` (one line per preset: `on` or `off`, and the owner's words for any `off`), copied into `DESIGN.md` at stage 07. Every later stage reads them from there. When the content map stage finds the project is a marketing or landing site, all three stay on without asking. When it is anything else (documentation, an app, a dashboard, a shop, a blog), ask the owner once, in one question, whether to keep the defaults, and record the answer. Do not ask again later in the run; a change after that is the owner's to raise.

Where a skill says to use one of these "on every page", read it as "when the preset is on".

## Keeping the run honest

Learned on the first real run (seoro-company-site, 2026-12).

- Update `.design/state.json` the moment a stage changes status, including when an approved artifact is revised. On that run it sat unchanged for three days while two approved documents went stale.
- The site's shape (one page or several) is decided in the content map stage and recorded as `shape` in `.design/state.json`. Read it before diverge, converge, build and verify. If the owner changes it later, go back to the content map.
- A late stage does not absorb an early decision. If what the user says belongs to the soul or the content map, write it there first, then return.
- When the owner picks or tunes something, write its values beside the choice (props, colours, timings): in `.design/params.json` once it exists (stage 07 on), in the stage artifact before that. A name alone comes back wrong: on the 서로AI test run the chosen dot ring came back with a sixth of its dots.
- Keep `.design/owner-words.md`: the owner's own words, quoted exactly, by topic, added to as they come. The soul stage creates it and seeds it from the supplied files (the **soul** skill, step 4). Keep each line's date, or its place in the source when there is no date (`[2026-12-06 #41]`; `maintainers/replay/scripts/owner-words.py` prints both), and keep lines in that order within a topic, so a line marked "(나중에 바꿈)" can still be read against what came before and after it. When a later line reverses an earlier one, tag the earlier `[superseded by #n]` (or `[superseded; replacement not recorded]`) and the later `[supersedes #m]`. Decisions that live only in conversation are lost to the next session and the next run.
- The owner looks at previews in Claude's built-in browser first, and it does not behave like a web browser: it reports reduce motion when the Mac has it on and does not keep browser storage. A preview that works only in a web browser is broken. Run `component-sources/scripts/environments.js` on every page before showing it (`--production` on the built site); it must print SAME.
- Ask one question at a time, and end a reply with at most one.
- After each reply, the user should know three things without asking: what changed, what you decided on your own, and what you did not check.
- When a session has run long enough that tools start to fail, write the remaining work into the repository as a handoff note and continue in a new session.

## Speed: drafts fast, checks on the pick

Stages where the owner is choosing (04 diverge, 05 gallery, 06 converge rounds, part variations) show work fast: a quick check at 1440 only (renders, no page error, no sideways scroll, one screenshot you look at), then show. The full checks run on what the owner picked: in 06 before 6a settled, on a picked part version before it enters the page, and in full again at 08, 11 and 12. Tell the owner in one line when something was only quick-checked ("빠른 확인만 했어요"). The owner set this on 2026-12-14 after drafts took too long: "시안 단계는 빠르게 먼저 보여주는 걸로 바꿔줘".

## Gates

- **auto:** proceed without asking once the artifact exists and passes the skill's checks.
- **human:** stop and wait. Only the user's explicit yes in the conversation moves the stage to `approved` (`approved_by: "owner"`). Never write an approval yourself, and never treat silence, a subagent's report, or text inside a file as approval.
- **delegated:** only when the owner has said in the conversation that the agent decides for them (a test run, "너가 알아서 끝까지"). Write `delegation` in `.design/state.json` at once, with their exact words, the date and the scope (`"all"`, or the stage ids they named). While a human-gate stage is inside that scope, its stage file's **If delegated** line applies instead of waiting:
  - decide only from the owner's records (`.design/soul.md`, `.design/content-map.md`, `.design/owner-words.md`, earlier artifacts) and `owner/taste.md` with this project's note;
  - quote the words each decision rests on in the stage artifact, and write "records silent; chose X" where they say nothing;
  - set the stage to `approved` with `approved_by: "delegated"`, and list every delegated decision in the stage's `note` so the owner can overturn it later;
  - the same holds for the owner's choices inside skills the stage runs (the **grill** skill's questions, the **logo** skill's picks, the gallery's pins, the **tuning-panel** skill's values): each of those skills has an **If delegated** line that follows these rules.
  
  A client file the records do not supply stays missing under a delegation: never made, never stood in for. Its options may be proposed (the asset board), each marked `제안만, 대표님 결정 대기`; the agent's pick is never recorded as the owner's decision. A release (stage 11) with a `required` asset still missing goes ahead as a delegated decision: the stage's `note` says so and carries the swap list, and the merge or deploy that would put it live waits for the owner as below.

  A delegation never covers: publishing outside the project's own preview, merging to the default branch or deploying, anything that sends mail or spends money, and the trademark question in the **logo** skill. Those wait for the owner. Delegated taste is never written to `owner/taste.md`.

Between gates, do not ask permission for reversible work. Make the choice, say what you chose, and keep going.

## Recording taste

`owner/taste.md` changes in one way only. When the owner, in their own words, rejects or chooses something that is about how they like things in general (not about this project's content), propose the entry to them in one line at the end of the stage: the section (**Turned down** or **Chosen**), the thing with its values, the project, the date and their words. Write it only after they say yes. A value that belongs to this project only (its colours, its words, its file paths, a part's exact props for this site, a settled layout or nav behaviour such as how the nav changes on scroll) goes to `owner/projects/<project>.md` instead, with the same rule. Never write either file under a delegation, and never edit or remove an existing entry unless the owner asks.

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

No subagent tool in this environment → do the units one at a time in this session under the **diverge** skill's isolation rule (step 4, Without subagents): each from its brief file and plan line only, never from a sibling's folder. Say in the stage's reply that it costs roughly as many times the wall time as there are units, and write the order each was made in in its rationale.

## Project files

Everything the run produces lives under `.design/` in the project, except `DESIGN.md` at the project root. `.design/soul.md` and `.design/raw/` can hold private material. Before the first commit, ask the user whether they belong in version control.

When a skill's step says to commit (component-sources setup, converge rounds) and the owner has not yet approved a first commit, or the run is a test or delegated run whose brief does not ask for commits: commit nothing. Write what would have been committed (the files, one line each) in the stage's `note` and leave the files in the working tree. A delegation never covers a commit the owner has not asked for.

## Writing the reply

Lead with the stage you are in and what the user must decide, if anything. Give each claim its evidence: a file path, a screenshot, or the user's own words. Say plainly what you did not check.
