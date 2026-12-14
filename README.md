# design-mode

A design pipeline for coding agents, packaged as skills. Start one mode and it walks a project from raw context to a verified site, one stage at a time.

It follows the workflow Y Combinator's Head of Design walks through in the Design Review episode ["YC's Head of Design Shows You How To Design With AI"](https://www.ycombinator.com/library/So-yc-s-head-of-design-shows-you-how-to-design-with-ai).

**This is an unofficial community project. It is not made, endorsed, or reviewed by Y Combinator.**

## Status

Skeleton, v0.0.1. The structure is complete and checked. The steps in each skill are a first draft taken from the video. Each skill's `Best practices` section is empty on purpose and is filled in only after the skill has been run on a real project.

## Use

Start the mode at the beginning of a design project, or to resume one:

```
/design-mode
```

The mode reads `.design/state.json` in your project, finds the first unfinished stage, and runs it. It stops at six points and waits for you, unless you have told it to decide for you (that delegation is recorded in `.design/state.json` and survives a new session).

| # | Stage | Skill | Produces | Gate |
|---|---|---|---|---|
| 01 | Collect context and interview | `soul` | `.design/soul.md` | you confirm |
| 02 | Define the content | `content-map` | `.design/content-map.md` | you approve |
| 03 | Gather and read references | `moodboard` | `.design/moodboard/analysis.md` | you confirm |
| 04 | One-shot many variations | `diverge` | `.design/variations/` | auto |
| 05 | Browse and pin | `gallery` | `.design/pins.json` | you pin |
| 06 | Pick a base and graft | `converge` | `.design/converge.md` | you approve |
| 07 | Fix the rules | `design-md` | `DESIGN.md` | auto |
| 08 | Build the real thing on staging | `build` | `.design/build.md` | auto |
| 09 | Tune the details by hand | `tuning-panel` | `.design/params.json` | you tune |
| 10 | Write the version for agents | `machine-page` | `.design/machine-page.md` | auto |
| 11 | Build for production | `build` | `.design/release.md` | auto |
| 12 | Verify on the real surface | `verify` | `.design/verify.md` | auto |

Stages 02, 11 and 12 are not in the video. They are added because the rest cannot be judged without them. Stage 08 builds on staging so that tuning (09) and the agent version (10) change a build that is not yet shipped; stage 11 is the one production build, made from the final values in `.design/params.json`, and stage 12 verifies it.

Stage 01 also settles the logo: the `logo` skill finds out whether the project has one, decides with you whether it needs one, makes it with you if so, and leaves a kit (every colour variant, tab and app icons, share image, a one-page guide) under `.design/logo/kit/`. The build stage installs it.

Every skill also works on its own: `/soul`, `/grill`, `/logo`, `/moodboard`, `/diverge`, `/gallery`, and so on. The moodboard measures the motion of the references the owner likes (`skills/moodboard/scripts/`: record with real wheel input, measure springs, curves and pinned or sideways-scrolling sections) into `.design/moodboard/motion.json`, and part variations are built from those numbers, each saying where it came from.

