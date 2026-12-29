---
name: page-sessions
description: "Splits a multi-page site build across parallel per-page sessions using local git worktrees (or folder copies) and JSON request files while one lead session owns shared layout and merges. Use for /page-sessions in converge phase 6b or stage 08 build when a site has more than ~4 or large pages."
disable-model-invocation: true
---

# Page sessions

Parallelizes multi-page site work without style drift or merge conflicts: the lead session builds shared chrome/tokens and owns all merges; each page session edits only its owned paths in a local worktree and communicates shared-file requests through `.design/sessions/<page>.json`.

## When to use

- `shape` is `multi-page`, stage is converge 6b (after 6a settles) or stage 08 build, and the site has >4 or large pages. For smaller sites, build in one session.
- Tell the owner how many sessions you will open and why beforehand. If the harness cannot open parallel sessions/subagents, run the briefs sequentially in one session and record that in the stage artifact.

## Request file schema (`.design/sessions/<page>.json`)

Page sessions write only their own file; the lead writes `answer`, `answered_at`, and `status: "merged"`. Always rewrite whole JSON files atomically:

```json
{
  "page": "<page name>",
  "workdir": "<abs path>",
  "branch": "<run-branch>-<page> | null",
  "owns": ["<exclusive paths>"],
  "status": "working | waiting | ready | merged",
  "requests": [{ "id": 1, "at": "<iso>", "file": "<shared path>", "change": "<what>", "why": "<why>", "answer": null, "answered_at": null }],
  "report": { "done": "<summary>", "checks": "<commands & results>", "not_checked": "<gaps>" }
}
```

## Steps

1. **Build and commit shared foundations first (lead session):** header, footer, design tokens (from `.design/params.json`), layout/generator, and the **scrolling** skill's `Scroll` component. No page session starts before this commit.
2. **Create isolated working copies:** `git worktree add <dir>/<repo>-<page> -b <run-branch>-<page>` beside the repo (or plain folder copies without git).
3. **Write ownership table** in `.design/converge.md` / `.design/build.md` and initialize `.design/sessions/<page>.json` (`status: "working"`).
4. **Launch each page session with a standalone brief** containing: `Read <abs-path>/worker.md before anything else.`, its `workdir`, exclusive `owns` paths, absolute request-file path, exact content-map strings & never-appear rules, required checks (**layout-audit** + **scrolling**), and instructions to request shared edits via JSON (never edit shared files directly), merge `<run-branch>` locally before finishing, commit, fill `report`, and set `status: "ready"`.
5. **Service open requests (lead):** apply approved shared changes on `<run-branch>`, commit, and populate `answer` / `answered_at`.
6. **Gather & verify:** for each `ready` page, inspect `git diff <run-branch>...<run-branch>-<page>`, reject any edits outside `owns`, merge into `<run-branch>`, set `status: "merged"`, then run full site checks (`check-all.js`, **scrolling**, inter-page links).
7. **Report and clean up:** present the unified site at one address with each session's summary and gaps. After owner review, remove worktrees/merged branches while keeping `.design/sessions/*.json` as the audit trail.

## Outputs

- Ownership table in `.design/converge.md` or `.design/build.md`
- `.design/sessions/<page>.json` ending `"merged"`, with all pages verified together on `<run-branch>`

## Done when

- Every page's diff respects its `owns` boundary, all pages are merged cleanly into `<run-branch>`, whole-site checks pass, and temporary worktrees are removed.
