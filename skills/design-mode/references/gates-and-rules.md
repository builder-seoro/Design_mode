# Design mode: Gates, presets, and run discipline

Detailed operational rules referenced by `../SKILL.md`. Read this file when handling delegation, recording taste, updating `.design/owner-words.md`, or resolving commit and preview-environment rules.

## State file schema (`.design/state.json`)

- `shape`: `"one-page"` or `"multi-page"`, set in stage 02 (`content-map`) and read before diverge, converge, build, and verify. If the owner changes it later, return to stage 02.
- `delegation`: `null`, or `{ "by": "<who>", "words": "<their exact words>", "date": "<YYYY-MM-DD>", "scope": "all" | ["05-gallery", ...] }`. Written only from the owner's own words in the conversation. Cleared (`null`, with date in `delegation_ended`) when the owner takes decisions back.
- `stages.<id>`: `status` (`pending`, `in_progress`, `done`, `approved`, `stale`), `gate`, `artifact`, plus optional `approved_by` (`"owner"` or `"delegated"`), `stale_reason`, `phase` (`"6a"` or `"6b"` in stage 06), and `note`.
- Migrating older templates: add `delegation: null` and any missing stage ids as `pending`; rename `11-verify` to `12-verify` and insert `11-release` as `pending` before it. Tell the user what changed.

## Delegation rules

Only activate delegation when the owner explicitly states in the conversation that the agent should decide for them (e.g., a test run or "decide everything yourself through the end"). Write `delegation` in `.design/state.json` immediately with their exact words, date, and scope.

While a human-gate stage is inside `delegation.scope`, follow its stage file's **If delegated** line:
- Decide strictly from the owner's records (`.design/soul.md`, `.design/content-map.md`, `.design/owner-words.md`, earlier artifacts) and `owner/taste.md` plus `owner/projects/<project>.md` if present.
- Quote the words each decision rests on in the stage artifact; write `"records silent; chose X"` where records are silent.
- Mark the stage `approved` with `approved_by: "delegated"` and list every delegated decision in `note` so the owner can overturn it later.
- Apply the same rule to **If delegated** lines inside skills (`grill`, `logo`, `gallery`, `tuning-panel`).

**Never delegated:**
- Missing client assets stay missing (never invented or substituted). Options may be proposed on the asset board marked as awaiting owner decision; the agent's pick is never recorded as the owner's decision. A release (stage 11) with a `required` asset still missing proceeds only as a delegated build with its swap list in `note`, while live merge/deploy still waits.
- Publishing outside the project's preview, merging to the default branch, deploying to production, sending email, spending money, making an unapproved git commit, and the trademark check in the **logo** skill always wait for the owner.
- Delegated choices are never written to `owner/taste.md` or `owner/projects/<project>.md`.

## Page presets

Three behaviours are presets recorded in a **Presets** table in `.design/content-map.md` (`on` or `off`, plus the owner's words for any `off`), copied to `DESIGN.md` at stage 07:

- **`page-scroll`**: the **scrolling** skill's `PageScroll` wraps every page on desktop so the page's own scrollbar is the floating one.
- **`section-pager`**: moving between sections is an eased one-gesture glide (the **motion** skill's `SectionPager` / `TunedSectionPager`). Tall sections read screen by screen; inner scroll regions scroll first; under reduced motion it softens rather than disappears unless configured otherwise; scroll-driven scenes (`scroll-scene`) own their own input.
- **`full-screen-sections`**: on home and landing pages, every section (except the footer) is at least `100svh` tall (with `100vh` fallback) with fixed-nav clearance inside top padding. Verified by `skills/layout-audit/scripts/sections.js`.

For marketing or landing sites, all three default to `on` without asking. For other site types (docs, apps, dashboards, shops, blogs), ask the owner once in stage 02 whether to keep the defaults and record their answer.

## Run discipline

- **State hygiene:** Update `.design/state.json` the moment any stage changes status, including when an approved artifact is revised or marked `stale`.
- **No late-stage drift:** Never absorb an early decision in a late stage. If the user changes something that belongs in `.design/soul.md` or `.design/content-map.md`, update that file first, then return.
- **Record values beside names:** Whenever the owner picks or tunes something, save exact values (props, colours, timings) in `.design/params.json` (stage 07+) or the stage artifact (stages 01–06). A component name alone drifts on rebuild.
- **Owner words log (`.design/owner-words.md`):** Created in stage 01; quotes the owner's own words verbatim by topic in chronological order with dates or sequence tags (`[YYYY-MM-DD #n]`). When a later decision reverses an earlier one, tag `[superseded by #n]` and `[supersedes #m]`.
- **Cross-environment parity:** Previews may be viewed in restricted embedded browser panes (reduced motion enabled, storage blocked, narrow side-by-side width). Run `component-sources/scripts/environments.js` (`--production` on built sites) before showing previews; it must print `SAME`.
- **Speed — drafts fast, full checks on the pick:** In exploratory stages (04 diverge, 05 gallery, 06 converge rounds, part variations), run a quick check first (1440px render, no page error, no horizontal overflow, inspect screenshot) and show work fast; state plainly that only a quick check ran. Run the full suite on the owner's pick before settling 6a, before a chosen part enters the page, and in full at stages 08, 11, and 12.
- **Recording taste:** When the owner states a general preference (not project-specific content), propose a one-line entry at stage end (section `Turned down` or `Chosen defaults`, concrete values, date, and their words) and edit `owner/taste.md` only after their explicit yes. Project-only values go to `owner/projects/<project>.md` under the same rule. Never edit or remove existing entries unasked.
- **Commit guard:** `.design/soul.md` and `.design/raw/` may hold private material. Ask before the first commit whether `.design/` belongs in version control. When a step calls for a commit before first-commit approval (or in a test/delegated run without explicit commit permission), commit nothing and list the pending files in the stage's `note`.
- **Long-session handoff:** If a session runs long enough that tools degrade, write a concise handoff note in `.design/` and resume cleanly in a new session.
