---
name: component-sources
description: "Connects licence-checked component libraries, builds a unified catalog, shortlists parts per role from owner requirements, and composes variations using the project kit. Use for /component-sources, during design-mode setup, in moodboard, or whenever a page needs ready UI or motion parts."
disable-model-invocation: true
---

# Component sources

Connects verified component libraries (React Bits, shadcn/ui, Astryx, Magic UI, Motion Primitives, Cult UI, Eldora UI, Animata, Animate UI, and Codrops demos), fetches parts into project snapshots, and bundles previews and multi-page sites without installing anything inside this skill pack.

For the full source table, licence notes, and CLI reference (`catalog.mjs`, `fetch.mjs`, `kit/build.mjs`, `environments.js`, `gallery.mjs`, `part-board.mjs`, `asset-board.mjs`), read `references/tools.md`. For battle-tested gotchas and per-part defaults to adjust before showing, read `references/run-notes.md`.

## Source selection guide

- **Headline & text motion:** React Bits (`BlurText`, `SplitText`), Motion Primitives (`TextEffect`), Magic UI, Eldora, Animata (`WaveReveal`); Codrops for signature scroll typography.
- **Scroll moments:** the **motion** skill's parts first; Animata (`StackedSections`, `ScrollReveal`); Codrops for signature scroll scenes.
- **Backgrounds (max one moving background per page):** React Bits (`Aurora`, `Particles`, `Antigravity`), Animate UI, Magic UI patterns for quieter grounds.
- **Cards & panels:** Magic UI (`MagicCard`, `BorderBeam`), Animata, Cult UI.
- **Buttons & controls:** Astryx or shadcn/ui for standard controls; Animate UI or Magic UI shimmer only for intentional emphasis.
- **Scrolling:** the **scrolling** skill's `Scroll` / `PageScroll` (required).
- **Never use:** paid tiers (React Bits Pro, Magic UI Pro, Motion+) or sources without a verified licence in `references/sources.json`.

Present parts to the owner by what visitors see or feel in the owner's language — never by library name.

## Steps

### 1. Setup (once per run, before stage 01)

1. Copy `references/mcp.json` into `.mcp.json` and merge `references/components.json`'s `registries` key into `components.json`. Commit only when commits are permitted (see `design-mode/references/gates-and-rules.md`).
2. Build the catalog: `node scripts/catalog.mjs .design/components`. Behind an HTTPS proxy, prefix `NODE_USE_ENV_PROXY=1` (and `NODE_EXTRA_CA_CERTS=<ca-bundle>` if re-signed). Report blocked hosts instead of guessing.
3. Verify Playwright availability (project `node_modules`, `.design/kit/`, or `NODE_PATH`). Install outside the pack if missing and record the command used.
4. Keep all packages inside `<project>/.design/kit/` (auto-initialized from `kit/project/` on first `fetch.mjs` or `kit/build.mjs` run). Create `<project>/.design/kit/config.json` (`lang`, `locale`, `accent`, `partNames`, `reducedMotion: "follow"`).

### 2. Shortlist (in stage 03 moodboard)

1. Read `owner/taste.md`, `owner/projects/<project>.md` (if present), `.design/soul.md`, `.design/content-map.md`, and `.design/moodboard/analysis.md`.
2. List only the roles the content map requires. Pick 2–4 candidates per role from `.design/components/catalog.md` (up to 8 for nav and first screen so stage 04 can vary them). Drop anything previously rejected; cite the owner's words, soul, or reference for every pick.
3. Write `.design/components/picks.md` (role, candidate, exact id, rationale, licence, and tuned props once set).
4. Fetch candidates with `node scripts/fetch.mjs <dir> <id...>` and build a live comparison board (`node kit/build.mjs <dir> --board`) with light and dark modes, labelled in plain owner language. Show the board alongside the moodboard analysis.

### 3. Compose (in stage 04 diverge)

1. Compose each variation from a distinct combination of shortlisted parts, adapted to the owner's spec (props first, then wrapper, then variation-local copy via `fetch.mjs <variation> <Name> --edit` — never mutate the shared snapshot). Record parts in a `| Role | Part |` table in `rationale.md`.
2. Wrap the page in `PageScroll` and every inner scroll region in `Scroll` (`@design-mode/scroll`).
3. Wire live tuning knobs via `@design-mode/tune` (`useTune` + `<TunePanel />`), reading options from the part itself with `tuning-panel/scripts/part-knobs.mjs`. Pass `key={JSON.stringify(t)}` and `intro={false}` where needed, label pointer-only knobs clearly, and test every knob at both extremes before showing.
4. Verify cross-environment parity with `scripts/environments.js` (must print `SAME`).

### 4. Carry into build (stage 08)

1. Copy chosen parts from `.design/components/vendor/<Name>/` (with `SOURCE.md`) into the project and install exact versions from `.design/kit/package.json`.
2. Keep required licence notices beside vendored parts (MIT + Commons Clause for React Bits / Animate UI; MIT for Codrops ports) and list every part and licence in `.design/build.md`.

## Outputs

- `.mcp.json`, `components.json`, `.design/kit/package.json` + `package-lock.json`
- `.design/components/catalog.json`, `catalog.md`, `picks.md`, `vendor/<Name>/SOURCE.md`
- Component comparison board (stage 03) and per-variation part tables (stage 04)

## Done when

- All chosen parts have verified licences in `SOURCE.md`, zero packages are installed inside the skill pack, and previews pass `scripts/environments.js` (`SAME`).
