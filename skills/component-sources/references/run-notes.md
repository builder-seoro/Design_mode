# Component sources: Run notes and part defaults

Battle-tested engineering rules and part-specific quirks captured from real runs (`../SKILL.md`).

## General rules from real runs

- **Offer adapted library parts proactively; never invent unrequested styles.** Every shortlisted part must cite the owner's words, soul, or reference, and its licence must be checked the day it is picked.
- **Adapt to spec — never ship stock defaults.** Treat a library part as a starting point: strip unused image/logo slots, add required dropdowns/states, and put any extra markup (such as a caret) inside what the part measures so hover highlights stay centred.
- **One React per page; one lockfile per project.** The kit resolves all React imports to one copy inside `<project>/.design/kit/`. Never install packages inside the skill pack.
- **Cascade-layer order & Tailwind preflight.** Always declare `@layer ui-sdk, reset, theme, base, astryx-base, astryx-theme, components, utilities;` before any stylesheet (kit builds emit this automatically; Vite/Next builds need it at top of global CSS). Scope element resets inside `@layer base`. Beware Tailwind preflight's `img { height: auto }` overriding HTML `height` attributes — size fixed-height logos in CSS or rely on `theme.css`'s `height: revert-layer` rule.
- **External keyframes & `cn` imports.** Parts from Animata, Magic UI, etc. may depend on `@theme` keyframes or `tw-animate-css` (copied into `theme.css` by `fetch.mjs`). Modern shadcn parts import `cn` from the `cn` npm package. Visually inspect every newly fetched source.
- **Pass `activeHref={activeHrefFor(items)}` to shared navs.** Without it, uncontrolled nav parts highlight their first item on every page (including home). Shared navs must never hardcode a single page's anchor id like `#contact`.
- **Keep tuning panels out of production.** `--production` strips `TunePanel` and storage reads so stale `localStorage` values never mutate a live site.
- **Knobs must visibly change the page.** Restart parts on change (`key={JSON.stringify(t)}`), suppress mount fade-in (`intro={false}`), label pointer-only controls, and verify knobs work in restricted embedded browsers (reduced motion on, storage blocked) via `environments.js`.
- **Bind GSAP `ScrollTrigger` to `PageScroll`.** In non-kit builds (Vite, Next), call `bindScrollTrigger(ScrollTrigger)` at entry top so scroll-triggered parts (`SplitText`, `ScrollReveal`) fire inside `PageScroll`.
- **`--edit` copies only.** Never re-fetch or overwrite `.design/components/vendor/` when editing for a single variation.
- **Proxy environments.** Node's `fetch` ignores proxy env vars unless `NODE_USE_ENV_PROXY=1` (plus `NODE_EXTRA_CA_CERTS` for re-signing proxies).

## Part defaults to adjust before showing

- **GooeyNav:** always highlights one item by default (`activeIndex` has no "none"). Pass `activeIndex` for the current page, hide `[data-active]` styling on unlisted pages, and darken idle text to meet `>= 4.5:1` contrast.
- **StaggeredMenu:** add an `Escape` key handler calling `closeMenu`, localize `"Menu"`/`"Close"` in the variation copy, wrap the scrolling item list in `<Scroll>` (`@design-mode/scroll`), and set `pointer-events: none; visibility: hidden` on the closed panel outside any scrolling region.
- **Astryx primary `Button` (with `href`):** renders as `<a>`, so global `a { color: inherit }` darkens its label. Scope resets as `a:not(.astryx-button) { color: inherit }` or set label colour explicitly.
- **Astryx `Collapsible` trigger:** plain unstyled `<button>` on non-Tailwind pages; explicitly style `.astryx-collapsible-trigger` (`background: none; border: 0; font: inherit`).
- **DotGrid:** wakes only on `IntersectionObserver` or pointer events; ensure vendored copy treats pointer-over as visible and re-measures zero-sized canvases.
