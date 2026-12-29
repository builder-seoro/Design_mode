# Design mode UI

One docs page (`index.html`) for the parts design-mode makes itself. Today: Components › Scroll, Motion › Section Pager and Reveal.

## What belongs here

Only a part that no library gets right, or that every library does differently, so it has to be one standard of ours: the scrollbar, section motion. Everything a library already does well (navs, buttons, cards, backgrounds, dialogs) comes from React Bits, shadcn/ui or Astryx through the **component-sources** skill and is adapted to the owner's spec there. The owner's spec for those parts lives in the run's records, not here.

Before adding an entry, check the libraries first. If one comes close, adapt it instead.

## Adding an entry

1. Ask what exactly is meant before building (an Apple-style bar, not just a thin one; the move between sections, not the contents inside them).
2. Put the part's source in its skill (`skills/<skill>/src/`), not here. One entry per part; do not split one behaviour into several entries.
3. Write `src/entries/<name>.tsx` as an `Entry` (`src/entries/types.ts`): description, defaults, controls, props, rules, install, files, usage, a prompt for Copy for AI, and a `Demo`. Add it to `ENTRIES` in `src/app.tsx`.
4. The demo shows the behaviour and nothing else: grey glass boxes (`MiniSite` in `src/entries/motion-demo.tsx`, or the `.glass` classes). Add placeholder bars and cards only when the part moves what is inside a box.
5. `npm run build` (it installs the kit's pinned packages into `.kit/` with npm ci), then check: no console errors, the controls change the demo, Copy for AI copies, 390px wide has no sideways scroll, and the part's own check (for motion, `skills/motion/scripts/flick.js`).
6. Republish `index.html` to the same artifact address, and link the entry from its skill.
