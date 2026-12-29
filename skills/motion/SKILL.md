---
name: motion
description: "Establishes one site-wide motion standard for timings, curves, section transitions, and reveals, shipping SectionPager, Reveal, shared defaults, and trackpad/wheel verification scripts. Use for /motion, when motion feels sluggish or wrong, or before showing any animated or section-paged site."
disable-model-invocation: true
---

# Motion

Gives the entire site one motion standard so timings, curves, and section transitions never drift across screens. Apply the **principle-one-source-of-parameters** skill: every timing and curve lives in `src/defaults.ts` and `.design/params.json`.

For component APIs (`SectionPager`, `Reveal`, `wheel-intent.ts`) and verification script usage (`flick.js`, `wheel-recorder.html`, `pager-presets.js`), read `references/parts-and-checks.md`. For lessons from real runs, read `references/run-notes.md`.

## The standard

1. **Timings:** press/hover `150ms`; menus/dropdowns/tabs `250ms`; panels/dialogs `400ms`; section-to-section move `850ms`. Nothing blocking reading exceeds `1s`.
2. **Curves:** arriving elements use `expo.out` or `power3.out` (start immediately, settle softly); exiting elements use `power2.in`; back-and-forth uses `power2.inOut`; elastic give `back.out(1.3)` on at most one element per page. Slow-starting eases feel like input lag.
3. **Animate `transform` and `opacity` only.** Never animate `width`, `height`, `top`, or `margin`.
4. **Section transitions (`SectionPager`, on by default via preset):** one physical gesture (wheel notch or trackpad flick + momentum tail) moves exactly one section, starting immediately. Reversal turns around within `100ms`; consecutive flicks carry on one section per flick; tall sections and inner scroll regions scroll normally; clicks stop running glides and in-page `#id` jumps are never pulled back.
5. **In-section reveals (`Reveal`, optional):** subtle rise, sharpen, and fade-in. After scrolling past, nothing remains hidden or faded; text being read is never dimmed.
6. **Hover highlights land on target:** sliding pills or underlines stay centred at top and after scroll; place extra elements inside what the part measures.
7. **Reduced motion softens instead of breaking navigation:** under `reducedMotion: "follow"` (default), `SectionPager` still pages smoothly in `<= 0.45s` with no overshoot, while decorative `Reveal` animations simply show. Only set `"show"` when explicitly requested by the owner and recorded in `DESIGN.md` (keep essential motion out of CSS `@media (prefers-reduced-motion: reduce)` when `"show"`).
8. **Tune by distinct feel presets:** offer combined curve+duration presets (`PAGER_PRESETS` in `src/defaults.ts`) plus a duration slider and live replay — never bare curves at identical durations.
9. **Scroll scenes own their input:** mark scroll-driven sections with `data-scroll-scene` (the **scroll-scene** skill) so `SectionPager` hands wheel/touch/key input to the scene while active.

## Steps

1. List every animated element on the page with its timing and curve from the standard; anything unlisted stays static.
2. Add `SectionPager` on every page when the `section-pager` preset is on (`TunedSectionPager` while tuning), ensuring landing sections are at least `100svh` tall and any scroll-driven scene carries `data-scroll-scene`.
3. Add `Reveal` only where arrival aids comprehension; verify nothing remains faded after scroll.
4. Adapt library parts via props first, then a wrapper, then a vendored copy edit.
5. Verify with `node scripts/flick.js <page>` (add `--pager` when `section-pager` is on), `node scripts/pager-presets.js <page>` on tuning builds, and `layout-audit/scripts/interactions.js` with `HOVER=`/`HL=` for hover highlights. Inspect a mid-transition screenshot.
6. Record chosen presets, timings, and curves in `DESIGN.md`, `.design/params.json`, and `.design/components/picks.md`.

## Outputs

- Consistent motion implementation using `src/motion.tsx`, `src/defaults.ts`, and `src/wheel-intent.ts`
- Clean `flick.js` (and `pager-presets.js` / hover) check run
- Updated motion section in `DESIGN.md`

## Done when

- Every moving element matches the standard, `flick.js` passes (one gesture = one section, instant reversal, full top-to-footer reach), and final values are saved in `DESIGN.md` / `.design/params.json`.
