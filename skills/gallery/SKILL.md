---
name: gallery
description: "Builds a disposable interactive gallery of desktop and phone variation covers so the owner can browse live pages, pin favourite sections, record notes, and export .design/pins.json. Use for /gallery, 'compare these drafts', or stage 05 of design-mode."
disable-model-invocation: true
---

# Gallery

Creates an interactive comparison gallery so the owner browses live variations at desktop and phone widths and pins favourite sections. Apply the **principle-build-disposable-tools** skill.

## Inputs

- `.design/variations/` (built pages + `rationale.md` with `| Role | Part | Say |` tables)

## Steps

1. **Generate the gallery** from the project root using the kit template:
   ```sh
   node <pack>/skills/component-sources/kit/gallery.mjs .design --shots
   ```
   - Produces `.design/gallery/index.html` with desktop (`dpr 1`) and phone (`dpr 2`, override with `--dpr <n>`) covers, variation names, and plain owner-language part summaries from `rationale.md` (fix any warning about missing plain `Say` / `보이는 말` columns before showing).
   - Clicking a cover opens the live variation HTML with `?back=<gallery>` so the kit's built-in back bar works without patching variation files.
   - Do not patch the generated HTML; fix `kit/gallery.mjs` if anything is missing so every run benefits.
2. **Keep cards clean and URL-persisted:**
   - Cards show cover, number, name, pin, full-size viewer, and folded notes/liked-part chips (auto-expanding when pinned).
   - Pins, notes, and liked parts persist in the URL hash (`#s=…`) so they survive reloads and round-trips even in embedded browsers that block `localStorage`. Re-seeding uses `--pins <file>` (or `--pins none`).
   - Keep `owner_words` and `section` in plain owner language; store technical provenance (`rests_on`, `why`, file paths) strictly in hidden machine fields of `.design/pins.json`.
3. **Quick check only (show fast):** open `.design/gallery/index.html` at `1440`, confirm all covers render with zero page errors, and inspect one screenshot. Full checks run in stage 06 on picked variations.
4. **Publish at one link** with relative variation files beside it (`gallery/index.html`, `gallery/covers/…`, `variations/<id>/index.html`) — never as a pasted screenshot sheet. If publishing is disallowed, record the local path in run notes and `.design/pins.json`.
5. **Collect pins & rationale:** wait for the owner to pin and paste exported JSON, ask what they liked in each pinned section if unclear, and write `.design/pins.json` with their exact words and liked parts.

## Outputs

- `.design/gallery/index.html` (+ `covers/`)
- `.design/pins.json` (pinned variation ids, `section`, `owner_words`, `parts_liked`)

## Done when

- All variations open cleanly from `.design/gallery/index.html` with working back navigation, the owner has pinned and exported their choices, and `.design/pins.json` records every pin with the owner's own words.
