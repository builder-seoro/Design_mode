---
name: moodboard
description: "Gather visual references and read what they have in common, so a direction comes from examples and not adjectives. Use for /moodboard, 'analyze these references', or when the user shares sites or images they like."
disable-model-invocation: true
---

# Moodboard

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

The user does not need to know why they like a reference. Read the pattern for them. Apply the **principle-taste-from-references** skill.

## Inputs

- `.design/content-map.md`
- `owner/taste.md` at the root of this pack, and this project's note under `owner/projects/` if there is one. Another project's note is not read: its colours and props are not this project's.
- References from the user: image boards, screenshots, or URLs of sites they like.

## Steps

Copy these into the todo list before you start.

1. Ask for references if none were given. A handful is enough.
2. Save each one under `.design/moodboard/`. For a URL, capture screenshots of the whole page at desktop and phone widths.
3. Describe each reference on its own: layout, type, colour, density, imagery, motion.
4. Name what the references share. This is the direction.
5. Name what only one reference does and whether it is worth keeping.
6. Write `.design/moodboard/analysis.md` with the shared direction first, then one short entry per reference.
7. Run the shortlist part of the **component-sources** skill: candidates for each role from the catalog, each tied to what the owner asked for, written to `.design/components/picks.md`, and a board that shows them live. Show the board with the analysis; the owner approves both at this gate.

## Outputs

- `.design/moodboard/` with the saved references
- `.design/moodboard/analysis.md`
- `.design/components/picks.md` and its board

## Best practices

Each of these comes from the run named beside it.

- **Take a pattern from each reference, never one reference whole.** seoro-company-site: the owner brought four sites and said not to follow any one of them completely. The reading that survived was two sentences about motion and a dot that guides the page, not a layout.
