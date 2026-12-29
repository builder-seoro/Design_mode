---
name: reposition
description: "Handles a mid-run change in target audience, offering, pricing model, or core positioning after stage 02 is approved, updating soul.md and content-map.md and marking affected downstream stages stale. Use for /reposition or whenever the owner changes who the site is for or what it sells mid-run."
disable-model-invocation: true
---

# Reposition

Stops later stages from quietly absorbing early strategy changes. Seeing a real page often clarifies positioning — handle it explicitly the **first** time it happens so `.design/soul.md` and `.design/content-map.md` stay true.

**Applies when** (after stage 02 approval): target audience, offering/pricing model, core visitor takeaway, or page/service list changes. Minor copy polish for the same message is not a reposition — keep going.

## Inputs

- Owner's remark verbatim
- `.design/soul.md`, `.design/content-map.md`, `.design/state.json`, and current page

## Steps

1. **Pause the current stage immediately.** State in two plain sentences which earlier decisions this changes.
2. **Turn the remark into an explicit decision:** state what held before vs. what holds now and confirm in one question.
3. **Log in `.design/soul.md` Decisions** with date, owner words, and the superseded row (if reversing one).
4. **List everything made stale** (content-map sections, required strings, pages, prices, forbidden items) and show the list.
5. **Rewrite `.design/content-map.md` in one pass** (archiving the previous map as `.design/content-map-<YYYY-MM-DD>.md`) — never patch around an obsolete map.
6. **Get owner approval** on the revised content map (under delegation covering `02-content-map`, follow its **If delegated** rule; the reposition trigger itself always comes from the owner) and log the revision in `.design/state.json`.
7. **Mark already-completed downstream stages `stale`** in `.design/state.json` (with `stale_reason` naming this reposition and date) by scope, and tell the user in one line:

| Scope | What changed | Mark `stale` |
|---|---|---|
| Copy only | Words, prices, claims, forbidden list; same pages & section order | `08-build`, `10-machine-page`, `11-release`, `12-verify` (update converged copy in place, logged in `converge.md`) |
| Pages or structure | Added/dropped page, section, or service; reordered sections; layout-changing core message | `06-converge` and all later stages (`.design/params.json` keeps its values; stage 09 re-checks) |
| Shape | One-page ↔ multi-page change | `04-diverge` and all later stages |

`01-soul` and `03-moodboard` are never marked stale by reposition (`04-diverge`/`05-gallery` only on shape change). Full visual redos use **design-mode**'s reset-to-pending rule instead.

8. **Resume from the first incomplete (`stale`) stage**, re-reading its updated inputs before editing pages.

## Outputs

- Decisions entry in `.design/soul.md`
- Rewritten `.design/content-map.md` + archived `.design/content-map-<date>.md`
- Updated `.design/state.json` with `stale` statuses and `stale_reason`

## Done when

- The owner confirmed the new position and revised `.design/content-map.md`, old map is archived, and all affected downstream stages are accurately marked `stale` in `.design/state.json`.
