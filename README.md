<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/header-dark.svg">
  <img alt="Design mode: from raw context to a verified site, one stage at a time" src="docs/images/header-light.svg" width="100%">
</picture>

# Design mode

**A design pipeline for coding agents, packaged as skills.** Start one mode and it walks a site from raw context to a verified build, one stage at a time.

You give it everything you have about the project. It interviews you, collects references you like and measures how they move, makes many complete versions of the page, lets you pin the good ones in a gallery, shows single parts in many forms on a board, builds the real thing, gives you knobs to tune it by feel, and checks it on real screen sizes. It stops for your yes at six points. Works with Claude Code, Codex, Cursor and other coding agents.

It follows the workflow Y Combinator's Head of Design walks through in ["YC's Head of Design Shows You How To Design With AI"](https://www.ycombinator.com/library/So-yc-s-head-of-design-shows-you-how-to-design-with-ai).

**This is an unofficial community project. It is not made, endorsed, or reviewed by Y Combinator.**

## Install

Paste this into your coding agent (Claude Code, Codex, Cursor, …):

```
Install Design mode: clone https://github.com/builder-seoro/Design_mode into ~/.claude/skills/design-mode, then run /design-mode
```

Or install it yourself:

**Claude Code plugin** (the whole pack):

```
/plugin marketplace add builder-seoro/Design_mode
/plugin install design-mode@design-mode
```

**Clone** (the whole pack, any agent):

```sh
git clone --single-branch --depth 1 https://github.com/builder-seoro/Design_mode.git ~/.claude/skills/design-mode
```

<details>
<summary>Cursor, Codex, ChatGPT and the skills CLI</summary>

**Cursor.** The repository is a Cursor plugin (`.cursor-plugin/plugin.json` points at `skills/`). Clone it and add the folder as a plugin.

**Codex, ChatGPT and agents that do not read skill files.** Clone the repository and point the agent at [`AGENTS.md`](AGENTS.md). It says where to start and which rules a run must keep. [`llms.txt`](llms.txt) lists every skill with one line each.

