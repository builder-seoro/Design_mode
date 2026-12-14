---
name: motion
description: "Give every interface one standard for motion: how fast things move, which curves, what moves between sections of every page, how pieces appear, and what never happens. Ships the parts (Section Pager, Reveal) and the checks. Use for /motion, 'the motion feels off', when a page needs section transitions, reveals, hover highlights or any animation, and before showing a page that moves."
disable-model-invocation: true
---

# Motion

> Status: v0, written 2026-12 at the owner's request after the seoro-company-site replay: "motion is, like scrolling, the part I always struggle with." The parts and checks were run on four replay variations and on the library page. Not in the video.

Motion goes wrong the same way scrolling does: each screen invents its own, the timings drift, and nobody checks it with a real hand on a real trackpad. This skill is the decision, made once. Apply the **principle-one-source-of-parameters** skill: one file of parts, one set of timings and curves.

## The standard

1. **Timings.** Press and hover 150ms. Menus, dropdowns, tabs 250ms. Panels and dialogs 400ms. One section to the next 850ms. Nothing that blocks reading takes longer than 1s.
2. **Curves.** Things that arrive: `expo.out` or `power3.out` (start at once, settle softly). Things that leave: `power2.in`. Back and forth: `power2.inOut`. For an elastic give, `back.out(1.3)`, used on one thing per page. A curve that starts slowly feels like lag after a hand has moved.
3. **Move with transform and opacity.** Never animate width, height, top or margin: it shakes the layout and stutters on phones.
4. **Between sections, on every page by default, the move itself is the motion** (Section Pager): one physical gesture moves exactly one section, with the glide starting at once. A trackpad flick and its momentum count as one gesture. Tall sections are read normally; inner scroll regions scroll first; typing never pages. A click is the visitor taking over: a press stops a running glide where it is, and an in-page link (`href="#id"`, or `pageHref("", "#id")` on its own page) jumps to its target and is never carried back by a glide.
5. **Inside a section, pieces may appear** (Reveal): rise a little, sharpen, fade in, one after another. Optional. After scrolling through, nothing is left faded or hidden. Text being read is never dimmed.
6. **A highlight lands on its item.** A sliding pill, blob or underline is centred on the item under the pointer, at the top and after scrolling. Anything added to a library part goes inside what the part measures.
7. **Reduced motion softens; it does not remove the move.** The owner wants section moves shown to everyone: with the system's reduce-motion setting on, the pager still moves one section per gesture, in 0.45s at most, with no overshoot or squash. Reveal and other decoration simply show. That is the default (`follow`); a project whose owner asked for its motion to stay under that setting records `show` in `DESIGN.md` (the **design-md** skill), and its production build then reports no reduce motion to every part, so the pager, Reveal and vendored parts move as they do for everyone else (`?motion=reduced` still shows the reduced page). CSS `@media (prefers-reduced-motion: reduce)` rules are not reached by that switch: keep essential motion out of them in such a project.
8. **The owner picks the feel.** The move's time and curve sit on the tuning panel (the **component-sources** kit's `TunedSectionPager`) until the owner has chosen; then the values go into the records. Threshold, quiet gap and squash are props, not panel knobs: moved by hand they made no felt difference.
9. **A scroll scene owns its input.** Inside a `[data-scroll-scene]` region (the **scroll-scene** skill), or while one fills the middle of the screen, the pager does nothing: wheel, touch and keys go to the scene's own snapping. The pager glides to a scene's top (or, going up, to its bottom) like any tall section, and takes over again once the scene has scrolled past the middle of the screen.

## The parts

`src/motion.tsx`, documented with a live preview, controls and copy-for-AI on the library page (`library/index.html` at the repository root, category Motion). Every default and curve lives in `src/defaults.ts` (`PAGER_DEFAULTS`, `REVEAL_DEFAULTS`, `EASES` with plain names and drawable functions); the parts, the kit's tuning panel and the library page all read it, so a number or a curve changes in one place. Copy both files into a project.

- `SectionPager`: props `duration` (0.85), `ease` ("expo.out"), `threshold` (50px of wheel per gesture), `quiet` (220ms of silence ends a gesture), `squash` (0), `reducedMotion` ("soften"), `selector`, `container`.
- `Reveal`: props `rise` (36), `blur` (8), `stagger` (0.08), `duration` (0.9), `depart` (false), `selector`, `container`.

Both need `gsap`. Without `container` they follow the page scroller: PageScroll's viewport on a computer, the window on touch devices. They read it from PageScroll's `pagescroll:change` event (`usePageScroller()`), not once at mount, so they rebind when PageScroll mounts after them or the pointer type changes. `motion.tsx` also hands GSAP's ScrollTrigger to PageScroll, so window-watching parts (SplitText) play under it in any bundler. In a variation built with the **component-sources** kit, import them from `@design-mode/motion`; `TunedSectionPager` puts the pager's time and curve on the tuning panel.

## Steps

Copy these into the todo list before you start.

