---
name: scroll-scene
description: "Build a section whose content is driven by scroll position: pinned scenes, steps that advance, pages that change ground as a shape grows. Use for /scroll-scene, or when a converged design has motion that follows the scroll."
disable-model-invocation: true
---

# Scroll scene

> Status: v0, written after one real run (seoro-company-site, 2026-12). Not in the video. Apply the **principle-handmade-where-intent-matters** skill: a scene is tuned by hand against what the user says it should feel like.

In a scroll scene the scroll position is the clock. Nothing plays by itself except small idle motion. That makes a scene testable: any moment can be reached by scrolling to a number.

## Inputs

- The section's content, final.
- What the user said the motion should feel like, in their words.

## Steps

Copy these into the todo list before you start.

1. Write the scene as a function of one number: progress through the pinned section, 0 to 1. Every position, size and opacity comes from that number.
2. Name the key moments: the progress values where the scene is at rest and readable. Keep them in one place.
3. Decide, before first paint, whether this visit gets the scene at all: enough room and a capable browser, or the plain layout. Set that with an inline script so the first frame is already right.
4. Build the plain layout first. With scripts off, every word and picture is there, in order.
5. Give the scene a hook to render any moment directly (`render(t)`), and use it in checks.
6. If the user wants the page to settle on key moments, add that last and separately: inside a scene a small scroll carries on to the next moment in that direction; outside, a scene only catches the page when it comes to rest near its first or last moment; any wheel, touch or key from the person cancels the glide at once.
7. Where the ground changes between sections, make sure two states of the same title are never both visible. Check it across many passes in both directions, not once.
8. Check at one wide and one narrow size that nothing in the scene is clipped at any key moment.
9. Decide with the user what visitors who ask for reduced motion get, and write the decision down. Whatever it is, nothing flashes. Under a delegation (see Gates in the **design-mode** skill), take it from the owner's records and `owner/taste.md` (the owner has asked that motion still happen, shorter and plainer, under reduce motion), quote the words, and list it as a delegated decision.

## Outputs

- The scene, its plain fallback, and the list of key moments
- A note of the reduced-motion decision

## Best practices

Each of these comes from the run named beside it.

- **Key moments as numbers.** seoro-company-site: two laptops rested at 0.05, 0.46 and 0.93 of their section, and a five-step loop at even fractions. "Even a tiny scroll should take me to the next one" was then a rule about those numbers, not a retune of the scene.
- **Settle by direction inside, by nearness outside.** seoro-company-site: snapping by nearness alone fought the reader inside a long scene. The version that stayed moved to the next moment in the direction of travel inside a scene and left free scrolling alone outside it.
- **Hold the outgoing state while the incoming one is in flight.** seoro-company-site: a large word flew to a corner while the ground turned from white to black, and on the way back up both the white and the black copy showed. Holding the gate fully open while the flying copy was visible gave zero overlapping frames in twelve passes.
- **Draw small text inside a scene as vector, in real units.** seoro-company-site: a mock menu bar set in tiny type was blown up by a phone browser's minimum font size. As one drawing in fixed units it could not be.
- **Programmatic scrolling in a check counts as movement.** seoro-company-site: test jumps triggered the settling logic and looked like bugs. Jump with instant behaviour and wait for rest before measuring.
- **Scripts that drive a scene can stay plain.** seoro-company-site: in the real build the scenes remained plain DOM code started once after the framework had taken over the page, and pages were separate documents, so every scene began from a clean state. The result matched the mock at every checked position.
