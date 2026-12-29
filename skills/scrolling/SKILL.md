---
name: scrolling
description: "Enforces one site-wide scrolling standard using the floating Scroll and PageScroll components, preventing nested same-axis scrollers, default grey bars, and scroll leaks. Use for /scrolling, when scrolling looks broken, or before showing any page with lists, tables, drawers, or card strips."
disable-model-invocation: true
---

# Scrolling

Establishes one scrolling standard across every variation, mock, and build so browsers never fall back to thick grey bars, nested scrollers, or scroll-leaking panels. Apply the **principle-one-source-of-parameters** skill: one component (`Scroll`) with three colour tokens.

Required on every **design-mode** run. For scroll-position-driven animations, use the **scroll-scene** skill instead. For lessons from real runs, read `references/run-notes.md`.

## The standard

1. **The page scrolls; almost nothing else does.** Prefer growing the page vertically over adding inner boxes.
2. **An inner region scrolls only for four reasons:**
   - Fixed app frame (sidebar or main pane beside persistent navigation)
   - Dialog or drawer whose body can exceed the viewport
   - Table or code block wider than its column (`axis="x"` or `"both"`)
   - Horizontal strip of cards, tabs, or chips (`axis="x"`)
3. **Never nest scrollers on the same axis.** Lists inside a scrolling pane or dialog grow to full height.
4. **Floating bar, zero layout shift:** thin rounded overlay thumb (Apple style, no track or arrows) that appears while scrolling, fades when idle, expands on hover, drags smoothly, and adapts to light/dark surfaces. Leave subtle inner padding so the thumb never covers text.
5. **Overflow affordances:** fading edges indicate remaining content (disappearing at ends); horizontal strips peek the next item.
6. **Zero scroll leaks & zero horizontal page overflow:** reaching a panel's end never scrolls the page behind it; open dialogs lock background scroll; wide rows clip inside their own container (`min-width: 0` / `minmax(0, 1fr)` inside flex/grid columns).
7. **Anchor clearance:** in-page `#id` links land below any fixed header.
8. **Page-level floating bar (`PageScroll`):** when the `page-scroll` preset is on (default), wrap the page in `PageScroll` (active on desktop; steps aside on touch devices so mobile toolbars collapse naturally). Exposes `[data-page-scroll]`, `usePageScrollViewport()`, `getPageScrollViewport()`, and `pagescroll:change`.

## Steps

1. **Audit current scrollers:** run `node scripts/scrollers.js <pages…>` (1440, 720, 390; also opens menus automatically to catch hidden `overflow:auto` drawers). Flagged codes: `NESTED`, `NOT-SCROLL`, `LEAKS`, `PAGE-X`, `TWO-BARS`, `MENU`.
2. **Remove unjustified scrollers:** drop fixed heights / `overflow` on any region that does not match the four allowed reasons, and flatten any `NESTED` pair so only one scrolls.
3. **Wire the standard component:**
   - **Plain HTML:** load `references/scroll-standalone.js`, wrap the page in `<div data-page-scroll>`, and mark inner regions `data-scroll="y" | "x" | "both"`. If bundling GSAP, call `ScrollStandalone.bindScrollTrigger(ScrollTrigger)` once.
   - **React:** install `@ui-sdk/react` and `@ui-sdk/core` (Apache-2.0), copy `library/src/scroll.tsx` and `library/src/scroll.css`, map `--scroll-thumb`, `--scroll-thumb-active`, and `--scroll-track` to light/dark tokens, wrap the page in `<PageScroll>`, and replace every inner scroller with `<Scroll axis="…">`. Remove hand-written `::-webkit-scrollbar` rules.
   - **Non-React builds:** stop and ask the owner before choosing an alternative.
4. **Bind GSAP `ScrollTrigger` (critical for Vite/Next builds):** if any component uses `ScrollTrigger` (`SplitText`, `ScrollReveal`, etc.) without `motion.tsx`, call `bindScrollTrigger(ScrollTrigger)` (or pass `scrollTrigger={ScrollTrigger}` to `<PageScroll>`) at client entry top so below-the-fold animations fire inside `PageScroll`.
5. **Fix flex/grid row blowouts:** ensure columns holding horizontal strips set `min-width: 0` or `minmax(0, 1fr)`.
6. **Verify:** re-run `scripts/scrollers.js` until every line reads `ok` or `only the page scrolls`. Inspect on desktop (classic-scrollbar OS if possible, light & dark) and touch emulation (swiping rows, dialog scroll lock). Reference live previews in `library/index.html` (Components › Scroll).
7. **Document:** add a short scrolling section to `DESIGN.md` / project rules.

## Outputs

- `Scroll` / `PageScroll` wired with project tokens (zero hand-styled scrollbars)
- Clean `scripts/scrollers.js` output
- Scrolling rules recorded in `DESIGN.md`

## Done when

- `scripts/scrollers.js` reports zero `NESTED`, `NOT-SCROLL`, `LEAKS`, `PAGE-X`, or `TWO-BARS` lines across desktop and mobile (including open menus), and below-the-fold scroll triggers play cleanly inside `PageScroll`.
