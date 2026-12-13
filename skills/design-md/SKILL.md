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
- `.design/components/picks.md`, with the values the owner chose on the variations' panels
- The **Presets** section of `.design/content-map.md`

## Steps

Copy these into the todo list before you start.

1. Read the existing `DESIGN.md` if there is one. Keep what still holds and say what is retired.
2. Extract the rules from the converged design: colour, type, spacing, layout, components, motion, scrolling. Copy the content map's **Presets** into a Presets section (see Page presets in the **design-mode** skill) and write the rule for each that is on: `section-pager`, every page uses the **motion** skill's Section Pager between sections; `full-screen-sections`, every home or landing section fills at least one screen (`min-height: 100svh`) with its content centred; `page-scroll`, every page is wrapped in `PageScroll`. For a preset that is off, write that it is off and the owner's words. For scrolling, write that every inner region that scrolls is the **scrolling** skill's `Scroll` component and nothing else, then start from that skill's standard and record only where the project differs.
3. Write `.design/params.json`: every value that is tuned by feel or shared between surfaces (colours, type scale, spacing steps, the section move's duration and curve, each chosen part's props), seeded from the converged pages and the values in `picks.md`, with the presets. It is the single home of those values: `DESIGN.md` cites the file and names its keys instead of repeating the numbers, the build reads it (by import, or a token file generated from it on every build, never copied by hand), and stage 09 tunes it and nothing else. Give every other value (words, logos, legal texts) a single home too, and name it.
   Start from `references/params-template.json` beside this file and keep its key names, which the kit and the later stages read: `presets` (the content map's Presets, `"on"`/`"off"`); `color`, `type` (a fluid size is a triplet `[min px, vw, max px]`, built as `clamp(34px, 8.6vw, 112px)`), `space`; `pager` (`duration`, `ease`: pass them as `<TunedSectionPager {...params.pager} phoneBelow={params.space.phoneBelow} />`, which also takes a `pager.phone` override, so the panel starts from them and production ships them); `parts.<Name>` with each chosen part's props, `<Name>` the name the part is tuned under (`useTune("<Name>", …)`), so a panel tab and its key match; any group of the project's own values named for what it tunes (`loader`, `scene`). A value that differs on phones goes in that group's `phone` object, overriding the same key below the width `space.phoneBelow`; never a second key such as `countPhone`. `_untuned` lists, by dotted key (`"loader.hopSeconds"`) or group (`"loader"`), every value the agent chose that the owner has not felt, with where it came from; `_log` is the list of changes, each `{ date, stage, key, old, new, by: "owner" | "agent" | "delegated", words }`. Keys starting with `_` are notes, never read by the build. A value you add here for a **Left for build** item (loader timings, scroll-scene moments), which the owner has seen in no preview, goes in `_untuned` from the start.
4. Record what the built site does when a visitor's system asks for reduced motion, in a **Reduced motion** line of `DESIGN.md`: `follow` (the default: parts reduce or stop their motion) or `show` (the site keeps its motion), with the owner's words. Choose `show` only on the owner's words for this project (or its note in `owner/projects/`). Its home is `.design/kit/config.json` › `reducedMotion`, which the **component-sources** kit's production build reads; a site built another way puts the same switch in its own config and marks its production pages `<html data-dm-motion="show">` (or `"follow"`), which `environments.js --production` reads to decide whether to compare motion. With `show`, write that no essential motion may sit inside a CSS `@media (prefers-reduced-motion: reduce)` rule, which the switch does not reach.
5. Write what is not allowed, with the reason, taken from what the user rejected.
6. Write `DESIGN.md` at the project root. Open it with the table of homes, with `.design/params.json` first.

## Outputs

- `DESIGN.md`
- `.design/params.json`

## Best practices

Each of these comes from the run named beside it.

- **Give every kind of value one home, and name the file.** seoro-company-site: the rules file opens with a table: tokens in the global sheet, logos in one component, words in one content file, cases and posts in their own. The build followed it, and a later change to a question's wording was one edit.
- **Say what the old rules file loses.** seoro-company-site: the repository already had a rules file for an earlier design (paper canvas, hairline grid, "no pills", "no scroll snap"). The new file lists what is kept and what is retired, so nobody merges the two by accident. Tell the user in plain words that those rules belonged to the old site; they had not seen that file and asked what it was.
- **Write the forbidden list from what the user rejected.** seoro-company-site: each line of "what we do not do" carries the sentence the owner said when rejecting it.
