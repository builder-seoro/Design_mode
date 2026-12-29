# Changelog

## 0.2.0 — 2026-12-29

First full end-to-end production release across all 12 stages (01–12), plus a harness and skill refactoring modeled on Anthropic Agent Skills best practices, OpenAI Codex skills spec, `pstack`, `gstack`, and `mattpocock/skills`.

**Onboarding & multi-harness polish**
- Added `/setup-design-mode` (first-time Node 20+, Playwright/Chromium, language, and project config check — the sole implicitly triggerable onboarding skill) and `/design-help` (standalone skill router and troubleshooting guide).
- Added Codex `agents/openai.yaml` (`policy.allow_implicit_invocation: false`) to all 33 explicit-only skills so Claude Code, Cursor, Antigravity, and Codex all keep unrelated sessions clean while `/design-mode` orchestrates the full pipeline once started.
- Added a **Harness compatibility** table to `skills/design-mode/SKILL.md` and updated `README.md`, `README.ko.md`, `AGENTS.md`, and `llms.txt` for Claude Code, Codex, Cursor, Antigravity, and `npx skills`.
- Cleaned `owner/taste.md` to universal cross-project defaults (replacing project-specific `owner/projects/seoro.md` with `owner/projects/README.md`) and changed owner-facing language defaults to match the user's conversation language.

**Skill refactoring (progressive disclosure & validator guardrails)**
- Refactored all 32 existing skills (plus 2 new skills = 34 total): reduced total `SKILL.md` size by 57% (274 KB → 117 KB; `component-sources` 46.7 KB → 5.4 KB) by moving CLI references and detailed real-run histories into 1-level-deep `references/` files while preserving every battle-tested rule and adding explicit `Done when` criteria.
- Upgraded `scripts/validate.mjs` to enforce `SKILL.md` line/byte budgets (<= 500 lines, <= 12 KB), description length (<= 1,024 chars), `agents/openai.yaml` parity, local `references/` link existence, and `marketplace.json` version parity.

**Checks & real-run fixes (stages 09–12)**
- `check-all.js` now streams live progress to `stderr` (`--quiet` to suppress), appends raw per-script logs incrementally to `--out` as each job finishes, and cleanly closes the browser on `SIGINT`/`SIGTERM` so timeouts never discard completed check output.
- Stage 11 checks tightened from a full 12-stage run on `seoro-company-site`: `params-literals.js` skips universal `opacity` 0/1 states and stops matching parenthesized expressions (`opacity=(1-t)`); `flick.js` scales wheel steps and flick count to tall plain-scrolling pages and caps internal concurrency under `check-all.js` (avoiding 10-minute SwiftShader timeouts on WebGL hero pages); `content.js --markdown` resolves file-style `.md` routes (`/crm.md` → `/crm`).
- `machine-page` best practices from a Next.js production run: generate markdown from shared content modules, test route-to-doc parity, copy inside the click gesture, handle older content maps, and document AI-submitted inquiries with human confirmation/consent rules and flagged (not silently dropped) honeypot hits.
- `tuning-panel/scripts/part-knobs.mjs` extracts all component options (including motion kinds) into `.design/knobs/<Part>.json`; `kit/tune-standalone.mjs` bundles the pack's tuning panel for non-kit sites; `check-panel.mjs --knobs` and `--production` verify panel completeness and production stripping.
- Page checks run several times faster (parallel widths, frame-settled waits, targeted reruns for timing-sensitive checks).
- The entry skill is `design-mode` (`skills/design-mode/`, command `/design-mode`).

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
