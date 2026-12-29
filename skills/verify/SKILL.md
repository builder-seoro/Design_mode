---
name: verify
description: "Verifies the production build named in .design/release.md across real desktop and phone viewports, automated layout/contrast/scrolling/environment/content/asset checks, interactive controls, and agent markdown endpoints, recording evidence in .design/verify.md. Use for /verify or stage 12 of design-mode."
disable-model-invocation: true
---

# Verify

Verifies the exact production build from stage 11 on real desktop and mobile viewports with reproducible evidence. Fix any failure in source, rebuild through stage 11, and re-verify — never patch built artifacts.

## Inputs

- Production build named in `.design/release.md` (not staging)
- `.design/params.json`, `DESIGN.md`, `.design/content-map.md`, `.design/assets.md`, `.design/machine-page.md`

## Steps

1. **Confirm build identity & project checks:** run lint, typecheck, tests, and build; verify the inspected build matches `.design/release.md`'s commit (or recomputed greenfield source SHA-256) and includes stages 09 and 10.
2. **Capture and inspect screenshots across every route:** run `skills/layout-audit/scripts/shots.js --out .design/verify/shots <pages…>` (`1440×900` and `390×844`, viewport-by-viewport — never `fullPage`) and visually inspect every shot.
3. **Exercise interactive flows:** click links, menus, modals, forms (confirm real submission receiver or honest offline/demo notice — never fake success), keyboard navigation, focus visibility, and reduced-motion behaviour (`follow` or `show` per `DESIGN.md`). Confirm zero tuning panel is reachable.
4. **Run the full automated check suite:**
   - `skills/layout-audit/scripts/check-all.js --production --out .design/verify/checks <pages…>` (covers `layout`, `stray-lines`, `interactions`, `contrast`, `content`, `assets`, `scrollers`, `environments`, plus `sections` & `flick` on homes).
   - Verify zero `LOW` contrast, zero `NOT-SCROLL`/`NESTED`/`LEAKS`, zero `COVERED`, zero `SHORT` (if `full-screen-sections` on), `environments.js --production` prints `SAME`, and `.design/verify/checks/assets.txt` has zero `UNMAPPED`, zero `LABEL`, and zero missing `required` assets (unless explicitly noted under delegation in stage 11).
   - Verify every **Left for build** item from `.design/build.md` is built or has a documented reason.
5. **Verify the agent version (stage 10):** confirm every markdown route and `llms.txt` opens cleanly, copy-to-clipboard buttons return exact markdown (including from disk for `file://`), and `skills/layout-audit/scripts/content.js --markdown <each .md> --map .design/content-map.md` exits `0`.
6. **Write `.design/verify.md`:** every check run, exact command, pass/fail result, evidence paths (screenshots & raw logs), anything not checked, and the carried-over **Swap list** for pending non-blocking assets.

## Outputs

- `.design/verify.md`
- `.design/verify/shots/` and `.design/verify/checks/`

## Done when

- Build identity matches `.design/release.md`, all project tests and `check-all.js --production` pass, desktop & phone screenshots are inspected, machine pages verify cleanly, and `.design/verify.md` records evidence and gaps plainly.
