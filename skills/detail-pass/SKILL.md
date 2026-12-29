---
name: detail-pass
description: "Reproduces a single visual, layout, or motion spot reported by the owner at their exact viewport and environment, fixes the root cause across every affected page, republishes to the same link, and reports concisely in the owner's language. Use for /detail-pass or whenever the owner reviews a preview or live page and points out a spot."
disable-model-invocation: true
---

# Detail pass

Executes one fast, root-cause fix cycle when the owner spots an issue during review (stages 05, 06, 09, 12, or post-release). One reported spot = one pass; multiple spots in one message run in order and report together. Supporting session evidence lives in `references/evidence.md`.

## Inputs

- Owner's message and screenshot exactly as sent (a cropped screenshot is cropped, not missing content)
- Preview/live link and its local source file
- `owner/taste.md`, `owner/projects/<project>.md` (if present), `.design/owner-words.md`, `.design/content-map.md`, `.design/params.json`

## Steps

1. **Pin the spot.** Identify page, variation, section, interaction state (scroll position/direction, hover, click), and surface (embedded preview pane ~720px, desktop, phone). Ask one short question only if the page cannot be identified by looking.
2. **Reproduce at the owner's window first.** Open the page at their width and environment (`component-sources/scripts/environments.js`, `layout-audit/scripts/shots.js` with `WIDTHS=`) in the same scroll direction and capture a screenshot showing the fault. If it does not reproduce, say so and add a small on-page diagnostic probe rather than claiming "works on my side" or guessing a different spot.
3. **Name the cause in one plain sentence** in the owner's language (no code identifiers or library names).
4. **Route to the right home:**
   - **Empty/unclear client asset slot:** never invent the file; run **Proposals for empty slots** in the **content-map** skill and rebuild the asset board.
   - **Request for alternative designs of one part:** run the **part-variations** skill and return the board.
   - **Pack bug (kit, template, check script):** fix it in the pack, strengthen the check that missed it, then rebuild the project.
   - **Unrecorded decision:** write it into `.design/content-map.md`, `.design/params.json`, or `owner/projects/<project>.md` before fixing.
   - **Page-local fault:** fix it in the project.
5. **Fix the smallest thing at the root.** Add nothing unasked (no extra subtext, badges, shapes, or grids). When the owner points to a reference, open the real reference side by side. Keep the prior state reversible.
6. **Convert feel into numbers.** Report before → after values (`0.85s → 1.3s`). If the owner adjusts the same feel value twice, expose it on the **tuning-panel** skill (`?tune`) and test both extremes in restricted/embedded browser profiles before sharing.
7. **Check every affected page and width** (`1440`, `1280`, `720`, `390`, `360`; both scroll directions). Run `layout-audit/scripts/check-all.js --quick` and `environments.js`, then visually inspect screenshots.
8. **Republish to the same link** so the owner checks one stable URL.
9. **Report concisely in the owner's language** (one short block per spot: what changed with numbers, plain-language cause, what was checked, what was not checked, same link + screenshot; at most one question).
10. **Record.** Append owner words to `.design/owner-words.md`, tuned values to `.design/params.json` (`_log`), and propose cross-project preferences for `owner/taste.md` via **Recording taste** in **design-mode**.

## Feel-word lookup

| Owner says (examples) | Usually about | Check first |
|---|---|---|
| Choppy / jerky (`뚝뚝 끊겨`) | Raw scroll-linked position | Lerp / settle easing |
| Snappy / springy (`쫀득하게`) | Section-to-section glide | **motion** `SectionPager` preset & duration |
| Magnetic snap (`마그네틱처럼`) | Key-moment settling | **scroll-scene** snap thresholds |
| Slower / stronger / smaller | Single numeric parameter | Adjust value; after 2nd tweak, add tuning knob |
| Weird sensitivity (`감도가 이상해`) | Wheel/trackpad bursts | `wheel-intent.ts` & `flick.js --trace` |
| Awkward / cheap (`어색해`, `싼티나`) | Material or reference mismatch | Open real reference side by side |
| Cramped / empty / misaligned | Grid & spacing | Grid overlay + `layout.js` at owner's width |
| Overlapping / clipped / sticking out | Layout geometry | `layout.js` at owner's width |
| Missing something (no spot) | Direction, not detail | 1 attempt max, then 2–3 visual options with your pick |

## Stopping rules

- Never ask permission for reversible edits — make the fix and state what changed.
- Confirmation words ("good", "keep it", "go with B" / "좋아", "그대로 가자") close the spot immediately — do not over-polish or spin off unasked audits.

## Done when

- The exact reported issue is reproduced, root-fixed across every affected page, verified with scripts + screenshots, republished to the same URL, logged in `.design/owner-words.md` / `.design/params.json`, and reported concisely with gaps stated plainly.
