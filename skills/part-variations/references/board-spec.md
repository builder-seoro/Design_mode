# Part variations: Board modes and CLI reference

Board command options and real-run details for `../SKILL.md`.

## Building the part board

Draft board (fast — no staging rebuild needed):

```sh
node <pack>/skills/component-sources/kit/part-board.mjs <project> \
  --part <part> --anchor <section-id> --no-home --title "<plain owner-language title>" [--out <dir>]
```

After owner picks (links each card to live staging `?part=<part>:<n>`):

```sh
node <pack>/skills/component-sources/kit/part-board.mjs <project> \
  --part <part> --anchor <section-id> --home <staging-url-or-local-copy> --title "<plain title>" [--out <dir>]
```

Per-part asset audit gallery:

```sh
node <pack>/skills/component-sources/kit/part-assets.mjs <project> --title "<plain title>" [--out <dir>]
```

## Choosing the board mode

- **Default (no flag):** frames grow to content height. Best for diagrams, card rows, feature grids, and step flows.
- **`--mode small`:** compact frames (`520×320` desktop, `390×280` phone) rendering each version in three simultaneous states (`rest`, `hover`, `press`). Frame passes `state` to the version and `frame.tsx`; put `data-state={state}` on root and style `[data-state=hover]` / `[data-state=press]` alongside `:hover` / `:active` with selectors specific enough to beat global `a` rules (e.g., `a.cta`, not `.cta`). Best for buttons, chips, toggles.
- **`--scroll`:** fixed viewport-height frames (`900` / `844`) with wheel scrolling and an automated 4-second scroll preview button (`스크롤해 보기`). Best for scroll-driven sections or pinned hero scenes.
- **`--mode page`:** loads the full staging page (`?part=<part>:<n>`) at `1440×900` and `390×844`. Copy `site/staging` into `<board-dir>/site/` and pass `--home site/index.html` so the published folder is self-contained. Best for page-wide parts (navigation bar, section pager, loader).

## Card metadata & lessons from real runs

- **Header annotations per version file:**
  ```tsx
  // @name Ring loop
  // @say Each step highlights in turn as the loop rotates
  // @moving yes
  // @from Pinned sideways strip (trionn) + spring 0.45 / 0.25s (family)
  ```
- **Keep cards scannable:** show number, name, one short line, pin, replay, and a folded note drawer (hiding `@from` and verbose brief behind the fold).
- **Import full global CSS in `frame.tsx`:** missing design-system stylesheets make CTAs render as plain underlined links in frames.
- **Parallelize generation:** writing 6–8 versions sequentially takes ~10+ minutes; split across 2–3 subagents after writing `brief.md`, `sources.md`, `section.tsx`, and `frame.tsx`.
- **Measured sources first:** versions invented from a text brief alone look generic; grounding every timing and curve in `sources.md` + `motion.json` keeps quality consistent with the moodboard.