**[`skills`](https://github.com/vercel-labs/skills) CLI.** `npx skills add builder-seoro/Design_mode` copies the folders under `skills/` into Claude Code, Codex, Cursor, OpenCode and other agents. It leaves out `owner/` (taste notes), `library/` and `scripts/`, which some steps read, so use the plugin or the clone for full runs.

</details>

**Requirements**

- Node.js 20 or newer.
- [Playwright](https://playwright.dev) with Chromium for the checks: the moodboard's motion recording, gallery and board screenshots, `layout-audit`, `scrolling`, `motion`'s flick test and `verify`. The scripts look for it in your project's `node_modules`, then on `NODE_PATH`; without it they stop and say so. `npm i -D playwright && npx playwright install chromium` in the project is enough.
- ffmpeg, optional: turns a reference's recording into contact sheets (`moodboard/scripts/frames.mjs`).
- Nothing is installed inside the pack. Packages a run needs go into your project's `.design/kit/`.

**Update:** `/plugin marketplace update design-mode`, or `git pull` in the clone.

**Uninstall:** `/plugin uninstall design-mode@design-mode`, or delete the clone.

## Use

Start the mode at the beginning of a design project, or to resume one:

```
/design-mode
```

The mode reads `.design/state.json` in your project, finds the first unfinished stage, and runs it. It stops at six points and waits for you, unless you have told it to decide for you (that delegation is recorded in `.design/state.json` and survives a new session). Everything a stage makes lives in your project under `.design/`, so a run can be picked up in a new session.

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

Stages 02, 11 and 12 are not in the video; the rest cannot be judged without them.

Every skill also works on its own. The most useful ones to start with:

| Command | Use it when |
|---|---|
| `/design-mode` | You are starting or resuming a whole design project. |
| `/detail-pass` | One spot on a page looks or feels wrong: send a screenshot or a word. |
| `/part-variations` | One part is in the right place but not the right form: see 6 to 8 versions side by side. |
| `/moodboard` | You have sites you like and want their pattern, and their motion, measured. |
| `/gallery` | You have several versions and want to flip through them and pin the good ones. |

## What it looks like

![Variation gallery: complete first screens side by side, each at computer and phone width, with a pin and a note](docs/images/gallery.webp)

The gallery: every variation at computer and phone width. Pin the ones you like; pins and notes travel in the link.

![Part board: one first screen in several versions, each in the real section, with replay, slow motion and a mix box](docs/images/board.webp)

A part board: one part in several versions inside the real section, with replay, slow motion, pins and a box to mix them.

![Small-part mode: a button in its rest, hover and pressed states at computer and phone width](docs/images/cta.webp)

Small parts show every state (rest, hover, pressed) instead of one still.

## Skills

The pipeline: `design-mode` runs `soul`, `content-map`, `moodboard`, `diverge`, `gallery`, `converge`, `design-md`, `build`, `tuning-panel`, `machine-page` and `verify` in order. Fourteen more skills sit beside it and are called when their situation comes up, plus six short principles.

<details>
<summary>All skills</summary>

| Skill | Use it when |
|---|---|
| [design-mode](skills/design-mode/SKILL.md) | Starting or resuming a whole design run, stage by stage. |
| [soul](skills/soul/SKILL.md) | Collecting everything known about a project into one file every later decision reads. |
| [grill](skills/grill/SKILL.md) | Interviewing the owner until nothing about the project is assumed. |
| [logo](skills/logo/SKILL.md) | Finding out whether a project has a logo, and making one together if it needs one. |
| [content-map](skills/content-map/SKILL.md) | Deciding what the site says, in what order, and what it must never say. |
| [moodboard](skills/moodboard/SKILL.md) | Reading references for their pattern and measuring how they move. |
| [diverge](skills/diverge/SKILL.md) | Making many complete versions of a page from the same real content. |
| [gallery](skills/gallery/SKILL.md) | Flipping through variations and pinning the good ones. |
| [converge](skills/converge/SKILL.md) | Picking a base from the pins and grafting the best of the others. |
| [part-variations](skills/part-variations/SKILL.md) | Seeing one part in 6 to 8 different versions inside the real section. |
| [design-md](skills/design-md/SKILL.md) | Writing the design rules down once a direction is approved. |
| [build](skills/build/SKILL.md) | Building the approved design in the real codebase, on staging and then for production. |
| [tuning-panel](skills/tuning-panel/SKILL.md) | Fine-tuning a detail by feel with live controls, then saving the values. |
| [machine-page](skills/machine-page/SKILL.md) | Writing the version of the site for AI agents, with an llms.txt. |
| [verify](skills/verify/SKILL.md) | Checking the finished site on real surfaces and sizes, with evidence. |
| [detail-pass](skills/detail-pass/SKILL.md) | Fixing one spot the owner points at, at the root, on every page. |
| [component-sources](skills/component-sources/SKILL.md) | Choosing ready parts from licence-checked libraries for each role on a page. |
| [motion](skills/motion/SKILL.md) | Giving the site one motion standard: speeds, curves, section moves, reveals. |
| [scrolling](skills/scrolling/SKILL.md) | Giving the site one scrolling standard and the one Scroll component. |
| [scroll-scene](skills/scroll-scene/SKILL.md) | Building a section driven by scroll position. |
| [product-replica](skills/product-replica/SKILL.md) | Showing a product as a moving replica of its screens, nothing real exposed. |
| [blog-post](skills/blog-post/SKILL.md) | Writing a researched post that is published only after the owner approves it. |
| [layout-audit](skills/layout-audit/SKILL.md) | Finding broken lines, boxes off screen and overlaps with scripts, not by eye. |
| [ground-check](skills/ground-check/SKILL.md) | Finding out where the project really stands (branch, deploy, data) before building. |
| [page-sessions](skills/page-sessions/SKILL.md) | Splitting a multi-page site across sessions, one per page. |
| [reposition](skills/reposition/SKILL.md) | Handling a change of audience or business model after the content is approved. |
| [principle-build-disposable-tools](skills/principle-build-disposable-tools/SKILL.md) | A choice would otherwise be made by eye, one item at a time. |
| [principle-dump-dont-summarize](skills/principle-dump-dont-summarize/SKILL.md) | Collecting context or passing it to an agent. |
| [principle-handmade-where-intent-matters](skills/principle-handmade-where-intent-matters/SKILL.md) | An asset's whole value is that someone meant every detail. |
| [principle-one-source-of-parameters](skills/principle-one-source-of-parameters/SKILL.md) | The same visual treatment appears on more than one surface. |
| [principle-real-content](skills/principle-real-content/SKILL.md) | Making any variation, mock or prototype. |
| [principle-taste-from-references](skills/principle-taste-from-references/SKILL.md) | Choosing or describing a visual direction. |

</details>

Every skill has `disable-model-invocation: true`: nothing loads unless you type its name or another skill names it.

## Repository layout

```
skills/
  design-mode/          the entry point: SKILL.md, stages/01-soul.md … 12-verify.md, worker.md, state template
  <skill>/          one folder per skill: SKILL.md, plus scripts/ and references/ where needed
owner/              the owner's taste across projects (read by every run, edited only with a yes)
library/            서로 UI: docs pages for the standard parts (Scroll, Section Pager, Reveal)
maintainers/replay/ how the skills are tested: rebuild a finished run from its records
pipeline.json       the stage list everything is checked against
scripts/validate.mjs structural checks
AGENTS.md           start here if your agent does not read SKILL.md files
```

Stages 01 to 08 have been run on real projects, and each skill's `Best practices` comes only from those runs. Stages 09 to 12 are still as the video describes them.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Before a pull request, run:

```sh
node scripts/validate.mjs
```

## License

[MIT](LICENSE).

## Credits

- The workflow: ["YC's Head of Design Shows You How To Design With AI"](https://www.ycombinator.com/library/So-yc-s-head-of-design-shows-you-how-to-design-with-ai), Y Combinator. Unofficial; not affiliated.
- Structure modelled on [pstack](https://github.com/cursor/plugins/tree/main/pstack). The interview in `grill` is adapted from `grilling` in [mattpocock/skills](https://github.com/mattpocock/skills). The make-it loop in `logo` follows [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill).
- Component sources are used under their own licences, each read and dated in [`skills/component-sources/references/sources.json`](skills/component-sources/references/sources.json). shadcn/ui, Astryx, Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata and Codrops demos are MIT (Codrops per repository, code only). React Bits and Animate UI are MIT + Commons Clause: use in a site or product is allowed, redistributing the parts on their own is not, so this repository holds none of their code: a run fetches them into your project at use. Paid tiers (Magic UI Pro, Motion+) and sources without a readable licence are not used.
