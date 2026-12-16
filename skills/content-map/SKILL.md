---
name: content-map
description: "Decide what a site says, in what order, and what it must never say, from the soul file. Use for /content-map, 'map the content', or before any visual work starts."
disable-model-invocation: true
---

# Content map

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run. The shape question in step 3 was added at the owner's request after that run and has not been run yet.

The step between context and design. The source video has no separate step for this. It is added here because a variation built on undecided content cannot be judged.

## Inputs

- `.design/soul.md`, with its **Supplied files** list

## Steps

Copy these into the todo list before you start.

1. List every claim, fact, number, name, and story in the soul file that a visitor could be shown.
2. For each one, decide: shown, shown in altered form, or not public. Give the reason for every `not public`.
3. Decide the site's shape with the owner, before any section is ordered. Ask one question: one page, or several pages (for example company, portfolio, blog)? Give your recommendation first, with the reason:
   - **One page** when there are few sections, one kind of visitor, one action you want from them, and little that will be added later.
   - **Several pages** when something keeps growing (posts, cases, portfolio), when a part needs its own link to send or to be found in search, or when different visitors come for different things.
   Record the answer and the page list in `.design/content-map.md` and as `"shape": "one-page" | "multi-page"` in `.design/state.json`. Every later stage reads it. Changing it later means coming back to this stage.
4. Group what is shown into sections and order them. For several pages, first assign each item to a page, then order the sections inside each page. For each section write the one thing a visitor should leave knowing.
5. State the page's motive plainly, near the top. A visitor should know why this exists before anything else.
6. For every number, record its source next to it. A number with no source is not shown.
7. Write `.design/content-map.md` from `references/content-map-template.md`: the shape and page list first, then a table: source item, page and section where it appears, public or not, reason. Keep the template's three fixed headings exactly as written there (or one of the Korean headings it lists): `## Pages` with its `| Page | Path |` table, `## Strings later stages must use (index)` (steps 8 and 9 fill it) and `## Must never appear`. `layout-audit`'s `content.js` finds them by those headings and refuses a map without them.
8. List the real strings later stages must use: names, headlines in the user's own words, section titles, and every short label and answer a page shows (step names, FAQ answers, button text). A string missing here gets invented in every variation.
9. Mark how each string came to be, so later stages and the owner can tell them apart:
   - the owner's words, quoted exactly;
   - **[composed]**: the owner handed the wording over ("정확한건 너가 알아서"). Write it from their points, and list every [composed] string at the end of the map for the owner to read before build;
   - **[superseded]**: the records say a line was changed later ("(나중에 바꿈)") but not to what. Ask the owner for the new line. Until they answer, use the latest recorded text and list it as open; never present the old line as settled. When the latest text is a removal that was itself reversed ("기업 소개 빼자 그냥" (나중에 바꿈)), the removal is not the latest word: keep the earlier thing on the map and list it as open. Read the order from the dates or source places in `.design/owner-words.md`;
   - **records silent**: nothing recorded. Leave it off the page rather than show placeholder words; a form field or button that must exist takes the plainest label and is listed as open.
   - **a typo in the owner's words** ("어디서는", "부담되요"): the map quotes it exactly. The page text corrects a clear typo only (spelling, not wording or tone); list both forms in the open list so the owner sees the change.

   Every index line carries its strings, quoted. A labelled line with no strings fails the content check as UNINDEXED; one that points to a section of the map ("FAQ: as in section 7") is still checked, from that section, with a note to copy them over. Copy the questions and answers into the index. A string named only to say it is not on a page takes `[not on page]` after it (`"클라이언트 A" [not on page]`), so the check never expects it there.

10. List every file of the client's own the pages need, section by section, in `.design/assets.md` from `references/assets-template.md`: kind (photo, screen, video, logo, illustration, document), ratio and size, status (`have: <path>` when the soul's **Supplied files** holds it, `missing`, or `derived allowed` where the **logo** skill's `[derived]` rule applies), whether launch needs it, and where the file goes. The pack never makes these files; a missing one is a slot on the page (`AssetSlot`), never a drawn, generated or borrowed stand-in. Ask the owner for every `missing` row in one message at the gate, and record the answer under **Asked for**.

## Outputs

- `.design/content-map.md`, starting with the site's shape and its page list
- `.design/assets.md`: every client file the pages need, with its status
- `"shape"` in `.design/state.json`
- later, from the section below: `.design/asset-proposals.md` and the asset board

