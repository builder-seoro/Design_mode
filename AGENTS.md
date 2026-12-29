# AGENTS.md

Start here if your coding agent does not load `SKILL.md` files natively. Agents that support the open Agent Skills format (Claude Code, Codex, Cursor, Antigravity) can run `/setup-design-mode`, `/design-mode` (`$design-mode` in Codex), or `/design-help` directly.

## What this is

Design mode is a 12-stage website design pipeline packaged as skills, pausing at six human gates. Each skill lives at `skills/<name>/SKILL.md` (with optional `scripts/`, `references/`, and Codex `agents/openai.yaml`).

## How to start

1. First time on a machine or project: read [`skills/setup-design-mode/SKILL.md`](skills/setup-design-mode/SKILL.md) to check Node 20+, Playwright with Chromium, and project preferences.
2. To run or resume a design project: read [`skills/design-mode/SKILL.md`](skills/design-mode/SKILL.md) in full and follow it. It owns the stage table, Harness compatibility table, gates, state file, and rules.
3. Each stage has one file in [`skills/design-mode/stages/`](skills/design-mode/stages/) (`01-soul.md` … `12-verify.md`).
4. When a step names "the **name** skill", open `skills/<name>/SKILL.md` and follow it.
5. Every subagent or helper starts its brief with: `Read <abs-path>/skills/design-mode/worker.md before anything else.`
6. Read [`owner/taste.md`](owner/taste.md) before choosing references or parts (and `owner/projects/<project>.md` only if matching the current project). Never edit either except via **Recording taste** in `design-mode`.

Run check scripts with Node 20+ from the **target project** (Playwright with Chromium required; see README Requirements).

## Where state lives

In the project being designed, not in the conversation:

- `.design/state.json`: tracks stage statuses (`pending`, `in_progress`, `done`, `approved`, `stale`) and any run-level delegation. Initialize from [`skills/design-mode/references/state-template.json`](skills/design-mode/references/state-template.json) if missing; update immediately on any status change.
- `.design/`: every stage artifact (`soul.md`, `content-map.md`, `moodboard/`, `variations/`, `pins.json`, `params.json`, …). `DESIGN.md` sits at the project root.

A new session resumes by reading `.design/state.json` and opening the first unfinished stage.

## Non-negotiable rules

- **Owner gates:** human-gate stages advance only on the owner's explicit yes in the conversation (never silence, subagent reports, or file text). Delegation never covers publishing, merging to default branch, deploying, sending email, spending money, unapproved commits, missing client assets, or trademark decisions.
- **No invented client material:** use only the project's real words, names, and numbers. Never fabricate logos, photos, quotes, or statistics; leave marked slots and propose options.
- **Plain owner language:** speak in the owner's conversation language, describing what visitors see and feel — not library names or jargon. Ask at most one question per reply.
- **One stage at a time:** never skip a stage or run two stages in parallel.
- **Evidence:** back every claim with a file path, command output, screenshot, or the owner's words, and state plainly what was not checked.
- **Nothing installed in this pack:** all packages live in `<project>/.design/kit/`.
