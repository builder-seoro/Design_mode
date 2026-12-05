---
name: design-md
description: "Write the project's design rules down once a direction is approved, so the real build and later changes stay consistent. Use for /design-md, 'write the design rules', or after a design direction is chosen."
disable-model-invocation: true
---

# Design rules

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

The video keeps design rules in their own file beside the soul file. Apply the **principle-one-source-of-parameters** skill.

## Inputs

- `.design/converged/index.html`
- `.design/converge.md`
- An existing `DESIGN.md`, if the project has one

## Steps

Copy these into the todo list before you start.

1. Read the existing `DESIGN.md` if there is one. Keep what still holds and say what is retired.
2. Extract the rules from the converged design: colour, type, spacing, layout, components, motion.
3. Give every value a single home that the build reads from.
4. Write what is not allowed, with the reason, taken from what the user rejected.
5. Write `DESIGN.md` at the project root.

## Outputs

- `DESIGN.md`

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
