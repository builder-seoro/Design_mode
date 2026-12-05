---
name: converge
description: "Turn pinned variations into one design by picking a base and grafting the best parts of the others. Use for /converge, 'combine the ones I pinned', or after the user has pinned variations."
disable-model-invocation: true
---

# Converge

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

Take this piece from that one and put it together. The result must read as one design.

## Inputs

- `.design/pins.json`
- `.design/variations/`

## Steps

Copy these into the todo list before you start.

1. Read every pinned variation end to end, with the user's reason for pinning it.
2. Pick the base: the pin that carries the most of what the user said they liked.
3. From each other pin, name the one or two things worth carrying over. Not most of it.
4. Rebuild those parts inside the base by hand so the page stays coherent. Do not paste sections together.
5. Write the result to `.design/converged/index.html`.
6. Write `.design/converge.md`: the base and why, each graft and its source, and what you left out and why.

## Outputs

- `.design/converged/index.html`
- `.design/converge.md`

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