Fourteen skills sit beside the pipeline. `motion` is one standard for motion with its parts (Section Pager, Reveal) and a flick test. `component-sources` connects React Bits, shadcn/ui, Astryx and the open motion sources (Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata, Animate UI, Codrops demos; each licence read and dated in its `references/sources.json`), builds one catalog, shortlists parts for each role from what the owner asked for, and composes variations from them. `reposition` handles a change of audience or business model that arrives after the content is approved, and marks the later stages it affects `stale`. `layout-audit` is a set of scripts that find broken lines, boxes off screen and overlaps, and compare a built page with its mock. `ground-check` finds out where the project really stands (default branch, deploy, data) before building. `page-sessions` splits a multi-page site across sessions, one per page, after the shared parts are built, using local worktrees and request files (no remote or live messaging needed). `scrolling` is one standard for scrollbars and scroll regions and the one Scroll component every run must use (React, or a single script for plain HTML), with a script that lists every scroller on a page and flags any that is not the component. Page scroll, the section-to-section move and full-screen home sections are page presets, on by default and recorded per project in the content map. `scroll-scene`, `product-replica` and `blog-post` cover a scroll-driven section, a product shown as a replica of its screens, and a post. Empty asset slots are not left as bare boxes: after converge, and whenever the owner points at an empty spot, the agent proposes two or three things that could go there (what it shows, why, how to get it, a sketch, and its own pick) on an asset board where the owner picks one or writes their own; the pack still never makes the company's files itself. `detail-pass` is how one spot the owner points at gets fixed: reproduced at their window, the cause named, fixed at the root, checked on every page, republished to the same link and reported short; the mode uses it at every stage where the owner looks at pages and after release. `part-variations` shows one part (a diagram, a card row) in 6 to 8 genuinely different versions, each inside the real section at computer and phone width, on a board with replay, slow motion, pins, notes and a mix box; it runs after converge and whenever the owner asks to see a part in other forms, and the staging page can show any version in place.

Stages 01 to 08 have been run once on a real project. The best practices in those skills, and all of the skills beside the pipeline, come from that run. Stages 09 to 12 are still as the video describes them, or not yet run.

## How it is put together

```
skills/
  design-mode/
    SKILL.md              the entry point: pipeline table, gates, principle index
    stages/01-soul.md …   one thin file per stage: entry, hand-off to a skill, gate, next
    worker.md             rules every subagent reads first
    references/           state file template (stages, shape, delegation)
  soul/ grill/ logo/ content-map/ moodboard/ diverge/ gallery/ converge/
  design-md/ build/ tuning-panel/ machine-page/ verify/
  component-sources/                            component libraries: setup, catalog, shortlist, variation kit,
                                                gallery, asset board and part board pages
  reposition/ layout-audit/ ground-check/ page-sessions/ called by stages when their situation comes up
  scrolling/                                    the Scroll component (required) and its checking script
  motion/                                       motion standard, Section Pager and Reveal, flick test
  scroll-scene/ product-replica/ blog-post/     for particular kinds of section or content
  detail-pass/                                  one spot the owner points at, fixed and checked everywhere
  part-variations/                              one part in many versions on a board, in the real section
  principle-*/            six short principles from the video
pipeline.json             the stage list the validator checks everything against
scripts/validate.mjs      structural checks
```

- A skill is one folder with one `SKILL.md`. Its `description` says when to use it.
- Every skill has `disable-model-invocation: true`. Nothing loads unless you type its name or another skill names it.
- Skills refer to each other by name. The mode resolves a name to `../<name>/SKILL.md`.
- The mode is an index. The procedure lives in the stage files and the skills.
- State lives in the project, not in the conversation, so a run can be resumed in a new session.

The structure is modelled on [pstack](https://github.com/cursor/plugins/tree/main/pstack). pstack's mode picks one playbook per task. This mode runs every stage in order.

The interview in `grill` is adapted from the `grilling` skill in [mattpocock/skills](https://github.com/mattpocock/skills).

The make-it loop in `logo` follows [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill).

## Check

```
node scripts/validate.mjs
```

## License

MIT

`maintainers/replay/` is not a skill: it is how the skills themselves are tested, by rebuilding a finished run from its records alone and tracing each difference to a fix.

`library/` (see `library/README.md` for what belongs there and how to add an entry) is 서로 UI: one docs page for every standard part (Components › Scroll, Motion › Section Pager and Reveal), with live previews, controls and copy-for-AI. `cd library && npm install && npm run build` writes `library/index.html`.

`owner/taste.md` is the owner's taste across projects: what they turned down and chose. `owner/projects/<project>.md` holds values that belong to one project only (its colours, words, file paths, a part's exact props) and is read only by runs of that project. Both stay in this repository, kept in git by the owner. Every run reads them before choosing references and parts and never edits them, except to add an entry the owner has said yes to (Recording taste in the `design-mode` skill).
