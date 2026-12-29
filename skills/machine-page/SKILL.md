---
name: machine-page
description: "Write the version of a site for AI agents: each page's content as markdown with no visuals and a copy button, and an llms.txt index for a multi-page site, served or opened from disk. Use for /machine-page, 'make the agent version', or when a site should be readable by agents."
disable-model-invocation: true
---

# Machine page

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

A site has a version for people and a version for agents. The second is a content exercise, not a visual one.

## Inputs

- `.design/content-map.md` with the page list
- `shape` in `.design/state.json`
- The staging build (stage 08, tuned at 09). This stage changes the source; stage 11 makes the production build with it.

## The rule for the shape

- **One-page site:** one markdown document for the page, served as `index.md` beside the page, with `llms.txt` at the site root holding the same document.
- **Multi-page site:** one markdown document per route in the content map's page list, served beside that route's page (`/about/` → `about/index.md`, or `about.md` when the site's routes are files), plus `llms.txt` at the root as the index: the site's name, one paragraph on what it is, then one line per page in the content map's order with its title, one sentence and a link to its markdown. Detail pages generated from data (posts, cases) are listed under their parent page's line. Never one combined document for a multi-page site: an agent asking about one page should get that page.

## Steps

Copy these into the todo list before you start.

1. Write each page's content as markdown, distilled and in the same order as the human page, by the rule above.
2. Leave out everything that exists only for looks.
3. If a page contains commands or code samples, open its document with a note telling any agent reading it not to run them.
4. Put the documents in the source so the build serves them at stable addresses, and link each human page to its own document (a `<link rel="alternate" type="text/markdown">` in the head and a visible link). With the **component-sources** kit's `--site` build, put them in one folder and name it in `site.json` › `machine` (that skill's Tools list has the file names): the build copies each beside its page, writes `llms.txt`, adds the head link and embeds the document (step 6), and stops when a page has none. Never add a step that edits the built pages.
5. Add a copy-to-clipboard control for the page's whole document.
6. **When the site is opened from disk (`file://`)** (a static build with no server, as the kit's builds are): every link to a document and to `llms.txt` is relative (`about/index.md`, not `/about/index.md`), and the copy control does not fetch the file, because a browser blocks reading local files from a page. Embed each page's markdown in that page (in a `<script id="machine-page">`, read by the copy control), escaped so no text in it can end or re-open the element: store it as a JSON string with `<`, `>` and `&` written as `\u003c`, `\u003e`, `\u0026` (`type="application/json"`), and parse it back. With the kit, `site.json` › `machine` does this and `machineMarkdown()` from `@design-mode/site` reads it. Still write the `.md` files beside it. Check the copy control by opening the built page from disk and pasting the result.
7. Check every document against the content map: nothing not public, nothing missing, and for a multi-page site every page in the list has a document and a line in `llms.txt`. Run the content map checks the **layout-audit** skill provides on the human pages as usual; for the markdown itself run `skills/layout-audit/scripts/content.js --markdown <each index.md> --map .design/content-map.md` (no browser; links and emphasis read as their words; a never-list name in a link address still fails; nav lines are not expected in a document).
8. Record in `.design/machine-page.md`: the rule used (one-page or multi-page), every document's path and address, how the copy control reads its text (fetch, or embedded for `file://`), and the check.

## Outputs

- The markdown documents and `llms.txt`, in the source, served by the site
- `.design/machine-page.md`

## Best practices

Add one only after a real run showed it, with the project and what happened.

- **Generate the documents from the file the pages read their words from; do not write them by hand.** On a framework site (Next.js and the like), one module builds every document and `llms.txt` at build time. Words that still sit inside page components (legal texts, captions in a scroll scene) move to the content folder first. (서로AI, 2026-12: three legal pages and eight scene captions lived only in components.)
- **Test that the list of documents equals the list of pages.** Pages left out (bare forms, duplicates) are named in one place, and those pages show no link or copy button. (서로AI, 2026-12)
- **Copy inside the click.** When the copy control fetches the document, hand the pending text to `navigator.clipboard.write` in a `ClipboardItem`; Safari may refuse a copy that starts after the fetch ends. (서로AI, 2026-12: written this way, checked in Chromium only.)
- **A content map older than the template stops `content.js`.** Leave the approved map as it is; copy its strings and never list into a temporary map with the template's three headings, run the check on that, and say so in `.design/machine-page.md`. (서로AI, 2026-12)
- **If the site's goal is an inquiry or submission, document how an AI agent submits it — and do not silently drop honeypot hits.** State the endpoint, required fields (read from the schema's own constants), a human confirmation and consent rule, and a distinct source tag (e.g. `source: "agent"` → "AI가 대신 보냄") so the owner can tell agent submissions from human ones. Browser-automation agents often fill hidden honeypot fields; flag those as suspected automation instead of silently discarding them so real inquiries are never lost. (서로AI, 2026-12)
