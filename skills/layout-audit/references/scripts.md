# Layout audit: Script options and edge-case rules

Detailed CLI behaviour for `../SKILL.md`.

## `check-all.js` flags & behaviour

```sh
node scripts/check-all.js [--quick [--motion]] [--production] [--out DIR] [--map content-map.md] \
  [--homes a.html,b.html] [--not-site a.html,b.html] [--no-rerun] [--allow-unbuilt] [--jobs N] [--quiet] <pages…>
```

- **Incremental flushing & progress:** streams `[done/total] <script> @<width> <page> (<sec>s) <status>` to `stderr` (`--quiet` disables) and appends each finished run immediately to `DIR/<script>.txt` so a timeout or signal never discards completed results. On clean finish, rewrites each `DIR/<script>.txt` in deterministic page/width order.
- **Stage output folders:** use distinct `--out` directories per stage (`.design/moodboard/board-checks`, `.design/variations/_checks`, `.design/converged/checks`, `.design/build-checks`, `.design/verify`).
- **Homes:** `--homes` names landing pages for `sections.js` and `flick.js` (defaults to `index.html` in the shallowest folder). Always pass `--homes` when auditing only a subset of inner pages.
- **Non-site pages:** mark component boards, galleries, and moodboards with `--not-site` or `<meta name="dm-page" content="board">` (any value except `site`). `check-all.js` skips `sections`, `flick`, `content`, and pager expectations for them.
- **Section pager detection:** `environments.js` detects `<html data-section-pager="on">` (falling back to wheel cancellation). When the content map's Presets table sets `SectionPager` to `on`, `check-all.js` passes `--pager` for site pages, failing (`NO SECTION PAGER`) if a multi-section site page lacks one.
- **Flaky reruns:** timing-sensitive failures (`environments`, `interactions`, `scrollers`, `flick`, `COVERED`) or crashes are queued once more at the end of the run (`--no-rerun` disables). Only if the rerun exits `0` with zero findings do the first run's lines downgrade to `FLAKY` (non-failing).
- **`--allow-unbuilt`:** diverge-only flag so links with `data-unbuilt` print `UNBUILT` instead of `BROKEN` (rejected with `--production`).
- **Exit status:** any non-zero exit, crash, or signal in a child script is recorded as `ERROR` and fails the run.

## Navigation & leaving-the-page handling

- If a hover or click navigates to another valid page, `interactions.js` prints `LEFT "…"` and `content.js` prints `NOTE LEFT`, then reloads the original page to continue. Navigating to a missing file, HTTP `400+`, or browser error page fails as `BROKEN`.
- `interactions.js` treats theme/mode toggles (attribute/class change on `html`, `body`, wrapper, or `aria-pressed`/`aria-checked`/label change) as working interactions, skips self-anchors when already at target, and waits for scroll settlement between clicks.

## `content.js` index rules

- Requires the three fixed sections from `content-map/references/content-map-template.md` (page list, strings index, never list; localized equivalents supported). Exits `2` if missing.
- **Exclusions:** a string followed by `[not on page]` (preferred), or inside an exclusion clause (`not on the page`, `exclude`, `omit`, `removed`, `제외`, `빼고`, `노출하지`, `없음`, etc.), is excluded for that page without dropping other strings on the same line.
- **Per-page subheadings:** lines under `### <page>` apply only to that page (`### 공통` / `### Common` applies to all pages). Nav and Footer lines apply to all pages (skipped under `--markdown`).
- **Cross-references:** a labelled line with no quoted strings must reference a heading (`section 7`, `§7`, `see FAQ`, `→ FAQ`, `FAQ 참고`); unresolvable lines fail as `UNINDEXED`. Single Hangul/CJK characters count as strings; single Latin letters do not.
- **`--markdown` mode:** reads markdown documents directly without a browser (strips formatting to verify rendered text and searches raw markdown for `NEVER` terms).

## `assets.js` & `params-literals.js`

- `assets.js`: without `--production`, missing assets print `NOTE` and exit `0`; with `--production`, any missing `required` launch asset, `UNMAPPED` slot, or visible `LABEL` exits `1`.
- `params-literals.js`: detects hex colours, `rgb()`/`rgba()` tints, `clamp()` size triplets, curves, and key-adjacent numbers hardcoded outside `.design/params.json`. Mark intentional exceptions with `params-ok` inline or exclude generated token files and vendor component defaults via `--ignore`.
