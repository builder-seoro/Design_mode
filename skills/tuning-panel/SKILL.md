---
name: tuning-panel
description: "Build a small panel of live controls to fine-tune a visual detail by feel, then save the chosen values. Use for /tuning-panel, 'give me knobs for this', or when a detail needs adjusting by eye."
disable-model-invocation: true
---

# Tuning panel

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

Make the detail live and hand over the knobs. Variations already carry a panel for their parts (the **component-sources** kit's `@design-mode/tune`); start from the values the owner chose there, in `.design/components/picks.md`. Apply the **principle-build-disposable-tools** skill.

## Inputs

- The real build
- `DESIGN.md`

## Steps

Copy these into the todo list before you start.

1. Name the details that are judged by feel and cannot be settled by a rule.
2. For each, expose its parameters as live controls on the real page, with a reset.
3. Keep the panel out of production: behind a flag, a query parameter, or a dev-only route.
4. Hand it to the user. They adjust. You do not.
5. Save the chosen values to `.design/tuning.json` and write them back to the single source the build reads.
6. Remove the panel, or say explicitly that it stays and why.
7. If a value is a taste the owner would want again (a part's look, the section move), copy it with the part's name into `owner/taste.md` at the root of the pack.

## Outputs

- `.design/tuning.json`
- The chosen values in the build's source of parameters

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
