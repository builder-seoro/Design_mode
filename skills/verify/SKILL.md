---
name: verify
description: "Check a finished design on the real surface, at real sizes, and record the evidence. Use for /verify, 'check the site', or before calling design work done."
disable-model-invocation: true
---

# Verify

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

The source video has no separate step for this. It is added here because a design that was never looked at on a phone is not finished.

## Inputs

- The production build named in `.design/release.md` (stage 11), not the staging build
- `.design/params.json`
- `DESIGN.md`
- `.design/content-map.md`

## Steps

Copy these into the todo list before you start.

1. Run the project's own checks: lint, types, tests, build. Confirm the build you check is the one `.design/release.md` names (its commit), and that it was made after stages 09 and 10.
2. Open every page in the content map's page list (one, for a one-page site) at desktop and phone widths and screenshot it. Look at each screenshot.
3. Check every link, form, and interactive control by using it.
4. Run the **scrolling** skill's script on every page. Any NOT-SCROLL, NESTED or LEAKS line is a failure.
5. Check keyboard access, focus visibility and reduced-motion behaviour by using them; run `skills/layout-audit/scripts/check-all.js --production --out .design/verify/checks <pages…>` for every script at once; check text contrast with `skills/layout-audit/scripts/contrast.js` (no LOW line). Run `skills/component-sources/scripts/environments.js --production` on the built pages; it must print SAME. The site follows the visitor's reduce-motion setting on purpose, so that mode compares only the wheel, panel and errors lines, and the section move must still happen. With the `full-screen-sections` preset on, `sections.js` must show no SHORT line on the home and landing pages; with `section-pager` on, the section move must happen. Check that every **Left for build** item in `.design/build.md` is built or has its reason, and that no tuning panel is reachable.
6. Compare the shipped text against the content map with `skills/layout-audit/scripts/content.js <page> .design/content-map.md --never "…"`: every string present, nothing from the never list. Run `layout.js` too: no COVERED line.
7. Check the agent version: every document and `llms.txt` that `.design/machine-page.md` lists opens at its address in the production build, and the copy control copies the page's document (from disk too, for a `file://` build).
8. Write `.design/verify.md`: each check, its result, and the evidence path. List what you did not check. If something had to be fixed, fix it in the source, rebuild through stage 11, and verify the new build; never patch the built files.

## Outputs

- `.design/verify.md` with screenshots under `.design/verify/`

## Best practices

Each of these comes from the run named beside it.

- **Contrast is a verify item that should have failed earlier.** AIMakingSpace test run (2026-12-11): three buttons and a credit under 4.5:1 were found here, after the design was fixed. The check now runs from diverge on; here it confirms.
- **Say what the form does.** AIMakingSpace test run: the form had no receiver; the page says so after 보내기 instead of pretending to send. A real site's build confirms the receiver (ground-check).
