---
name: scroll-scene
description: "Builds a scroll-position-driven section (pinned sequences, step progression, background transitions) as a deterministic function of progress 0..1 with a plain fallback, key-moment hook, and reduced-motion behaviour. Use for /scroll-scene or when a design specifies scroll-scrubbed choreography."
disable-model-invocation: true
---

# Scroll scene

Makes scroll position the deterministic clock (`t` in `0..1`) so every frame is reproducible and testable. Mark the container `data-scroll-scene` so the **motion** skill's `SectionPager` hands it wheel/touch/key input while active. Apply **principle-handmade-where-intent-matters**.

## Inputs

- Final section content
- Owner's description of the desired scroll feel (and measured references from `.design/moodboard/motion.json` if any)

## Steps

1. **Build the plain static fallback first:** with scripts off or narrow/incapable viewports, every word and image renders cleanly in order. Decide scene activation before first paint via an inline script so frame 1 never flashes.
2. **Drive every transform, size, and opacity from one progress value `t` (`0..1`)** and expose a direct `render(t)` hook for automated checks. Keep key resting moments as a single array of numbers (e.g., `[0.05, 0.46, 0.93]`).
3. **Render tiny in-scene UI text as vector/fixed units** so mobile browsers' minimum font-size settings cannot inflate and break mockups inside the scene.
4. **Prevent double-title ghosts on ground transitions:** when switching light ↔ dark grounds, hold the outgoing state fully clear while the incoming copy is in flight; verify across repeated passes in both scroll directions.
5. **Add key-moment settling last and separately (only if wanted):** inside the scene, a small scroll advances to the next key moment in the direction of travel; outside, catch only when resting near the entry/exit boundary; any user wheel, touch, or key immediately cancels the glide. In tests, jump with `behavior: "instant"` and wait for rest so programmatic scrolls do not trigger settling.
6. **Verify at wide and phone widths:** confirm nothing clips at any key moment (using `render(t)` and `layout-audit/scripts/shot-parity.js` when porting). Keeping scene logic in clean, framework-light DOM code initialized once after mount prevents hydration drift.
7. **Settle reduced-motion behaviour with the owner** and document it (nothing ever flashes; under delegation, follow owner records and `owner/taste.md` — shorter, plainer motion — and note it as delegated).

## Outputs

- Scroll scene marked `data-scroll-scene` with `render(t)` hook, plain fallback, key-moments array, and documented reduced-motion decision

## Done when

- Every key moment renders unclipped at desktop and phone widths, repeated up/down passes show zero overlapping titles, user input always overrides settling, and reduced-motion + plain fallbacks work cleanly.
