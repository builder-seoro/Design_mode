# Scrolling: Lessons from real runs

- **Clarify what feels wrong first.** Asking one focused question separates scrollbar aesthetics, nested scrollers, and jumpy scroll physics before writing code.
- **One component, one entry.** Do not split vertical lists, tables, drawers, and card rows into separate scroll components; `Scroll` handles all of them via `axis="y" | "x" | "both"`.
- **Flex and grid columns blow out around horizontal strips.** Always pair horizontal `<Scroll axis="x">` rows with `min-width: 0` on the row and `minmax(0, 1fr)` on parent grid tracks.
- **Headless browsers hide scrollbars by default.** Enable classic scrollbar rendering when visually auditing scrollbar appearance on light and dark panels.
- **Audit open menus and drawers, not only closed pages.** Mobile menu sheets frequently hide native `overflow: auto` containers; `scripts/scrollers.js` opens menus automatically to catch them.
- **Include the page itself.** Pages with zero inner scrollers still show default OS scrollbars unless wrapped in `PageScroll`.
- **Always bind `ScrollTrigger` explicitly in real bundlers.** Preview kits may attach `ScrollTrigger` to `window`, while Vite/Next ES modules do not — calling `bindScrollTrigger(ScrollTrigger)` prevents scroll-triggered text from staying at `opacity: 0` in production.
- **Keep `library/src/scroll.tsx` as the single source.** Running `npm run build` in `library/` builds both the live documentation page (`library/index.html`) and `references/scroll-standalone.js` from the same source.
