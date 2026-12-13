---
name: tuning-panel
description: "Build a small panel of live controls to fine-tune a visual detail by feel, then save the chosen values. Use for /tuning-panel, 'give me knobs for this', or when a detail needs adjusting by eye."
disable-model-invocation: true
---

# Tuning panel

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

Make the detail live and hand over the knobs. Variations already carry a panel for their parts (the **component-sources** kit's `@design-mode/tune`); the values the owner chose there were carried into `.design/params.json` at stage 07, so start from that file. Apply the **principle-build-disposable-tools** skill and the **principle-one-source-of-parameters** skill.

`.design/params.json` is the one home of every tunable value: `DESIGN.md` cites it, the build reads it, and tuning writes there and nowhere else. Not into the code, not into `DESIGN.md`, not into a second file.

## Inputs

- The staging build (stage 08), reading `.design/params.json`
- `.design/params.json`
- `DESIGN.md`

## Steps

Copy these into the todo list before you start.

1. Name the details that are judged by feel and cannot be settled by a rule. Each must already be a key in `.design/params.json` (create the file if the project has none, as when this skill runs on its own); if one is not, add it there first (with the value the build uses now) and make the build read it, then carry on.
2. For each, expose its parameters as live controls on the staging build, with a reset to the value in `.design/params.json`.
3. Keep the panel out of production: behind a flag, a query parameter, or a dev-only route. The production build (stage 11) is made without it.
4. Hand it to the user. They adjust. You do not.
5. Save the chosen values to `.design/params.json`, each with its old value, the date and the owner's words in the file's `_log` list. Nothing else is edited by hand: the build picks the values up from the file. Reload the staging build and confirm it shows them.
6. Say whether the panel's code is removed before stage 11 or stays behind its flag, and why.
7. If a value is a taste the owner would want in other projects (a part's look, the section move), propose it for `owner/taste.md` through **Recording taste** in the **design-mode** skill. A value for this project only goes in this project's note, through the same step.

**If delegated:** when `delegation` in `.design/state.json` covers `09-tune` (or this skill is run on its own under a delegation), do not move any knob by eye. Keep each value in `.design/params.json` unless the owner's words or `owner/taste.md` name a different one; log each kept or changed value with the words it rests on, or "records silent; kept the stage 07 value". Skip step 7.

## Outputs

- `.design/params.json` with the owner's values and the log of changes
- A note in `.design/state.json` (`09-tune` › `note`) on what was tuned and what the panel's code does now

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
