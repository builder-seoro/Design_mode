---
name: machine-page
description: "Creates the AI-agent-readable version of a website: distilled markdown per route, root llms.txt index, alternate links, copy-to-clipboard controls, and AI inquiry/submission guidance when applicable. Use for /machine-page or stage 10 of design-mode."
disable-model-invocation: true
---

# Machine page

Creates the plain-text/markdown counterpart of every human page plus `llms.txt` so AI assistants and agents read and interact with the site accurately. This is a content and integration step on the source codebase; stage 11 builds it into production.

## Inputs

- `.design/content-map.md`, `shape` in `.design/state.json`, and the tuned stage 08/09 codebase

## Shape rules

- **One-page site:** one `index.md` beside the page, and `llms.txt` at site root with the same content.
- **Multi-page site:** one markdown document per route (`/about/` → `about/index.md`, or `about.md` for file-style routes), plus root `llms.txt` indexing site name, one-paragraph summary, and one line per route in content-map order (detail pages listed under their parent). Never collapse a multi-page site into one giant file.

## Steps

1. **Generate from the same content source as human pages** — avoid hand-maintaining duplicate prose. Move any copy trapped inside page components (legal pages, scene captions) into shared content modules first so one build module outputs every markdown route and `llms.txt`.
2. **Distill content cleanly:** keep the same section order as the human page, omit purely decorative elements, and prepend a warning not to execute code/commands if a page includes sample snippets.
3. **Document agent actions when the site takes inquiries or submissions:**
   - State the exact API endpoint, required fields (derived from schema constants), human confirmation/consent rules, and a distinct source tag (e.g., `source: "agent"`).
   - Never silently drop honeypot hits — browser-automation agents often fill hidden fields; flag suspected automation instead so genuine inquiries are never lost.
4. **Wire links and copy controls in source (never post-patch built HTML):**
   - Add `<link rel="alternate" type="text/markdown" href="…">` in `<head>` plus a visible link and copy-to-clipboard button on every covered route.
   - Start clipboard writes inside the click gesture (`navigator.clipboard.write` with a `ClipboardItem` promise when fetching) so Safari allows it.
   - **Static `file://` builds:** use relative links (`about/index.md`), embed JSON-escaped markdown (`<`, `>`, `&` → `\u003c`, `\u003e`, `\u0026`) in `<script type="application/json" id="machine-page">`, and read via `machineMarkdown()` (`@design-mode/site` handles this automatically when `site.json` › `machine` is set).
5. **Verify coverage and content parity:**
   - Assert via test that every public route has a matching markdown doc (naming excluded bare-form/duplicate routes in one list with no link/copy button shown there).
   - Run `skills/layout-audit/scripts/content.js --markdown <each .md> --map .design/content-map.md` (zero `MISSING` or `NEVER`; if an older content map lacks template headings, test against a temporary normalized map and note it).
   - Test copy-to-clipboard output byte-for-byte against the served markdown (including from disk for `file://` builds).
6. **Write `.design/machine-page.md`:** shape rule used, route-to-markdown table, copy mechanism, and check output.

## Outputs

- Markdown routes, `llms.txt`, `<link rel="alternate">`, and copy controls in source
- `.design/machine-page.md`

## Done when

- Every public route serves a verified markdown counterpart linked from `<head>` and `llms.txt`, `content.js --markdown` exits `0`, copy buttons return exact markdown, and `.design/machine-page.md` is written.