## Proposals for empty slots

A missing file is a slot, never a stand-in. But an empty slot left with no idea of what goes there stalls the owner: they asked that the agent propose first and they decide or add their own idea ("이 비워져있는곳에 에셋들을 너가 먼저 어떤게 있으면 좋을지 제안하고 내가 판단하던가 새로운 의견을 추가해서 디테일을 잡는 걸 생각했어", 2026-12-14). This runs once the slots are on real pages: in the **design-mode** skill after converge (stage 06, before 07), and in the **detail-pass** skill when the owner points at an empty spot. Copy these into the todo list.

1. **Find every empty or unclear slot** on the pages: each `missing` row of `.design/assets.md`, each `AssetSlot` (`skills/layout-audit/scripts/assets.js` lists them), and each place the page stands in for a file without a row (a grey box, a blank frame, a letter in a logo box, a `[derived]` mark the owner may want to replace). Add a row to `assets.md` for any that lacks one. Group what the owner would decide once into one slot.
2. **Write two or three options per slot** in `.design/asset-proposals.md` from `references/asset-proposals-template.md`: what it shows (subject, composition, mood), why it fits the section (quote `.design/owner-words.md`, the soul, `owner/taste.md` and the project note), how to get it (`owner-files`, `owner-shoots`, `product-export`, `commission`, `handmade`, `derived`, or `stock` where a licensed picture is acceptable, and say where it is not), the size to supply, and a sketch: a plain SVG wireframe labelled 스케치. Make the options really different (a different source or a different idea), not three sizes of one. Then your pick and one reason.
3. **Never make the asset to propose it.** No generated picture, no fake product screen, no photo of a real person or place that is not theirs, no client name beyond what the site already shows, no outside numbers. The sketch shows layout and subject only.
4. **Link each row**: the **Proposal** cell of `assets.md` gets `[제안](asset-proposals.md#<id>) · 픽 <letter> · 대기`.
5. **Build the board**: `node skills/component-sources/kit/asset-board.mjs <project>/.design --shots` writes `.design/asset-board/index.html` with a 1440-wide screenshot of each slot in its page (outlined), the options as cards with their sketches, a "이걸로" button per option, a "다른 의견" box per slot and a copy button for the decisions. Open it in the `claude-app` profile of `skills/component-sources/scripts/environments.js` and at 390 wide before showing it. To show what each part already uses next to what it still waits for, `kit/part-assets.mjs <project>` builds the per-part asset gallery from the same files.
6. **Ask once**: show the board with the stage's gate (or in the detail-pass reply) and ask the owner to choose and paste the copied text back. Do not repeat the options in the chat; one line per slot with your pick is enough.
7. **Record the answer** as the template's "After the owner answers" says: `.design/asset-decisions.json`, the owner's words, the slot's `Status`, the row in `assets.md`. A `derived` pick may be made now; every other pick stays `missing`, and its chosen Shows and Size go into the swap list so the owner knows exactly what to shoot, export or order.

**If delegated:** write the proposals, your picks and the board, and mark every slot `제안만, 대표님 결정 대기`. Never mark a slot decided, never write `asset-decisions.json`, never make a `derived` option on your own pick. The rows stay `missing`, and the stage's `note` lists the slots waiting.

## Best practices

Each of these comes from the run named beside it.

- **A rewrite keeps what was settled.** seoro-company-site, replay test 2026-12-11: the nav's behaviour (full width, then a floating pill) was written in the first approved map and dropped from the rewrite, so a rerun from the current map never saw it. When rewriting, carry over every decision on structure, nav and behaviour, not only the copy.
- **When the positioning moves, rewrite the map; do not patch it.** seoro-company-site: the map was approved with five services and a company page. During convergence the business model and the audience changed, and for three days the map described a site that no longer existed. It was rewritten from the converged pages in one pass and re-approved. Use the **reposition** skill as soon as this starts.
- **List what must never appear, with the reason, as its own section.** seoro-company-site: external statistics, competitor price comparison, client operating figures, client screens and a client's name were each kept out by one line in that section through a hundred and fifty revisions of the page.
- **Record the exact strings the owner wrote.** seoro-company-site: three sets of agent-written lines for the opening section were rejected as unnatural, and the owner's own four lines were used. Headlines the owner dictated were then kept character for character, including where a line breaks.
