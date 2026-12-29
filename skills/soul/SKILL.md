---
name: soul
description: "Collects all raw project sources into .design/raw/ and .design/soul.md verbatim, seeds .design/owner-words.md, interviews the owner via grill to resolve gaps and contradictions, runs the logo audit, and produces the single source of project truth. Use for /soul or stage 01 of design-mode."
disable-model-invocation: true
---

# Soul

Builds `.design/soul.md`, the single ground-truth record every later stage reads. Apply **principle-dump-dont-summarize** throughout: preserve raw material verbatim rather than paraphrasing it away.

## Inputs

- All available project material (notes, decks, transcripts, docs, existing site, repo, media files)
- The owner, for the structured interview

## Steps

### Pass 1 — Collect raw context

1. Ask the owner once in one concise list for all available sources — including non-obvious context (meeting notes, chat threads, pitch decks) and real media files the site may display (product screens, photos, videos, logos).
2. Copy every supplied file unchanged into `.design/raw/`.
3. Inspect what you can read directly: existing website, repository, docs, and prior recorded decisions.
4. Initialize `.design/soul.md` from `references/soul-template.md`:
   - Add one verbatim or near-verbatim section per source (do not merge or polish away wording).
   - Fill **Supplied files** (path, kind, pixel dimensions or duration) for every real client media asset.
   - Create `.design/owner-words.md` (copy unchanged if already provided; otherwise seed with every line the owner wrote or spoke, quoted verbatim by topic in chronological order with date/source tags).

### Pass 2 — Interview gaps & contradictions

5. Compare collected sources against `references/territory.md`, sorting topics into: answered, contradicted, and unanswered.
6. Run the **grill** skill on contradicted and unanswered items (recorded verbatim to `.design/raw/interview.md`). Clarify any ambiguous metric or statistic before it can reach a page.
7. Append the verbatim interview to `.design/soul.md` and copy each answer into `.design/owner-words.md` under its topic with the date.
8. Maintain the **Decisions** table: every point where the owner overrides a source or reverses an earlier decision (naming the earlier row and any exception scope). Keep adding to this table whenever new decisions arrive later in the run.

### Close

9. Tag provenance on every statement (source, owner's words, or inference — never state inference as fact).
10. Write the top index (what the project is, who it serves, where each topic lives), list open gaps honestly, and flag private/confidential material (personal data, contract terms, NDA info) so later stages keep it off public pages.
11. Run the **logo** skill and record its decision + `## Brand line` in `.design/soul.md`.
12. Ask whether `.design/soul.md` and `.design/raw/` belong in git (default: gitignore `.design/raw/`).
13. Read the index and open list back to the owner for confirmation at the stage 01 gate.

## Outputs

- `.design/soul.md` (with **Supplied files**, **Decisions**, and **Brand line**), `.design/raw/`, `.design/raw/interview.md`, `.design/owner-words.md`, and `.design/logo/kit/` (if created/completed)

## Done when

- All raw sources are preserved verbatim, contradictions/gaps are grilled or explicitly listed open, private data is flagged, the logo decision is recorded, and the owner confirms `.design/soul.md` at the stage 01 gate.
