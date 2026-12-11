---
name: design-md
description: "Write the project's design rules down once a direction is approved, so the real build and later changes stay consistent. Use for /design-md, 'write the design rules', or after a design direction is chosen."
disable-model-invocation: true
---

# Design rules

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

The video keeps design rules in their own file beside the soul file. Apply the **principle-one-source-of-parameters** skill.

## Inputs

- `.design/converged/index.html`
- `.design/converge.md`
- An existing `DESIGN.md`, if the project has one

## Steps

Copy these into the todo list before you start.

1. Read the existing `DESIGN.md` if there is one. Keep what still holds and say what is retired.
2. Extract the rules from the converged design: colour, type, spacing, layout, components, motion, scrolling. Write that every page uses the **motion** skill's Section Pager between sections, with the owner's chosen duration and curve. For a home or landing page, write that every section fills at least one screen (`min-height: 100svh`) with its content centred, as the **design-mode** skill requires. For scrolling, write that every region that scrolls is the **scrolling** skill's `Scroll` component and nothing else, then start from that skill's standard and record only where the project differs.
3. Give every value a single home that the build reads from.
4. Write what is not allowed, with the reason, taken from what the user rejected.
5. Write `DESIGN.md` at the project root.

## Outputs

- `DESIGN.md`

## Best practices

Each of these comes from the run named beside it.

- **Give every kind of value one home, and name the file.** seoro-company-site: the rules file opens with a table: tokens in the global sheet, logos in one component, words in one content file, cases and posts in their own. The build followed it, and a later change to a question's wording was one edit.
- **Say what the old rules file loses.** seoro-company-site: the repository already had a rules file for an earlier design (paper canvas, hairline grid, "no pills", "no scroll snap"). The new file lists what is kept and what is retired, so nobody merges the two by accident. Tell the user in plain words that those rules belonged to the old site; they had not seen that file and asked what it was.
- **Write the forbidden list from what the user rejected.** seoro-company-site: each line of "what we do not do" carries the sentence the owner said when rejecting it.
