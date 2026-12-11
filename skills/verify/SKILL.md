---
name: verify
description: "Check a finished design on the real surface, at real sizes, and record the evidence. Use for /verify, 'check the site', or before calling design work done."
disable-model-invocation: true
---

# Verify

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

The source video has no separate step for this. It is added here because a design that was never looked at on a phone is not finished.

## Inputs

- The real build
- `DESIGN.md`
- `.design/content-map.md`

## Steps

Copy these into the todo list before you start.

1. Run the project's own checks: lint, types, tests, build.
2. Open every page in the content map's page list (one, for a one-page site) at desktop and phone widths and screenshot it. Look at each screenshot.
3. Check every link, form, and interactive control by using it.
4. Run the **scrolling** skill's script on every page. Any NOT-SCROLL, NESTED or LEAKS line is a failure.
5. Check keyboard access, focus visibility, text contrast, and reduced-motion behaviour.
6. Compare the shipped text against the content map: every public item present, nothing not public.
7. Write `.design/verify.md`: each check, its result, and the evidence path. List what you did not check.

## Outputs

- `.design/verify.md` with screenshots under `.design/verify/`

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
