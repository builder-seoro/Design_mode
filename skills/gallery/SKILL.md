---
name: gallery
description: "Build a throwaway page to flip through design variations and pin the good ones. Use for /gallery, 'let me compare these', or after generating variations."
disable-model-invocation: true
---

# Gallery

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

An internal tool, not part of the site. Apply the **principle-build-disposable-tools** skill.

## Inputs

- `.design/variations/`

## Steps

Copy these into the todo list before you start.

1. Build one page at `.design/gallery/index.html` that lists every variation with a preview.
2. Add a way to open each variation at full size and step to the next and previous.
3. Add pinning. Pinned variations move to the top.
4. Persist pins and the user's notes to `.design/pins.json`.
5. Tell the user how to open it. Wait for them to pin.
6. Ask what they liked in each pin and record their words in `.design/pins.json`.

## Outputs

- `.design/gallery/index.html`
- `.design/pins.json`: pinned ids and the user's reason for each

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
