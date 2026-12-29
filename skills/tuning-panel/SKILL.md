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
   For every part on the page (a library part or our own component with props), do not pick the knobs from memory. Let the source say what there is, from the project's root:
   `node scripts/part-knobs.mjs <part source> --out .design/knobs/<Part>.json` (in this skill's folder) lists every option the part has: a slider for a number, a switch for on and off, a colour, and a choice for each option with kinds (the ways it can move, its shapes, its directions).
   Then finish the file by hand: a plain name in the owner's language for each knob and each kind ("모여들기", not `attract`); ranges where the effect still reads as itself; `more: true` on the finer ones, which go in a second tab (`tabMore`), so the first tab holds the choices and at most about eight sliders; with five tabs a name has room for about four Korean letters; and for an option the owner should not turn, move it to `leftOut` with the reason. A kind of motion is never left out only because the site does not use it now: that is what the owner wants to try.
   Give the value of each knob in `.design/params.json` under `parts.<Part>.<option>`, by the option's own name, and pass the whole group to the part (`<Part {...params.parts.Part} />`), so no knob can be left unwired. Build the panel's tabs from the knobs file, never from a second list.
   `node scripts/part-knobs.mjs --check .design/knobs --params .design/params.json` must exit 0. It refuses an option that is neither on the panel nor left out for a reason, a kind that is not offered, a code name, a value outside its slider and a part with no knobs file. Run it in the project's tests too: when a part gains an option, it fails until someone decides.
2. For each, expose its parameters as live controls on the staging build, with a reset to the value in `.design/params.json`.
   Always use the pack's own panel; never draw a new one. A site built with the kit has it as `@design-mode/tune`. For any other site (Next.js, plain scripts), build the same panel as one script with `node <component-sources>/kit/tune-standalone.mjs <project>/.design/tools/tune-panel.js --packages <folder>` and hand it the knobs, grouped in three to five tabs with plain names (`tune-standalone.tsx` shows how). Curves are drawn cards, never a text field of numbers. Open every tab in a browser and look at it before the owner does.
   The check decides, not your eye alone: `node scripts/check-panel.mjs <tuning copy>` (in this skill's folder; `--always-on` when the copy shows the panel without `?tune`; `--knobs .design/knobs` always, so every knob in the files is really on the panel) must exit 0 before the owner gets a link. It refuses a drawn panel, covered buttons, a tab that does not scroll, cut-off tab names, code names and curves as text. Outside the kit, `tune-standalone.mjs` puts both checks beside the panel: make the script that builds the copy run them and delete the copy when it refuses, add `check-panel.mjs --file <tune-panel.js>` to the project's tests, and run `check-panel.mjs <built scripts> --production` at the end of every production build so a leftover panel fails the build. Exit 2 (could not run) is not a pass.
3. Keep the panel out of production: behind a flag, a query parameter, or a dev-only route. With the **component-sources** kit both hold at once: the staging build is made with `--production --tune`, and there the panel (and the browser storage it keeps values in) wakes only when the address carries `?tune`; without it the staging page behaves as the production one. With `?tune` it shows full motion even where the browser reports reduce motion (Claude's built-in browser does), so what the owner picks is what plays; `?tune&motion=reduced` shows the reduced page. Give the owner the `?tune` address. Start each knob from `.design/params.json`: `useTune` takes the file's value as its first schema value, and `<TunedSectionPager {...params.pager} phoneBelow={params.space.phoneBelow} />` takes the section move's (its `phone` values on phones). The production build (stage 11) is made without `--tune`.
4. Try each choice and switch yourself in the browser, and the mouse ones with the mouse moving: each must look different from the others, with the slider values the owner will meet (a strength that suits one kind can break another). Then hand it to the user. They adjust. You do not.
5. Save the chosen values to `.design/params.json`, each with its old value, the date and the owner's words in the file's `_log` list (`{ date, stage, key, old, new, by, words }`, as in the **design-md** skill's `references/params-template.json`), and take each key the owner has now felt, changed or kept, out of `_untuned`. Nothing else is edited by hand: the build picks the values up from the file. Reload the staging build and confirm it shows them.
6. Say whether the panel's code is removed before stage 11 or stays behind its flag, and why.
7. If a value is a taste the owner would want in other projects (a part's look, the section move), propose it for `owner/taste.md` through **Recording taste** in the **design-mode** skill. A value for this project only goes in this project's note, through the same step.

**If delegated:** when `delegation` in `.design/state.json` covers `09-tune` (or this skill is run on its own under a delegation), do not move any knob by eye. Keep each value in `.design/params.json` unless the owner's words or `owner/taste.md` name a different one; log each kept or changed value with the words it rests on, or "records silent; kept the stage 07 value". Leave `_untuned` as it is: a delegation feels nothing. Add to it every value the owner has not felt that is missing there (one the agent chose at stage 07 or 08 for something the owner never saw move, such as a loader's timings or a scene's moments), and list every `_untuned` key, with its value, in the stage note as waiting for the owner's first real tuning session. Skip step 7.

## Outputs

- `.design/params.json` with the owner's values and the log of changes
- `.design/knobs/<Part>.json`, one per part: every option, on the panel or left out for a reason
- A note in `.design/state.json` (`09-tune` › `note`) on what was tuned and what the panel's code does now

## Best practices

- **The owner knows this panel.** On the 서로AI site (2026-12-29, a Next.js build without the kit) the panel was redrawn from scratch: one long list, browser sliders, curves as text. The owner asked where the designed panel had gone. The standalone build above came from that.
- **Kinds before numbers.** On the 서로AI site (2026-12-29) the panel for the particle background had seven sliders and none of the part's kinds: gather to the pointer, push away, a wave, drifting up. The owner asked why they could not choose the motion. The part had offered them all along; the agent had copied only the values the page already set. `part-knobs.mjs` came from that.
- **Always define the build flag** (`"0"` or `"1"`). On the same site Next.js left an unset `NEXT_PUBLIC_*` flag in place and the panel's code went into the production files. The production check above now fails such a build.

Add one only after a real run showed it, with the project and what happened.
