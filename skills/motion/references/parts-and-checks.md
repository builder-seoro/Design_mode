# Motion: Parts and verification scripts

Component APIs and check commands referenced by `../SKILL.md`.

## Bundled parts

Copy `src/motion.tsx`, `src/defaults.ts`, and `src/wheel-intent.ts` into the project (live previews and copy-for-AI docs live in `library/index.html` under Motion). In kit variations, import from `@design-mode/motion`.

- **`src/defaults.ts`:** single source for `PAGER_DEFAULTS`, `REVEAL_DEFAULTS`, `PAGER_PRESETS`, and `EASES`. Read by the parts, the tuning panel, and the library docs.
- **`src/wheel-intent.ts`:** separates a new gesture (direction reversal, pause > `quiet`, or velocity rise after decay) from a trackpad's momentum tail using `event.timeStamp`.
- **`SectionPager`:** props `duration` (`0.85`), `ease` (`"expo.out"`), `threshold` (`50`), `quiet` (`140`), `squash` (`0`), `reducedMotion` (`"soften"`), `selector`, `container`. Logs each glide to `window.__dmPagerLast` and replays on `PAGER_REPLAY_EVENT` (`sectionpager:replay`).
- **`Reveal`:** props `rise` (`36`), `blur` (`8`), `stagger` (`0.08`), `duration` (`0.9`), `depart` (`false`), `selector`, `container`.

Both require `gsap` and dynamically bind to `PageScroll`'s viewport via `usePageScroller()` (`pagescroll:change`), automatically handing GSAP `ScrollTrigger` to `PageScroll`.

## Verification scripts

- **`node scripts/flick.js <page> [scroller] [--pager]`**
  - With `--pager`: verifies single flick/notch = 1 section, small nudge = 0, mid-glide & post-landing reversal within 100ms, 3/4/5 consecutive flicks (250–600ms apart) move 3/4/5 sections, long 2.5s momentum moves 1, and wheel/trackpad/End/Home/PageDown reach both top and footer.
  - Without `--pager`: verifies full top-to-footer scroll reach across wheel, trackpad, End, Home, and PageDown.
  - Supports `WIDTHS=1440,720` (or `1417x1036,1280x800`).
- **`scripts/wheel-recorder.html` + `flick.js --trace <file.json>`**
  - When the owner reports trackpad/mouse paging issues on their hardware, send `wheel-recorder.html`, have them record flicks and copy the JSON, then replay it via CDP at real timestamps with `node scripts/flick.js <page> --trace <file.json>`.
- **`node scripts/pager-presets.js <page>`**
  - Run on a `--production --tune` build with `?tune`: verifies every preset plays its own curve and duration in both regular and embedded browsers (`no OVERRIDE`) and every pair feels measurably distinct (`no SAME`).
- **`skills/layout-audit/scripts/interactions.js`**
  - Pass `HOVER=<item selector> HL=<highlight selector>` to confirm hover highlights land centred on their target at top and after scroll.
