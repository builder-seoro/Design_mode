# Component sources: Libraries and CLI reference

Complete source table, licence details, and kit CLI reference for `../SKILL.md`.

## Sources

| Source | What it has | Licence | Reached by |
|---|---|---|---|
| React Bits (`reactbits.dev`) | ~420 parts: backgrounds, text motion, nav bars, cards, cursors, galleries | MIT + Commons Clause (use in sites/products allowed; redistributing standalone parts forbidden) | `@react-bits` shadcn registry / `fetch.mjs <Name>` |
| shadcn/ui (`ui.shadcn.com`) | ~65 interface parts: button, dialog, tabs, form fields | MIT | `fetch.mjs shadcn:<name>` (needs Tailwind; kit builds it) |
| Astryx (Meta) | ~180 typed parts with themes/dark mode and templates | MIT (beta) | MCP server / `npx @astryxdesign/cli` / `fetch.mjs npm:@astryxdesign/core` |
| Scroll | Single floating scrollbar (`Scroll`, `PageScroll`) | Apache-2.0 (`@ui-sdk`) | the **scrolling** skill (required) |
| Magic UI (`magicui.design`) | ~80 parts: marquees, number tickers, dot/grid patterns, border beams, text reveals | MIT (free parts only; Magic UI Pro is paid) | `fetch.mjs magicui:<id>` |
| Motion Primitives (`motion-primitives.com`) | ~33 parts: text effects, morphing dialog, slider, magnetic, tilt, spotlight | MIT | `fetch.mjs motion-primitives:<id>` |
| Cult UI (`cult-ui.com`) | ~150 parts: animated text, textured buttons/cards, dynamic island, 3D carousel | MIT | `fetch.mjs cult:<id>` |
| Eldora UI (`eldoraui.site`) | ~40 parts: text motion, device frames, beams, badges | MIT | `fetch.mjs eldora:<id>` |
| Animata (`animata.design`) | 18 curated parts (`references/curated-parts.json`) | MIT | `fetch.mjs animata:<Name>` (copies keyframes + `tw-animate-css` into `theme.css`) |
| Animate UI (`animate-ui.com`) | 12 curated backgrounds and buttons | MIT + Commons Clause (fetch into project at use; never copy into this pack) | `fetch.mjs animate-ui:<Name>` |
| Codrops demos (`github.com/codrops`) | 5 curated scroll and typography demos | MIT per repo (`fetch.mjs` checks `LICENSE`; code only, no images/fonts) | `fetch.mjs codrops:<Name>` |

Paid tiers (React Bits Pro, Magic UI Pro, Motion+) and sources without a readable licence (`references/sources.json`) are never used.

## CLI & kit tools

- **`scripts/catalog.mjs <out-dir>`** — builds `catalog.json` and `catalog.md` from all reachable sources, grouped by guessed role. Reads pinned Astryx CLI version from `references/mcp.json`.
- **`scripts/fetch.mjs <dir> <id...> [--edit] [--kit <dir>]`** — fetches parts into `.design/components/vendor/<Name>/` with `SOURCE.md` (source, date, hashes, exact package versions, licence), pins packages into `.design/kit/package.json` (`--save-exact`), and prints import paths.
  - IDs: `<Name>` (React Bits), `shadcn:<name>`, `npm:<package>`, `magicui:<id>`, `motion-primitives:<id>`, `cult:<id>`, `eldora:<id>`, `animata:<Name>`, `animate-ui:<Name>`, `codrops:<Name>`.
  - `--edit`: copies an existing snapshot into `<dir>/src/components/` without re-fetching or altering the shared snapshot.
  - Tailwind parts: import `"@vendor/shadcn/theme.css"` once on the page; `fetch.mjs` writes it if missing, wires `@source`, and appends part keyframes between `/* part: <Name> */` markers. Current shadcn parts import `cn` from the `cn` npm package.
- **`kit/deps.mjs`** — manages packages in `<project>/.design/kit/` (or `--kit <dir>` / `DM_KIT`). Refuses to install inside the skill pack.
- **`kit/build.mjs <dir> [--title ...] [--production] [--tune] [--lang ...] [--kit <dir>] [--board]`** — bundles `<dir>/src/main.tsx` and CSS into a standalone `index.html` (inlines images/fonts; writes `.mp4/.webm/.pdf` to `media/`). Supports `@vendor/…`, `@assets/…`, `@/…`, Tailwind, and `?back=<url>` preview bar. `--board` adds `<meta name="dm-page" content="board">`.
- **`kit/build.mjs --site <dir> [--production] [--tune] [--out <dir>] [--logo <dir>] [--url https://…/] [--machine <dir>]`** — builds multi-page sites from `site.json` or `pages/**/main.tsx` with shared `vendor-*.js`/`.css`, explicit cascade-layer declaration (`@layer ui-sdk, reset, theme, base, astryx-base, astryx-theme, components, utilities;`), hashed `assets/`, `file://`-compatible classic scripts, and optional stage-10 machine pages (`index.md`, `llms.txt`, `<link rel="alternate" type="text/markdown">`, embedded JSON `<script id="machine-page">`).
  - `--production` strips the tuning panel and storage reads; `--production --tune` builds staging whose panel activates only with `?tune`.
  - Respects `.design/kit/config.json` › `reducedMotion` (`"follow"` default, or `"show"` when recorded in `DESIGN.md`), marking `<html data-dm-motion="follow|show">`.
- **`kit/tune.tsx` (`@design-mode/tune`)** — `useTune(part, knobs, plainNames)` and `<TunePanel />` with tabs, sliders (`[val, min, max, step]`), colour swatches (`"#rrggbb"`), switches (`boolean`), choices (`[val, options]`), pointer-only hints, reset, and JSON copy.
- **`kit/motion.tsx` (`@design-mode/motion`)** — exports `SectionPager`, `Reveal`, and `<TunedSectionPager />` (feel presets from `skills/motion/src/defaults.ts`, time slider, live replay).
- **`kit/assets.tsx` (`@design-mode/assets`)** — `<AssetSlot id ratio kind src? whenMissing? priority? />` placeholder/media container backed by `.design/assets.md`.
- **`kit/site.ts` (`@design-mode/site`)** — `pageHref(route, hash)`, `currentRoute()`, `activeHrefFor(items)`, `machineMarkdown()`, `machineHref`.
- **`kit/gallery.mjs [<project>/.design] [--shots] [--dpr <n>]`** — builds the variation comparison gallery (desktop + phone covers, URL-hash pins/notes, JSON export).
- **`kit/asset-board.mjs [<project>/.design] [--shots] [--out <dir>]`** — builds the empty-slot proposal decision board.
- **`kit/part-board.mjs <project> --part <name> [--anchor <id>] [--home <url>] [--out <dir>]`** — builds the 6–8 variation comparison board for a single part.
- **`kit/part-assets.mjs <project> [--out <dir>] [--title "…"]`** — builds the per-part asset audit gallery.
- **`scripts/environments.js [--production] <page.html…>`** — tests each page across desktop web, restricted embedded browser (reduced motion on, storage blocked), 720px side pane, and phone; prints `SAME` or `DIFFERS` (exit 1). Requires Playwright and Python 3 + Pillow.
