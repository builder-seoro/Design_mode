# Layout audit: Lessons from real runs

- **Run scripts before showing the owner.** Automated checks consistently catch orphan syllables, right-edge clipping on wide screens, and mobile heading overflow that manual inspection misses.
- **Element-size parity catches what screenshots hide.** `dom-parity.js` immediately exposes subtle global stylesheet leaks (e.g., host-app `p { line-height }` adding 2px to every paragraph) that are invisible in screenshots.
- **Compare scroll scenes at fixed pixel positions.** Sampling 15 identical pixel offsets on both sides avoids drift when footer heights differ; percentages of total document height drift.
- **Clear network stubs between steps.** A leftover stubbed response from an earlier form test can hang subsequent interaction checks.
- **Check headers and contrast from the first draft.** Fixed header/menu pills frequently occlude logos on phones (`COVERED`), and low-contrast brand colours are expensive to fix if discovered only at stage 12.
- **Read rendered text, not bundled source.** Bundled files often escape non-ASCII characters; `content.js` reads rendered DOM text and targets the content map's structured index rather than raw quotes.
- **Composite translucent contrast and skip hidden clones.** Exclude `aria-hidden` clones, clipped text, and the tuning panel itself when computing WCAG contrast.
- **Wait for settled frames, not fixed timers.** Running widths in parallel and waiting via `still()` in `_browser.js` cuts check runtime dramatically while preserving identical findings.
- **Always state which screens were not visually inspected.** Distinguish clearly between script-measured pages and pages opened and viewed in screenshots.
