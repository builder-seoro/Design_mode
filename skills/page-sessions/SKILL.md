---
name: page-sessions
description: "Split a multi-page site across sessions working in local worktrees or folders: this session builds the shared parts, opens one session per page, answers their requests through files, then gathers, checks and shows the result. Needs no remote and no live messaging. Use for /page-sessions, in converge phase 6b or build when a multi-page site has many or large pages, or when the owner asks to work on pages in parallel."
disable-model-invocation: true
---

# Page sessions

> Status: v0, written 2026-12 at the owner's request after the first real run (seoro-company-site). It has not been run yet. Not in the video.

A multi-page site can be built faster by giving each page its own session. It goes wrong in two ways: each session invents its own header and styles, or two sessions edit the same file. This skill fixes the order and the ownership so neither happens. One session leads; it is the one the owner talks to.

It assumes nothing beyond one machine and a filesystem: no git remote, no push, and no way for sessions to message each other. Sessions share work through local git worktrees (or plain folders when the project has no git) and talk through one JSON file per page that the lead reads.

## When to use it

- The site's shape in `.design/state.json` is `multi-page`, and
- the stage is converge phase 6b (the home page and one inner page are settled; see the **converge** skill) or build, and
- there are more than about four pages, or each page is a large piece of work.

Otherwise build the pages in one session. Each session costs as much as a run of its own, and three small pages are cheaper and faster in one.

Say to the owner how many sessions you will open and why, before opening them.

When this environment cannot open another session, build every page in this one session, in the page list's order, and write in the stage artifact (`.design/converge.md` or `.design/build.md`) that page sessions were not available and the pages were built in one session.

## Inputs

- `.design/content-map.md` with the page list
- `DESIGN.md` and `.design/params.json` (build) or the settled pages and generator in `.design/converged/` (converge 6b)
- The run's working copy and branch

## The request file

Each page has `.design/sessions/<page>.json` in the lead's working copy. The page session writes only its own file there; the lead writes only the `answer` fields and `merged`. Write it whole each time (read, change, write), never append by hand.

```json
{
  "page": "<page name from the content map>",
  "workdir": "<absolute path of the page's worktree or folder>",
  "branch": "<run-branch>-<page>, or null without git",
  "owns": ["<paths this page alone may edit>"],
  "status": "working | waiting | ready | merged",
  "requests": [
    { "id": 1, "at": "<time>", "file": "<shared path>", "change": "<what>", "why": "<what the page needs>",
      "answer": null, "answered_at": null }
  ],
  "report": { "done": "<what was built>", "checks": "<commands and results>", "not_checked": "<what was not>" }
}
```

`waiting` means the page cannot go on until a request is answered. `ready` means the report is filled and the work is committed (or, without git, final in the folder).

## Steps

Copy these into the todo list before you start.

1. **Build the shared parts first, in this session.** Header, footer, styles and tokens (from `.design/params.json`), the page generator or layout, and the **scrolling** skill's Scroll component. Commit them on the run branch. No page session starts before this.
2. **Make one working copy per page.** With git: `git worktree add <dir>/<repo>-<page> -b <run-branch>-<page>` from the run branch, beside the repository, not inside it. Without git: copy the project folder to `<dir>/<project>-<page>` and record the copy's time in the request file; this session's copy stays the only source of shared files.
3. **Write the ownership table** in the stage's notes and create each `.design/sessions/<page>.json` with `status: "working"`, its `workdir`, `branch` and `owns`. Shared files belong to this session only.
4. **Write one brief per page.** It stands alone, because the new session has nothing else: its working copy (and that it works only there); the absolute path of its request file and the rule that this is the only file outside its working copy it may write; the page's rows from the content map with the owner's exact strings; what must never appear; the files it may edit and the rule that it edits nothing else; the path of this file and of the **design-mode** skill; the checks to run before it reports (the **layout-audit** scripts and the **scrolling** script, with no NOT-SCROLL line); that it never marks a stage approved and never asks the owner anything; that a needed change to a shared file is a request in its file, not an edit, and it works on other parts of the page (or sets `waiting`) until the answer appears; that before reporting it merges the run branch into its own (`git merge <run-branch>`, a local branch, no fetch) so the lead's answers are in; and that it reports by filling `report`, committing, and setting `ready`.
5. **Open the sessions**, one per page, in whatever way this environment allows (a separate agent session or terminal started in the page's working copy, or a subagent given the brief). Record how each was opened in the ownership table. If none can be opened, run the briefs yourself one after another, each in its own working copy, and say so; the ownership and request files still apply.
6. **Read the request files** whenever you return to the owner, after any session finishes a turn, and before gathering. For each open request: make the change on the run branch (or in this session's copy), commit it, and write `answer` (what changed, or why not) and `answered_at`. A page session picks the change up by merging the run branch; without git, write in `answer` the files to copy across.
7. **Gather.** For each page whose status is `ready`: read its diff against the run branch (`git diff <run-branch>...<run-branch>-<page>`), or without git compare its owned files with this copy; reject any change outside `owns`; merge or copy its owned files in; set `status: "merged"`.
8. **Check the whole site** after the last merge: the project's checks, the **layout-audit** scripts and the **scrolling** script on every page, and links between pages.
9. **Show it at one address** and report to the owner: what each session did, what you decided, what you did not check. Approval is given here, in this session, by the owner (or under a delegation, as Gates in the **design-mode** skill says).
10. **Close the sessions** once their pages are merged and the owner has seen the result: remove each worktree (`git worktree remove`) or folder copy, delete the page branches that are merged, and keep the request files in `.design/sessions/` as the record.

## Outputs

- An ownership table in the stage's notes (`.design/converge.md` or `.design/build.md`)
- `.design/sessions/<page>.json` for every page, ending `merged`
- Every page merged into the run branch, checked as a whole

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
