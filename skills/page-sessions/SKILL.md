---
name: page-sessions
description: "Split a multi-page site across sessions: this session builds the shared parts, opens one session per page, then gathers, checks and shows the result. Use for /page-sessions, when converge or build reaches a multi-page site with many or large pages, or when the owner asks to work on pages in parallel."
disable-model-invocation: true
---

# Page sessions

> Status: v0, written 2026-12 at the owner's request after the first real run (seoro-company-site). It has not been run yet. Not in the video.

A multi-page site can be built faster by giving each page its own session. It goes wrong in two ways: each session invents its own header and styles, or two sessions edit the same file. This skill fixes the order and the ownership so neither happens. One session leads; it is the one the owner talks to.

## When to use it

- The site's shape in `.design/state.json` is `multi-page`, and
- the stage is converge (after the home page and one inner page are settled) or build, and
- there are more than about four pages, or each page is a large piece of work.

Otherwise build the pages in one session. Each session costs as much as a run of its own, and three small pages are cheaper and faster in one.

Say to the owner how many sessions you will open and why, before opening them.

## Inputs

- `.design/content-map.md` with the page list
- `DESIGN.md` (build) or the settled pages in `.design/converged/` (converge)
- The branch the run is on

## Steps

Copy these into the todo list before you start.

1. **Build the shared parts first, in this session.** Header, footer, styles and tokens, the page generator or layout, and the **scrolling** skill's Scroll component. Commit and push. No page session starts before this.
2. **Write the ownership table** in the stage's notes: each page, its session, its branch (`<run-branch>-<page>`), and the files it alone may edit. Shared files belong to this session only.
3. **Write one brief per page.** It stands alone, because the new session has nothing else: the repository and the run branch to start from; the page's rows from the content map with the owner's exact strings; what must never appear; the files it may edit and the rule that it edits nothing else; the path of this file and of the **design-mode** skill; the checks to run before it reports (the **layout-audit** scripts and the **scrolling** script, with no NOT-SCROLL line); that it pushes only to its own branch; that it never marks a stage approved and never asks the owner for approval; and that a needed change to a shared file is sent back to this session as a request, not made.
4. **Open the sessions**, one per page, in the same environment, each with its brief and its branch. Record each session's id in the ownership table.
5. **Answer requests for shared changes** as they come: make the change here, push, and tell every page session to merge it.
6. **Gather.** When a session reports, fetch its branch, read its diff, and reject any file outside its ownership. Merge into the run branch.
7. **Check the whole site** after the last merge: the project's checks, the **layout-audit** scripts and the **scrolling** script on every page, and links between pages.
8. **Show it at one address** and report to the owner: what each session did, what you decided, what you did not check. Approval is given here, in this session, by the owner.
9. **Close the sessions** once their branches are merged and the owner has seen the result.

## Outputs

- An ownership table in the stage's notes (`.design/converge.md` or `.design/build.md`)
- Every page merged into the run branch, checked as a whole

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
