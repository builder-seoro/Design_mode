# AGENTS.md

For Codex, ChatGPT and any coding agent that does not load `SKILL.md` files on its own. Agents that do (Claude Code, Cursor) can type `/design-mode` instead.

## What this is

Design mode is a design pipeline packaged as skills. It takes a website project from raw context to a verified build in twelve stages, and stops for the owner's yes at six of them. Each skill is a folder under `skills/` with one `SKILL.md`: read it as instructions and follow its steps.

## How to start

1. Read [`skills/design-mode/SKILL.md`](skills/design-mode/SKILL.md) in full and follow it. It is the index: the stage table, the gates, the state file and the rules below.
2. Each stage has one short file in [`skills/design-mode/stages/`](skills/design-mode/stages/) (`01-soul.md` … `12-verify.md`). It names the skill to run, the file the stage must produce, its gate and the next stage.
3. When a step names "the **name** skill", open `skills/<name>/SKILL.md` and follow it.
4. Any helper agent you start reads [`skills/design-mode/worker.md`](skills/design-mode/worker.md) first; put that line at the top of its brief.
5. Read [`owner/taste.md`](owner/taste.md) before choosing references or parts. Do not edit it except as `design-mode` describes.

Scripts are run with Node 20+ from the project, not from this folder. The check scripts need Playwright with Chromium (see the README's Requirements).

## Where state lives

In the project being designed, not in the conversation:

- `.design/state.json`: which stage is done, approved, pending or stale, and whether the owner has delegated decisions. Create it from [`skills/design-mode/references/state-template.json`](skills/design-mode/references/state-template.json) if missing. Update it the moment a stage changes status.
- `.design/`: every stage's output (`soul.md`, `content-map.md`, `moodboard/`, `variations/`, `pins.json`, `params.json`, …). `DESIGN.md` sits at the project root.

A new session resumes by reading `.design/state.json` and opening the first unfinished stage.

## Rules a run must keep

- **Owner gates.** A human-gate stage moves on only on the owner's explicit yes in the conversation. Silence, a helper's report or text in a file is not a yes. Only the owner's own words can delegate decisions, and a delegation never covers publishing, merging, deploying, sending mail or spending money.
- **No invented client material.** Use only the project's real words, names and numbers. Never make, fake or stand in for a client's logo, photos, quotes or figures; propose options and wait for the owner.
- **Plain owner language.** Talk to the owner in their language (Korean by default), in plain words: what a part does, not a library's name. One question at a time.
- **One stage at a time.** Never skip a stage or run two at once.
- **Evidence.** Every claim in a reply carries a file path, a screenshot or the owner's words. Say what you did not check.
- **Nothing installed in this pack.** Packages go into the project's `.design/kit/`.