1. List what moves on the page and give each one a timing and curve from the standard. Anything not on the list does not move.
2. Put `SectionPager` on every page (tuned version while the owner is choosing). On a home or landing page, first make every section at least one screen tall (the **design-mode** skill). On a page of one long section it simply waits for the end. Mark any scroll-driven scene `data-scroll-scene` so the pager hands it the input (rule 9).
3. Use `Reveal` only where pieces should arrive rather than be there; check nothing is left faded.
4. Adapt library parts with props first, then a wrapper, then an edit to the vendored copy.
5. Check: `node scripts/flick.js <page> [scroller]` — every flick and notch moves one section, the nudge moves none, and wheel, trackpad, End, Home and PageDown each reach both ends of the page, footer included (`WIDTHS=1417x1036,1280x800` for other windows). `skills/layout-audit/scripts/interactions.js` with `HOVER` and `HL` for highlights. Look at a mid-transition screenshot.
6. Write the chosen timings, curves and the owner's tuned values into `DESIGN.md` and `.design/components/picks.md`.

## Outputs

- The page's motion, from the parts and the standard
- A clean `flick.js` run and hover check
- The motion section of `DESIGN.md`

## Best practices

Each of these comes from the run named beside it.

- **Ask which motion is meant.** seoro-company-site replay: asked for motion "when moving between sections", the agent animated each section's contents. The owner meant the page gliding to the next section with some give.
- **One gesture, one move.** seoro-company-site replay: the first pager reacted to any 4px of wheel and unlocked 120ms after its glide; a trackpad's momentum skipped sections and the slow-starting curve felt late. Summing deltas per gesture, waiting for quiet and an ease that starts at once fixed it (research: lethargy-ts, GSAP Observer onStop 250ms, Lenis snap debounce 500ms, open fullPage.js issues).
- **Dim only the end of an exit.** seoro-company-site replay: fading a section from its midpoint dimmed a tall FAQ on a phone while it was being read.
- **The move between sections stays for everyone.** seoro-company-site, 2026-12-11: the pager first turned itself off under reduce motion; the owner asked for the move to show for those visitors too. It now softens instead (`reducedMotion: "soften"`).
- **Demo the behaviour, not a page.** 서로 UI, 2026-12-11: the first previews were small Seoro pages with headlines and cards. The owner asked for dummy rounded grey glass boxes so only the motion or the scrolling is seen. Previews on the library page now use four glass boxes; a part that moves what is inside a section (Reveal) gets placeholder bars and glass cards inside them, since without contents there is nothing to see move.
- **With expo.out, time is hard to feel.** AIMakingSpace test run: doubling the duration felt like no change because expo.out covers about 90% of the distance in its first third. To make a move feel slower or softer, change the curve (power3.out, sine.inOut) before the time.
- **Find the scroller when it appears, not once.** design-mode review, 2026-12-13: the pager and Reveal looked up PageScroll's viewport once, when they mounted; a PageScroll that mounted later, or a pointer change, left them on the window, which never scrolls under PageScroll. They now follow its `pagescroll:change` event; with PageScroll mounted 600ms after the pager, one flick moved exactly one section (0 to 801px), and three wheel notches inside a `data-scroll-scene` scrolled it natively (+300px) instead of jumping.
- **One source for numbers and curves.** Same review: the docs said speed, curve, threshold, quiet and squash were on the panel; the panel showed two, and the curve list lived in two files. `src/defaults.ts` is now the only place for them.
- **Measure hover, do not eyeball it.** seoro-company-site replay: a caret added after a PillNav label put the blue pill off-centre with its text cut; the owner saw it before any check did.
- **A click beats a glide.** 서로AI run 3, 2026-12: in a check run, "무료 현장 진단 신청" (a link to `#form`) clicked while the pager was still gliding jumped to the form and was carried back by the glide, so the check printed DEAD for a working link, once in several runs. The pager now stops its glide on any press and leaves in-page links to the browser's jump, on the window and inside PageScroll. In a built test page (five sections, PageScroll on desktop, the window on a phone), a click on `#form` 150ms into a glide ended with the form at the top (before: carried back to the next section, 1600px off), and a plain click mid-glide stopped it where it was; `flick.js` still moved one section per flick.
- **The pager never traps the visitor.** 서로AI run 3, 2026-12-14: on the 중원유스센터 case page (sections 1098, 512, 549, 488 and 723px, a footer, a 1036px window) wheeling up stopped at the "결과" section for good: the section above the middle of the screen was the next one, so the pager's target was the place it already stood, and a glide that did not move still locked the wheel. On variation 05's case page a sideways photo strip under the pointer stopped every native wheel 316px above the footer (its viewport contained vertical overscroll). Now a target is clamped to the end of the scroller, one that would not move lets the browser scroll, the section the page rests on counts first, a lock ends 1.2s after a glide even if the wheel never pauses, a region that would swallow the wheel is scrolled past by the pager, Home/End reach the ends, and keys scroll a PageScroll viewport when reading on; `scroll.css` contains overscroll only on a region's own axis. `flick.js` gained the reach test; it failed on the old pager in both geometries and passes now.
