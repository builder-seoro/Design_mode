---
name: setup-design-mode
description: "First-time setup and environment check for Design mode. Verifies Node 20+, Playwright with Chromium, preferred language, owner taste defaults, and project initialization. Use for /setup-design-mode, 'set up design mode', or before running /design-mode on a new machine or repository."
---

# Setup Design mode

Run once on a new machine or project so `/design-mode` runs smoothly from stage 01 to 12 without environment surprises.

## Steps

1. **Locate the Design mode pack & check the runtime.**
   - Locate the full pack directory (`../..` when running from a cloned repo, `~/.design-mode`, or `~/Design_mode`). If only this standalone skill is loaded and the full pack (`skills/`, `owner/`, `library/`) is not yet on disk, offer to clone `https://github.com/builder-seoro/Design_mode.git` into `~/.design-mode` (`git clone --single-branch --depth 1 https://github.com/builder-seoro/Design_mode.git ~/.design-mode`).
   - Run `node -v` and confirm Node.js 20+. If older or missing, tell the user how to upgrade before continuing.
   - Check for Playwright and Chromium (in the project's `node_modules`, `.design/kit/node_modules`, or `NODE_PATH`).
   - Check `ffmpeg -version` (optional — only needed to turn reference recordings into contact sheets in **moodboard**).
   - Report what is ready and what is missing in a short table. If Playwright is missing, offer the exact install command (`npm i -D playwright && npx playwright install chromium` in the project, or a scratch folder via `NODE_PATH`) — never install packages inside the Design mode pack itself.

2. **Check owner preferences (one short question).**
   - Ask the user in their language:
     1. **Language & preview style:** keep conversation language as default, and confirm whether they want the three landing-page presets (`page-scroll`, `section-pager`, `full-screen-sections`) on by default.
     2. **Owner taste file:** explain that `owner/taste.md` holds cross-project preferences; ask if they want to keep the defaults or note any immediate dislikes before starting.

3. **Initialize project config (only if inside a website project).**
   - If the working directory is a project repository and `.design/kit/config.json` does not exist yet, offer to create `.design/kit/config.json` with their chosen `lang`, `locale`, and `reducedMotion: "follow"`.
   - Do **not** start stage 01 or create `.design/state.json` automatically unless the user asks — let them run `/design-mode` when ready.

4. **Hand off the exact next prompt.**
   - Show the one-line command to start: `/design-mode` (or `$design-mode` in Codex), plus `/design-help` if they ever want to pick a single skill.

## Done when

- Node 20+ and Playwright/Chromium status are verified with actual command output.
- The user knows whether anything needs installing and has the exact next command to start `/design-mode`.
