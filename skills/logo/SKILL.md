---
name: logo
description: "Audits existing brand marks, decides with the owner whether to keep, complete, redraw, or create a logo, checks trademarks before drawing, builds a grid-scripted mark if needed, and outputs a complete logo and icon kit. Use for /logo or during stage 01 soul."
disable-model-invocation: true
---

# Logo

Determines whether the project already has a usable mark, completes or creates one together with the owner if needed, and outputs a ready-to-use kit for every later stage. Follows [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) for concept exploration, and applies **principle-build-disposable-tools** and **principle-one-source-of-parameters** when drawing by script.

## Inputs

- `.design/soul.md` (name, offering, audience, tone)
- Existing logos, favicons, brand guides, and live site files

## Steps

### Pass 1 — Audit & decide

1. **Inspect existing files visually** (repo icons, favicons, share images, live site, supplied sources — never trust filenames alone).
2. **Assess real need** from `.design/soul.md` (public site needs wordmark + small icon forms; internal tool may only need a favicon; sub-brand may inherit parent mark).
3. **Ask one decision question** showing what was found and your recommendation: (a) keep owner's final files unchanged, (b) keep mark and complete kit, (c) redraw, (d) create new mark, or (e) go without. Record the decision in `.design/soul.md`.
4. **Branch:**
   - **Keep owner's final files:** copy unchanged into `.design/logo/kit/` (no redraw/simplification); rasterize/place site icons per `references/kit-contents.md` and list any unmakeable forms (e.g., missing dark-mode reverse) as waiting; serve large SVGs via `<img src>` rather than inline; keep missing approved product marks in plain type (only create `[derived]` extensions if explicitly instructed); write brand guide + skip to Pass 3 steps 11–12.
   - **Keep mark, complete kit:** skip to Pass 3 without altering the drawing.
   - **Go without:** record the reason in `.design/soul.md` and stop.

### Pass 2 — Create together

5. **Trademark check first (never delegated).** Search the relevant national trademark registry in the project's classes for identical and phonetically similar marks. Report findings and wait for owner confirmation before drawing.
6. **Write `.design/logo/brief.md`** from `.design/soul.md` (exact name casing, offering, audience, 3–5 adjectives, constraints: legible at 16px, single-colour resilience). Mark any assumptions explicitly.
7. **Ask early whether a symbol is wanted at all** — a short wordmark often doubles as its own icon.
8. **Show 3 conceptually distinct drafts** on one sheet at 16px, 32px, and 64px in one colour, then stop for owner choice. Refine one change per round in `.design/logo/<round>/` (never polish unchosen concepts).
9. **Script the final mark on a cell grid** (`.design/logo/kit/kit.json` + generator script) so strokes, gaps, clear space, and later sub-brand marks derive from one parameter source. Define explicit colour rules for light, dark, and accent-colour backgrounds (so accents never vanish on their own colour).

### Pass 3 — Export & hand off kit

10. **Export the kit** to `.design/logo/kit/` per `references/kit-contents.md`. Simplify SVG path precision on newly drawn marks (and kept marks only with owner consent) so icons stay lightweight. Write a 1-page usage guide (forms, colours, clear space, minimum size, do-nots). Handle product/feature marks on the same grid (or list as waiting if keeping supplied files).
11. **Write `## Brand line` in `.design/soul.md`:** final mark summary, key rules, kit path, and deprecated drafts to avoid.
12. **Hand forward to design-md & build:** confirm stage 07 gives the mark one code home and stage 08 installs favicon, app icons, and OG share image.

**If delegated (`01-soul`):** choose Pass 1 branch and Pass 2 picks strictly from records and `owner/taste.md` (prefer keeping supplied files over redrawing). Never delegate step 5's trademark check — report findings and wait for the owner.

## Outputs

- `.design/logo/brief.md`, round folders `.design/logo/<round>/`, and `.design/logo/kit/` (with `kit.json` + script when drawn here)
- Decisions entry and `## Brand line` in `.design/soul.md`

## Done when

- The owner's logo decision is recorded in `.design/soul.md`, trademark risk is cleared before any new drawing, `.design/logo/kit/` contains all required site icon forms (or explicitly lists missing owner files), and `## Brand line` points build stages to the kit.
