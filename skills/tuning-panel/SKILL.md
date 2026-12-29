---
name: tuning-panel
description: "Exposes live visual and motion controls from .design/params.json on a staging build so the owner can tune details by feel, then saves chosen values back to params.json and verifies the panel is stripped from production. Use for /tuning-panel or stage 09 of design-mode."
disable-model-invocation: true
---

# Tuning panel

Hands the owner live controls for details judged by feel and writes every chosen value back to `.design/params.json` — the single source of truth cited by `DESIGN.md` and read by the build. Apply **principle-build-disposable-tools** and **principle-one-source-of-parameters**.

## Inputs

- Staging build (stage 08) reading `.design/params.json`
- `.design/params.json` and `DESIGN.md`

## Steps

1. **Derive knobs from component sources — never from memory.**
   - Ensure every tunable detail is a key in `.design/params.json` read by the build.
   - For every parameterized component, run `node scripts/part-knobs.mjs <part source> --out .design/knobs/<Part>.json` to extract all options (numbers, booleans, colours, and motion/shape/direction enums — **always expose motion kinds before numeric sliders**).
   - Add plain owner-language labels, sensible ranges, `more: true` for secondary controls (keeping primary tabs <= ~8 sliders and tab names concise), and explicit reasons under `leftOut` for hidden props.
   - Store values under `params.parts.<Part>.<option>` and spread the full group (`<Part {...params.parts.Part} />`) so no knob goes unwired.
   - Verify `node scripts/part-knobs.mjs --check .design/knobs --params .design/params.json` exits `0` (also wire into project tests).

2. **Use the pack's own panel — never build a scratch UI.**
   - Kit sites: import `@design-mode/tune` (`useTune`, `<TunePanel />`, `<TunedSectionPager />`).
   - Non-kit sites (Next.js, Vite, plain JS): bundle the same panel via `node <component-sources>/kit/tune-standalone.mjs <project>/.design/tools/tune-panel.js --packages <folder>`. Curves must render as drawn preview cards, never raw text inputs.
   - Verify with `node scripts/check-panel.mjs <staging-url-or-file> --knobs .design/knobs` (`--always-on` if shown without `?tune`). Must exit `0` before sharing.

3. **Gate the panel strictly to staging (`?tune`).**
   - Kit sites: `--production --tune` activates the panel and storage only with `?tune` (playing full motion under `?tune` even in embedded browsers with OS reduced-motion on; `?tune&motion=reduced` previews reduced mode).
   - Non-kit sites: always explicitly define build flags (`"0"` or `"1"`, never unset env vars) and run `check-panel.mjs <built scripts> --production` in `postbuild` so leaked panel code fails the production build.

4. **Test every control yourself, then hand over.**
   - Toggle every choice, switch, and slider extreme in the browser (with pointer moving for hover/pointer knobs) to verify visible change without broken interactions.
   - Share the `?tune` link and let the owner tune by feel.

5. **Persist chosen values and clean `_untuned`.**
   - Write pasted/chosen values into `.design/params.json`, append `_log` entries (`{ date, stage, key, old, new, by, words }`), and remove owner-felt keys from `_untuned`. Reload staging to verify.
   - Record in `.design/state.json` (`09-tune.note`) whether panel code is removed before stage 11 or strictly flag-gated.
   - Propose cross-project preferences for `owner/taste.md` (or project-only values for `owner/projects/<project>.md`) via **Recording taste** in **design-mode**.

**If delegated (`09-tune`):** never tweak knobs by eye. Keep existing `.design/params.json` values unless owner records or `owner/taste.md` specify otherwise; leave `_untuned` intact (adding any untested stage 07/08 values) and list them in `09-tune.note` as awaiting the owner's tuning session. Skip recording taste.

## Outputs

- `.design/params.json` (updated values + `_log` + cleaned `_untuned`)
- `.design/knobs/<Part>.json` per tunable component
- Panel disposition recorded in `.design/state.json` (`09-tune.note`)

## Done when

- `part-knobs.mjs --check` and `check-panel.mjs` exit `0`, production check confirms zero leaked tuning panel code, all owner-tuned values live in `.design/params.json` and render identically on reload, and the owner approves at the stage 09 gate.
