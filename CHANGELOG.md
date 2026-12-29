# Changelog

## Unreleased

- Stage 11 checks tightened from a real run on `seoro-company-site`: `params-literals.js` skips universal `opacity` 0/1 states and stops matching parenthesized expressions (`opacity=(1-t)`); `flick.js` scales wheel steps and flick count to tall plain-scrolling pages and caps internal concurrency under `check-all.js` (avoiding 10-minute SwiftShader timeouts on WebGL hero pages); `content.js --markdown` resolves file-style `.md` routes (`/crm.md` → `/crm`).
- `machine-page` best practices from a run on a Next.js site: build the documents from the pages' own words, test documents against pages, copy inside the click, what to do with an older content map, and documenting AI-submitted inquiries with human confirmation/consent rules and flagged (not dropped) honeypot hits.
- The tuning panel no longer misses what a part can do. `tuning-panel/scripts/part-knobs.mjs` reads a part's source and lists every option as a slider, switch, colour or choice (kinds of motion included) in `.design/knobs/<Part>.json`; the panel is built from that file, and the stage is refused while an option is neither on the panel nor left out for a written reason. `check-panel.mjs --knobs` confirms they are all on the running panel.
- The tuning panel works on sites not built with the kit: `kit/tune-standalone.mjs` builds the same panel as one script, and the tuning-panel skill now requires it instead of a redrawn one. `tuning-panel/scripts/check-panel.mjs` enforces it: it refuses a tuning copy with any other panel or a broken one, and a production build that still carries the panel.
- The page checks run several times faster (one page: more than 3 min 50 s to about 50 seconds) with the same findings: widths side by side, waits that end when the page stands still, re-runs only where timing matters. `--quick` leaves out the scroll check; add `--motion` to include it. Scroll faults other than a wrong landing (stuck, slow, miscounted) are now listed instead of showing as a script error.
- The entry skill is `design-mode` (`skills/design-mode/`, command `/design-mode`). The pack keeps one name, Design mode.

## 0.1.0 — 2026-12-16

First public release as **Design mode** (after the 0.0.1 skeleton). Packaging: README with install for the `skills` CLI, Claude Code plugin, Cursor and manual clone; `AGENTS.md` and `llms.txt` for agents that do not load skills; contributing guide, issue and pull request templates, and a CI check.

What the pack holds now, from the history since the skeleton:

**Pipeline**
- `design-mode` runs twelve stages in order from `pipeline.json`, with six human gates, a run-level delegation that survives a new session, `stale` stages after a late change, and state kept in the project's `.design/state.json`.
- Stage 01 interviews the owner one question at a time (`grill`) and settles the logo (`logo`), leaving a kit for the build.
- The content map decides one page or several first and records page presets (page scroll, section paging, full-screen sections).
- Stages 07 to 12 were reviewed after a third test run: staging build, tuning, agent version, one production build, verification.

**References and motion**
- The owner brings the references; every site reference is recorded and read.
- `moodboard` records references with real wheel input and measures springs, curves, pinned and sideways sections into `.design/moodboard/motion.json`; part versions are built from those numbers.
- `motion`: one motion standard, the Section Pager (one move per gesture, never traps the visitor) and Reveal, and a flick test.

**Variations and choosing**
- `diverge` makes eight variations by default; drafts are shown fast and full checks run on what the owner picks.
- `gallery`: covers that open each variation's real page, pins and notes in the link.
- `part-variations`: one part in 6 to 8 versions inside the real section, with replay, slow motion, pins and a mix box; modes for small parts (button states), scroll-driven parts and whole pages; a per-part asset gallery.
- Empty asset slots get two or three proposals on an asset board; client assets are asked for early and never invented.
- `detail-pass`: the owner's loop for fixing one reported spot at the root and on every page.

**Parts and building**
- `component-sources`: React Bits, shadcn/ui and Astryx plus licence-checked motion sources (Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata, Animate UI, Codrops demos) in one catalog; parts are adapted to the spec, not swapped; the project kit installs pinned packages in `.design/kit/`, never in the pack.
- `scrolling`: one Scroll component and a script that flags any other scroller.
- `tuning-panel`: a tab per part, only knobs that can be felt, chosen values saved to `.design/params.json`.
- `scroll-scene`, `product-replica`, `blog-post`, `ground-check`, `page-sessions`, `reposition`.

**Checks**
- `layout-audit` scripts (broken lines, off-screen boxes, overlaps, mock parity) on real phone contexts with failing exit codes; previews checked in Claude's built-in browser as well as a web browser.
- `scripts/validate.mjs` checks the skills, the pipeline, the stage files, the state template, both stage tables and the manifests.

**Also in the repository**
- `library/`: 서로 UI docs pages for the standard parts.
- `owner/taste.md`: the owner's choices across projects, read by every run.
- `maintainers/replay/`: how the skills are tested by rebuilding a finished run from its records.
