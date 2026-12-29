---
name: content-map
description: "Defines what a site says, its page shape (one-page vs multi-page), section order, required strings, forbidden claims, client asset slots, and empty-slot proposals from the soul file. Use for /content-map, stage 02 of design-mode, or when proposing options for empty asset slots."
disable-model-invocation: true
---

# Content map

Decides what the site says, in what order, and what it must never say before any visual exploration begins.

## Inputs

- `.design/soul.md` (including its **Supplied files** list)

## Steps (stage 02)

1. **Inventory every fact, claim, name, number, and story** from `.design/soul.md` and classify each as `shown`, `shown in altered form`, or `not public` (with reason). Drop any number that lacks a verifiable source.
2. **Decide site shape with the owner first (one question, lead with your recommendation):**
   - **One-page:** few sections, one audience, one primary action, minimal ongoing additions.
   - **Multi-page:** growing collections (cases, blog, docs), distinct shareable/SEO URLs, or distinct audiences.
   - Record `"shape": "one-page" | "multi-page"` in `.design/state.json` and the page list in `.design/content-map.md`.
3. **Order sections and state motive near the top.** Assign items to pages, order sections with one visitor takeaway per section, and confirm landing-page **Presets** (`page-scroll`, `section-pager`, `full-screen-sections` — default `on` for marketing/landing sites; ask once for non-marketing sites).
4. **Write `.design/content-map.md`** from `references/content-map-template.md`, keeping its three required headings intact (or the localized equivalents listed in the template) so `layout-audit/scripts/content.js` can parse them:
   - `## Pages` (`| Page | Path |` table)
   - `## Strings later stages must use (index)`
   - `## Must never appear` (with reason for every exclusion)
5. **Populate the strings index completely** (headlines, section titles, step labels, FAQ questions & answers, button text — anything omitted gets invented in diverge). Tag provenance clearly:
   - Owner's exact quoted words (correct clear spelling typos on rendered pages only, logging both forms in the open list).
   - `[composed]`: written from owner's points when delegated — list all `[composed]` strings at the end for pre-build review.
   - `[superseded]`: changed later without recorded replacement — keep latest active text and mark open; check chronological order in `.design/owner-words.md`.
   - `records silent`: omit rather than insert placeholder copy (required form/button labels use plainest wording and are marked open).
   - Put quoted strings directly on every index line (prevents `UNINDEXED` errors in `content.js`); mark excluded examples with `[not on page]`.
   - When rewriting a map after positioning changes (via **reposition**), preserve settled structural/navigation decisions alongside copy.
6. **Inventory client media in `.design/assets.md`** from `references/assets-template.md` (kind, ratio, size, status `have: <path>` | `missing` | `derived allowed`, launch requirement, destination). Ask the owner for all `missing` assets in one message at the stage 02 gate and log their reply under **Asked for**.

## Proposals for empty slots (after converge / from detail-pass)

Never fabricate missing client media; instead propose concrete options so the owner can choose quickly:

1. Find every empty/unclear slot (`.design/assets.md` `missing` rows + `layout-audit/scripts/assets.js` output + any unmapped blank frame). Group visually unified elements into one slot.
2. Write 2–3 genuinely distinct options per slot in `.design/asset-proposals.md` (from `references/asset-proposals-template.md`): subject/mood, why it fits (citing records & `owner/taste.md`), acquisition method (`owner-files`, `owner-shoots`, `product-export`, `commission`, `handmade`, `derived`, or licensed `stock`), target dimensions, a plain SVG wireframe sketch, and your recommendation. Never generate finished fake photos or product screens to propose an option.
3. Update `.design/assets.md` Proposal cells and build the decision board: `node skills/component-sources/kit/asset-board.mjs <project>/.design --shots` (and optionally `kit/part-assets.mjs <project>`). Verify in `environments.js` (`claude-app` + `390`) before sharing.
4. Present the board with one short line + pick per slot. Record the owner's returned JSON in `.design/asset-decisions.json` and update `.design/assets.md` (`derived` picks may be created now; all other picks feed the stage 11 swap list).

**If delegated:** build proposals and the board marking every slot awaiting owner decision; never write `asset-decisions.json` or generate `derived` options on your own pick.

## Outputs

- `.design/content-map.md`, `.design/assets.md`, and `"shape"` in `.design/state.json`
- Later (after stage 06): `.design/asset-proposals.md`, `.design/asset-board/index.html`, `.design/asset-decisions.json`

## Done when

- `.design/content-map.md` parses cleanly with `layout-audit/scripts/content.js`, `.design/assets.md` lists every media slot, `"shape"` is saved in `.design/state.json`, and the owner approves at the stage 02 gate.
