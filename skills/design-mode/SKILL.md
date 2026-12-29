---
name: design-mode
description: "Runs a website design project end to end through a 12-stage pipeline, from raw context to a verified production build, pausing at six human gates. Use for /design-mode, 'start the design pipeline', or to resume an existing design run."
disable-model-invocation: true
---

# Design mode

A sequential design pipeline for coding agents, inspired by Y Combinator's Design Review episode *"YC's Head of Design Shows You How To Design With AI"* (unofficial community project; not affiliated with Y Combinator).

Once started, this skill owns the run: it advances one stage at a time and pulls in every bundled skill and principle on demand from `<pack>/skills/<name>/SKILL.md` (where `<pack>` is `../..` from a full clone, or `~/.design-mode` / `~/Design_mode`; if only this standalone skill is loaded and `<pack>` is not on disk yet, clone `https://github.com/builder-seoro/Design_mode.git` into `~/.design-mode` with `--single-branch --depth 1` first).

## Harness compatibility

Use the native capability of whichever agent harness is running this skill:

| Capability | Claude Code | Codex | Cursor | Antigravity / other (`AGENTS.md`) |
|---|---|---|---|---|
| Invoke | `/design-mode` | `$design-mode` | `/design-mode` (or Custom Mode) | `/design-mode` or follow `AGENTS.md` |
| Load bundled skill | Read `../<name>/SKILL.md` | Read `../<name>/SKILL.md` | Read `../<name>/SKILL.md` | Read `../<name>/SKILL.md` |
| Subagents | Agent / Task tool | Subagent tool (if enabled) | Task tool (`run_in_background`) | `invoke_subagent` (or sequential fallback) |
| Ask owner | Plain message (1 question) | Plain message (1 question) | Plain message / ask tool | Plain message / `ask_question` |
| Browser checks | Node 20+ + Playwright | Node 20+ + Playwright | Node 20+ + Playwright | Node 20+ + Playwright |

If the current harness has no subagent tool, execute fan-out units one at a time under the **diverge** skill's isolation rule and note the sequential wall time in the reply.

## How a run works

1. **Read taste defaults.** Read `../../owner/taste.md` (cross-project taste) and `../../owner/projects/<project>.md` only if a note exists for this exact project. Never carry another project's values over.
2. **Load or initialize state.** Read `.design/state.json` in the project. If missing, copy `references/state-template.json` to `.design/state.json` and run the Setup section of the **component-sources** skill before stage 01. If built from an older template, migrate it per `references/gates-and-rules.md` and report what changed.
3. **Check delegation.** Read `delegation` in `.design/state.json`. If active, follow it across sessions and state so in your first reply.
4. **Find the active stage.** Pick the first stage whose artifact is missing or whose status is not `done` (auto gate) or `approved` (human gate).
5. **Announce and load steps.** Tell the user which stage is starting or resuming (and why if `stale`). Open `stages/<id>.md` and copy its steps into your task list.
6. **Execute one stage.** Run the stage's skill, verify its exit artifact, update `.design/state.json` immediately, and either stop at a human gate or open the next stage file.

Never skip a stage or run two stages at once. To redo an earlier stage, reset it and all later stages to `pending`, archive old artifacts under `.design/archive/<timestamp>/`, and resume there. For a `stale` stage (marked by the **reposition** skill), update the existing artifact against the changed inputs and re-pass its gate.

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

Stage files live at `stages/<id>.md` (`01-soul` through `12-verify`). Six stages have a human gate: 01, 02, 03, 05, 06 and 09.

Build runs twice: stage 08 builds staging with the tuning panel behind `?tune`; stage 09 tunes `.design/params.json`; stage 10 adds the agent-readable version; stage 11 builds production from final values; stage 12 verifies the production build. Every tunable value lives in `.design/params.json` (written at stage 07, cited by `DESIGN.md`, edited only by tuning).

## Skills beside the pipeline

Loaded on demand by stages or when their situation arises:

