# Contributing

Thanks for helping. Design mode follows the open [Agent Skills](https://agentskills.io/specification) specification and is structured so one pack works across Claude Code, Codex, Cursor, Antigravity, and `AGENTS.md`-driven agents.

## How a skill is written

- One kebab-case folder per skill under `skills/`, with `SKILL.md` plus optional `scripts/`, `references/` (one level deep from `SKILL.md`), and `agents/openai.yaml`.
- **Frontmatter:** `name` (matches folder name), `description` (third-person, <= 1,024 chars, describing *what it does* and *when to use it*), and `disable-model-invocation: true` on every skill except `setup-design-mode`.
- **Codex parity:** every skill with `disable-model-invocation: true` must also include `agents/openai.yaml` with `policy: { allow_implicit_invocation: false }`, so Codex keeps it out of unrelated sessions while `$skill-name` and `/design-mode` can still invoke it.
- **Keep `SKILL.md` concise (progressive disclosure):** stay under 500 lines and 12 KB. Put core workflow, inputs, outputs, and clear **Done when** criteria in `SKILL.md`; move bulky CLI tables, templates, and detailed run notes to `references/*.md` (one level deep).
- **Generalize lessons from real runs:** add rules only after real-project evidence proves them, and write them for the class of task rather than overfitting to one client repository. Put detailed historical run notes in `references/run-notes.md`.
- Refer to another skill as `the **name** skill` (validated automatically).
- A pipeline stage is one thin file in `skills/design-mode/stages/` and one entry in `pipeline.json`. Update the stage tables in `skills/design-mode/SKILL.md` and `README.md` in the same PR.

## Words the owner sees

Keep skill instructions in plain English. Keep everything shown or spoken to the site's owner in plain words in the **owner's language**: what visitors see and feel, never library names, internal file paths, or jargon.

## What never goes in

- **No secrets:** tokens, API keys, `.env` files, or cookies.
- **No client material:** client logos, photos, private documents, unpublished copy, or personal project taste files (`owner/projects/<project>.md` stays local to the owner's own runs).
- **No redistributing restricted component code:** MIT + Commons Clause libraries (React Bits, Animate UI) are fetched into the target project at use time. Any new library must have its licence verified and dated in `skills/component-sources/references/sources.json`.
- **No installed packages in the pack:** never commit `node_modules` anywhere under `skills/`.

## Before a pull request

```sh
node scripts/validate.mjs
```

It must print `ok`. CI runs the same check: skill naming, size budgets, description length, `agents/openai.yaml` parity, skill & local `references/` links, `pipeline.json` / stage / state / README parity, manifest versions, and zero `node_modules` under `skills/`.
