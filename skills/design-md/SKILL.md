---
name: design-md
description: "Codifies the approved converged design into root DESIGN.md and single-source .design/params.json (tokens, presets, reduced-motion policy, component homes, and forbidden patterns) before real build begins. Use for /design-md or stage 07 of design-mode."
disable-model-invocation: true
---

# Design rules (`DESIGN.md`)

Locks the approved visual, motion, and scrolling rules into `DESIGN.md` at project root and every tunable value into `.design/params.json`. Apply **principle-one-source-of-parameters**.

## Inputs

- `.design/converged/index.html`, `.design/converge.md`
- Existing `DESIGN.md` (if any), `.design/components/picks.md`, `.design/content-map.md` (**Presets** section)

## Steps

1. **Reconcile any existing `DESIGN.md`:** list explicitly what stays and what is retired from an older design so nobody merges conflicting rules by accident.
2. **Extract rules from the converged design:** colour, typography, spacing, layout, components, motion, and scrolling:
   - Copy **Presets** from `.design/content-map.md` (`page-scroll`, `section-pager`, `full-screen-sections`) with the rule for each `on` preset and the owner's words for any `off` preset.
   - Require the **scrolling** skill's `Scroll` component for every inner scroll region and record only project-specific deviations.
3. **Write `.design/params.json` from `references/params-template.json`:**
   - Single source for every tunable or cross-surface value (`presets`, `color`, `type` fluid `[min px, vw, max px]` triplets, `space`, `pager`, `parts.<Name>` matching `useTune("<Name>", …)`, and custom groups like `loader`/`scene`).
   - Mobile overrides live inside each group's `phone` object (applied below `space.phoneBelow`), never as duplicate top-level keys.
   - Track every agent-chosen value the owner has not yet felt (including **Left for build** items) under `_untuned`, and initialize `_log` (`{ date, stage, key, old, new, by, words }`). Keys starting with `_` are metadata, ignored by builds.
   - `DESIGN.md` cites `.design/params.json` keys instead of duplicating raw numbers.
4. **Record the reduced-motion policy** in `DESIGN.md`: `follow` (default: parts soften/reduce motion) or `show` (only when explicitly requested by the owner for this project, stored in `.design/kit/config.json` › `reducedMotion` and emitted as `<html data-dm-motion="follow|show">`). When `show`, note that essential motion must not sit inside CSS `@media (prefers-reduced-motion: reduce)`.
5. **Write the forbidden list** from what the owner actually rejected, quoting their reason on each line.
6. **Write `DESIGN.md` at project root**, opening with a **Single sources of truth** table (`.design/params.json`, content files, logo component, legal texts, cases/posts).

## Outputs

- `DESIGN.md` (at project root)
- `.design/params.json`

## Done when

- `DESIGN.md` opens with a complete single-sources table, records presets + reduced-motion policy + forbidden list, and `.design/params.json` holds every tunable value with untouched items flagged in `_untuned`.