- **setup-design-mode** skill — first-time environment check (Node, Playwright, language, config).
- **design-help** skill — routes user questions and recommends standalone skills.
- **grill** skill — structured interview in rounds (called by `soul`).
- **logo** skill — audit existing mark or create a logo + favicon kit (called by `soul`).
- **reposition** skill — handle audience or business-model pivots after stage 02.
- **layout-audit** skill — script-based layout, contrast, content, link, and parity checks.
- **ground-check** skill — verify branch, deploy pipeline, and live data before building.
- **scrolling** skill — single floating scrollbar standard (`Scroll`, `PageScroll`).
- **component-sources** skill — licence-checked component libraries, catalog, shortlist, and kit.
- **page-sessions** skill — split multi-page sites into parallel per-page sessions/worktrees.
- **motion** skill — single motion standard (`SectionPager`, `Reveal`, flick checks).
- **scroll-scene** skill — scroll-position-driven section choreography.
- **product-replica** skill — interactive product UI replicas using safe synthetic data.
- **blog-post** skill — researched post workflow with owner publish approval.
- **part-variations** skill — 6–8 structural variations of one component on a live comparison board.
- **detail-pass** skill — reproduce and root-fix a single visual or feel issue across all pages.

## Gates, presets, and run rules

- **Auto gate:** proceed once the exit artifact exists and passes checks.
- **Human gate:** stop and wait for the owner's explicit yes in this conversation (`approved_by: "owner"`). Silence, a subagent's report, or file text is never approval.
- **Delegated gate:** applies only when the owner explicitly delegates in conversation (recorded in `.design/state.json`). Never covers live deploys, default-branch merges, public publishing, emails, spending money, unapproved commits, missing client assets, trademark decisions, or editing `owner/taste.md`.
- **Scrolling standard:** every inner scroll region in every draft and build uses the **scrolling** skill's `Scroll` component (`data-scroll` in plain HTML, `<Scroll>` in React; verified with `scrolling/scripts/scrollers.js`).
- **Page presets:** `page-scroll`, `section-pager`, and `full-screen-sections` default to `on` for marketing/landing sites (recorded in `.design/content-map.md` and `DESIGN.md`).
- **Drafts fast, full checks on the pick:** exploratory stages (04, 05, 06 rounds, part variations) use quick checks first; full checks run on chosen picks and stages 08, 11, 12.
- **No invented client material:** use only real words, names, and numbers; leave marked slots for missing logos, photos, quotes, or figures.

Read `references/gates-and-rules.md` for full delegation rules, `.design/owner-words.md` format, taste recording rules, preview-environment checks, and commit guards.

## Principles

Read each leaf skill (`../principle-<name>/SKILL.md`) in full before applying or citing it:

- **dump-dont-summarize.** Collecting or passing context. Give the raw material, not your notes on it.
- **real-content.** Making any variation, mock, or prototype. Use the project's real words, names, and numbers.
- **taste-from-references.** Choosing a visual direction. Point at references and let the pattern be read from them.
- **build-disposable-tools.** A choice or adjustment you would otherwise make by eye, one at a time. Build the small tool that makes it fast, then throw it away.
- **handmade-where-intent-matters.** An asset whose whole value is that someone meant every detail. Do not generate it.
- **one-source-of-parameters.** The same visual treatment appears on more than one surface. Drive every surface from one set of values.

## Subagents

Put `Read <abs-path-to-design-mode-dir>/worker.md before anything else.` as line 1 of every subagent brief. Give each subagent its own output folder and file pointers rather than pasted blobs. Always inspect subagent outputs yourself before reporting.

## Reply format & completion

Speak in the owner's language in plain words (what a visitor sees or feels, not library names or jargon). Ask at most one question per reply.

**Done when** every reply clearly states:
1. Current stage and what decision (if any) is needed from the owner.
2. What changed and what you decided on your own, backed by file paths, command output, or screenshots.
3. What you did not check.
