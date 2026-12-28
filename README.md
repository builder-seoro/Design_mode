**English** · [한국어](README.ko.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/header-dark.svg">
  <img alt="Design mode: from raw context to a verified site, one stage at a time" src="docs/images/header-light.svg" width="100%">
</picture>

# Design mode

**A design pipeline for coding agents, packaged as skills.** Start one command and it walks a website from raw context to a verified build, one stage at a time.

```
Install Design mode: clone https://github.com/builder-seoro/Design_mode into ~/.claude/skills/design-mode, then run /design-mode
```

[Before and after](#before-and-after) · [The 12 stages](#the-12-stages) · [What you see at each stage](#what-you-see-at-each-stage) · [Install](#install) · [Skills](#skills) · [FAQ](#faq)

[![YC's Head of Design Shows You How To Design With AI](https://img.youtube.com/vi/VbqaL_eHhKY/maxresdefault.jpg)](https://youtu.be/VbqaL_eHhKY)

Design mode is a harness built on the workflow YC's Head of Design shows in [this video](https://youtu.be/VbqaL_eHhKY): collect everything, look at references, make many complete versions, pin the good parts, converge, then tune by hand. Design mode turns each step into a skill your coding agent runs, and adds the steps the video skips (content, release, verification).

You give it everything you have about the project. It interviews you, collects references you like and measures how they move, makes many complete versions of the page, lets you pin the good ones in a gallery, shows single parts in many forms on a board, builds the real thing, gives you knobs to tune it by feel, and checks it on real screen sizes. It stops for your yes at six points. Works with Claude Code, Codex, Cursor and other coding agents.

**This is an unofficial community project. It is not made, endorsed, or reviewed by Y Combinator.**

## Before and after

The same company's website, made two ways.

<img src="docs/images/before-after/hero.webp" width="100%" alt="First screen of both sites: Before on the left, After on the right">

| First screen | |
|---|---|
| **Before** | Clean and usable, but the headline ("일하던 방식 그대로, 우리 회사 시스템이 됩니다") is a line the model wrote for any company, and the hero shows a made-up quote-request screen. |
| **After** | The owner's own headline and offer ("기업 맞춤형 AI 업무 시스템 구축", "기본 교육부터 DX 나아가 AX까지"), on a dot field whose motion was measured from a reference, not guessed. |

<img src="docs/images/before-after/process.webp" width="100%" alt="How they work: Before's four-step row next to After's 서로FDE loop with prices">

| How they work | |
|---|---|
| **Before** | A generic four-step row (듣기 / 정하기 / 만들기 / 넓히기) that would fit any agency. |
| **After** | The company's real service: the 서로FDE loop (실무자와 직접 소통 → 프로토타입 모듈 개발 → 피드백 반영 → 업무 적용) with its real public prices, drawn with the brand's clay figures. |

<details>
<summary>Whole pages side by side</summary>

| Before | After |
|---|---|
| <img src="docs/images/before-after/before-full.webp" width="100%" alt="The whole Before page"> | <img src="docs/images/before-after/after-full.webp" width="100%" alt="The whole After page"> |
| A tidy, complete page: services, a who-does-what table, FAQ, contact form. Everything in it could be said by any software agency. | The company's own problems, products, loop, numbers and FAQ, in the order the owner approved. |

</details>

**How each was made.**

- **Before.** A fresh Claude Code session in an empty folder: no files, no skills, no project context. It was given only this prompt:

  > 서로AI 웹사이트 만들어줘. 기업 맞춤형 업무 시스템 만들어주고, 컨설팅 자문, FDE 개발, 개발 외주 동행해주는 서비스야.

  plus "save as one index.html, no external images or font CDNs". The page it made is [`docs/before-after/before.html`](docs/before-after/before.html). It is a decent generic page; that is the point of the comparison.
- **After.** The same company's site built with Design mode, on its first real run (2026-12): interview, content map, measured references, 8 variations, gallery pins, converge, build. Client logos are hidden in the shots.

## The 12 stages

```mermaid
flowchart TD
    classDef gate fill:#fff4c2,stroke:#b8860b,stroke-width:2px,color:#000
    classDef auto fill:#eef2ff,stroke:#6b7bd6,color:#000

    S01["01 Soul<br/>you confirm"]:::gate
    S02["02 Content map<br/>you approve"]:::gate
    S03["03 Moodboard<br/>you confirm"]:::gate
    S04["04 Diverge<br/>8 variations"]:::auto
    S05["05 Gallery<br/>you pin"]:::gate
    S06["06 Converge<br/>you approve"]:::gate
    PV["Part variations<br/>one part, 6 to 8 forms"]:::auto
    S07["07 DESIGN.md"]:::auto
    S08["08 Build on staging"]:::auto
    DP["Detail pass<br/>fix the spot you point at"]:::auto
    S09["09 Tune<br/>you tune"]:::gate
    S10["10 Machine page"]:::auto
    S11["11 Release"]:::auto
    S12["12 Verify"]:::auto

    S01 --> S02 --> S03 --> S04 --> S05 --> S06
    S06 -. "a part needs another form" .-> PV
    PV -. "pick one" .-> S06
    S06 --> S07 --> S08
    S08 -. "you review a page" .-> DP
    DP -. "fixed on every page" .-> S08
    S08 --> S09 --> S10 --> S11 --> S12
```

Yellow boxes are the six owner gates: the run waits for your explicit yes there. Blue boxes run on their own. Dotted lines are side steps you call when needed.

Start or resume with `/design-mode`. The mode reads `.design/state.json` in your project, finds the first unfinished stage, and runs it. It stops at six points and waits for you, unless you have told it to decide for you (that delegation is recorded in `.design/state.json` and survives a new session). Everything a stage makes lives in your project under `.design/`, so a run can be picked up in a new session.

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

## What you see at each stage

<details open>
<summary><b>Understand</b> (01 to 03)</summary>

| | |
|---|---|
| <img src="docs/images/stages/01-soul.webp" width="100%" alt="Stage 01, soul"> | **01 · Soul.** You answer one short question at a time; every answer is kept in your own words, and where your words overrule old documents, a decision row records it. |
| <img src="docs/images/stages/02-content-map.webp" width="100%" alt="Stage 02, content map"> | **02 · Content map.** You read and approve what the site says and in which order: why it exists, who it is for, and the exact words for each home section. |
| <img src="docs/images/stages/03-moodboard.webp" width="100%" alt="Stage 03, moodboard"> | **03 · Moodboard.** The sites you like are recorded and measured; you approve a table of real numbers (bounce, timings, curves) instead of adjectives. |

</details>

<details>
<summary><b>Explore</b> (04 to 06)</summary>

| | |
|---|---|
| <img src="docs/images/stages/04-diverge.webp" width="100%" alt="Stage 04, diverge"> | **04 · Diverge.** Eight complete first drafts of the same page arrive at once, each built a different way. Nothing to decide yet. |
| <img src="docs/images/stages/05-gallery.webp" width="100%" alt="Stage 05, gallery"> | **05 · Gallery.** You open each draft, pin the parts you like and note why in your own words, e.g. "the Q&A part from 02, the loop from 07". |
| <img src="docs/images/stages/06-converge.webp" width="100%" alt="Stage 06, converge"> | **06 · Converge.** Your pins are merged into one page; you review it section by section and approve it as the design to build. |

</details>

<details>
<summary><b>Build</b> (07 to 08)</summary>

| | |
|---|---|
| <img src="docs/images/stages/07-design-md.webp" width="100%" alt="Stage 07, DESIGN.md"> | **07 · DESIGN.md.** The approved look is written down as rules (colour, type, spacing, motion) that every later page and agent follows. |
| <img src="docs/images/stages/08-build.webp" width="100%" alt="Stage 08, build"> | **08 · Build.** The real site is built on staging with working pages and forms; you click through it like a visitor before anything goes public. |

</details>

<details>
<summary><b>Tune and ship</b> (09 to 12)</summary>

| | |
|---|---|
| <img src="docs/images/stages/09-tune.webp" width="100%" alt="Stage 09, tune"> | **09 · Tune.** A panel opens on the page; you drag sliders (how bouncy, how fast, how big) until it feels right, and the values go back into the code. |
| <img src="docs/images/stages/10-machine-page.webp" width="100%" alt="Stage 10, machine page"> | **10 · Machine page.** Beside each page for people, a plain-text version for AI agents plus an `llms.txt`, so ChatGPT or Claude read the site correctly. |
| <img src="docs/images/stages/11-release.webp" width="100%" alt="Stage 11, release"> | **11 · Release.** A short checklist of what must be true before going live (checks pass, legal text read, a test inquiry arrives); only then does production ship. |
| <img src="docs/images/stages/12-verify.webp" width="100%" alt="Stage 12, verify"> | **12 · Verify.** The live pages are checked at several widths, phone to wide desktop, for overflow, overlap, contrast and missing words; you get a short pass/fail report. |

</details>

Images 01 to 08 come from the first real run. That run stopped at stage 08, so 09 to 12 were made with the kit on demo or real-site material: 09 is a demo page with the real tuning panel, 10 a machine page written from the site's text, 11 the project's real launch checklist, 12 a real `layout-audit` run.

### Tools you get along the way

| | |
|---|---|
| <img src="docs/images/gallery.webp" width="100%" alt="Variation gallery: complete first screens at computer and phone width, with a pin and a note"> | **Gallery.** Every variation at computer and phone width. Pins and notes travel in the link. |
| <img src="docs/images/board.webp" width="100%" alt="Part board: one first screen in several versions inside the real section"> | **Part board.** One part in several versions inside the real section, with replay, slow motion, pins and a box to mix them. |
| <img src="docs/images/cta.webp" width="100%" alt="Small-part mode: a button at rest, hover and pressed"> | **Small parts.** Every state (rest, hover, pressed) instead of one still. |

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

## Skills

Every skill also works on its own. Start with these:

| Command | Use it when |
|---|---|
| `/design-mode` | You are starting or resuming a whole design project. |
| `/detail-pass` | One spot on a page looks or feels wrong: send a screenshot or a word. |
| `/part-variations` | One part is in the right place but not the right form: see 6 to 8 versions side by side. |
| `/moodboard` | You have sites you like and want their pattern, and their motion, measured. |
| `/gallery` | You have several versions and want to flip through them and pin the good ones. |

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

## FAQ

<details>
<summary><b>Does it make the site for me?</b></summary>

It makes the drafts, the build and the checks. You make the six decisions: what is true about the project, what the site says, which references, which pins, which merged design, and how the details feel. Nothing moves past a gate without your yes.

</details>

<details>
<summary><b>Will it invent my logos, photos or numbers?</b></summary>

No. It uses only your real words, names and numbers. Where a logo, photo, quote or figure is missing, it leaves a marked slot and proposes options, then waits for you. If the project has no logo, the `logo` skill makes one together with you.

</details>

<details>
<summary><b>Which agents does it work with?</b></summary>

Claude Code and Cursor load the skills directly (`/design-mode`). Codex, ChatGPT and other agents follow [`AGENTS.md`](AGENTS.md). The check scripts need Node 20+ and Playwright on your machine.

</details>

<details>
<summary><b>How long does a run take?</b></summary>

It depends mostly on how fast you answer at the gates. Every stage saves its output under `.design/`, so a run can stop and continue in a new session days later.

</details>

<details>
<summary><b>Can I use only one skill?</b></summary>

Yes. Every skill works on its own: `/detail-pass` to fix one spot, `/part-variations` to see one part in several forms, `/moodboard` to measure references, `/gallery` to pin between versions.

</details>

## Repository layout

```
skills/
  design-mode/      the entry point: SKILL.md, stages/01-soul.md … 12-verify.md, worker.md, state template
  <skill>/          one folder per skill: SKILL.md, plus scripts/ and references/ where needed
owner/              the owner's taste across projects (read by every run, edited only with a yes)
library/            서로 UI: docs pages for the standard parts (Scroll, Section Pager, Reveal)
maintainers/replay/ how the skills are tested: rebuild a finished run from its records
docs/               README images and the Before page
pipeline.json       the stage list everything is checked against
scripts/validate.mjs structural checks
AGENTS.md           start here if your agent does not read SKILL.md files
```

Stages 01 to 08 have been run on real projects, and each skill's `Best practices` comes only from those runs. Stages 09 to 12 have not yet been run end to end on a real project.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Before a pull request, run:

```sh
node scripts/validate.mjs
```

## License

[MIT](LICENSE).

## Credits

- The workflow: ["YC's Head of Design Shows You How To Design With AI"](https://youtu.be/VbqaL_eHhKY), Y Combinator ([also in the YC Library](https://www.ycombinator.com/library/So-yc-s-head-of-design-shows-you-how-to-design-with-ai)). Unofficial; not affiliated.
- Structure modelled on [pstack](https://github.com/cursor/plugins/tree/main/pstack). The interview in `grill` is adapted from `grilling` in [mattpocock/skills](https://github.com/mattpocock/skills). The make-it loop in `logo` follows [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill).
- Component sources are used under their own licences, each read and dated in [`skills/component-sources/references/sources.json`](skills/component-sources/references/sources.json). shadcn/ui, Astryx, Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata and Codrops demos are MIT (Codrops per repository, code only). React Bits and Animate UI are MIT + Commons Clause: use in a site or product is allowed, redistributing the parts on their own is not, so this repository holds none of their code: a run fetches them into your project at use. Paid tiers (Magic UI Pro, Motion+) and sources without a readable licence are not used.
