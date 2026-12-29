---
name: design-help
description: "Guides users through Design mode setup, starting or resuming /design-mode, picking the right standalone skill for a situation, or unblocking a stalled run. Use for /design-help or when the user asks how Design mode works or which skill to run."
disable-model-invocation: true
---

# Design mode help

Answer the user's question about Design mode concisely in their language, give them a ready-to-send prompt, and point to the file that owns the details.

**Rule:** for a help question ("how do I…", "which skill…"), answer and stop — do not start a pipeline stage or edit project files. If the user actually asks for design work ("use design mode to build my landing page"), read `../design-mode/SKILL.md` and run under it instead.

## Route the question

Infer what the user needs from their message. If unclear, ask one short multiple-choice question with these five options:

1. **Get set up** — install & check Playwright/Node (`/setup-design-mode`).
2. **Start or resume a full site** — run `/design-mode` (reads `.design/state.json` and runs stages 01–12 in order, pausing at 6 owner gates).
3. **Pick one standalone skill** — match their situation from the table below.
4. **Fix a stalled or drifted run** — see Troubleshooting below.
5. **Customize taste & presets** — edit `owner/taste.md` (cross-project) or `owner/projects/<project>.md` (one project).

## Pick a skill

Default answer for a full site is `/design-mode` — once started, it pulls in every pipeline skill, side skill, and principle automatically. Name a standalone skill when the user wants just one job:

| Situation | Skill | Example prompt |
|---|---|---|
| First-time environment & language setup | `/setup-design-mode` | `/setup-design-mode` |
| Start or resume a 12-stage website run | `/design-mode` | `/design-mode Build the landing page for Acme` |
| Fix one visual or feel spot on an existing page | `/detail-pass` | `/detail-pass The hero button feels cramped on mobile` |
| Explore 6–8 versions of a single component in context | `/part-variations` | `/part-variations Show 6 versions of the pricing section` |
| Measure references (layout + motion timings/curves) | `/moodboard` | `/moodboard Analyze these 3 reference sites: …` |
| Compare full-page drafts and pin favorites | `/gallery` | `/gallery Build the comparison gallery for .design/variations` |
| Run automated layout, contrast, link & motion checks | `/layout-audit` | `/layout-audit Check http://localhost:3000` |
| Fine-tune spacing, colours, or motion live with sliders | `/tuning-panel` | `/tuning-panel Add live tuning controls for the hero` |
| Add AI-readable `/index.md` & `llms.txt` to a site | `/machine-page` | `/machine-page Generate machine pages and llms.txt` |
| Audit branch, deploy target & live data before building | `/ground-check` | `/ground-check Verify where this repo deploys` |
| Check a finished site on desktop & phone with evidence | `/verify` | `/verify Verify the production build at https://…` |
| Change target audience or offer mid-project | `/reposition` | `/reposition We now target enterprise teams instead of solo founders` |
| Create or refine a brand mark & favicon kit | `/logo` | `/logo Help me design a clean wordmark and icon` |

Read the recommended skill's `SKILL.md` before quoting specifics from it.

## Troubleshooting

- **Run stopped mid-stage or in a previous chat:** start `/design-mode` in a fresh chat — it reads `.design/state.json` and resumes the first incomplete stage.
- **Checks fail with exit 2 (missing Playwright):** run `npm i -D playwright && npx playwright install chromium` in the project (or point `NODE_PATH` at an existing Playwright install). Never install packages inside the Design mode pack.
- **Check suite timed out:** completed per-script logs are saved incrementally in the `--out` directory; inspect them and re-run only the slow script or pass `--quick`.
- **Using Codex, Cursor, or Antigravity:** see the **Harness** table in `../design-mode/SKILL.md` (in Codex, invoke skills with `$design-mode`).

## Done when

- The user's question is answered plainly with the exact command or prompt to run next, without triggering unintended side effects.
