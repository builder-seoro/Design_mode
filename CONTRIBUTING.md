# Contributing

Thanks for helping. Design mode is a set of skills: plain Markdown instructions an agent follows. Most changes are edits to a `SKILL.md`.

## How a skill is written

- One folder per skill under `skills/`, kebab-case, with one `SKILL.md`. Scripts go in `scripts/`, templates and data in `references/`.
- Frontmatter has `name` (the folder name), `description` (what it does, then "Use for /<name>, …" saying when) and `disable-model-invocation: true`. Nothing loads unless someone types its name or another skill names it.
- The body follows the same order as the other skills: a status line, **Inputs**, **Steps** (numbered, short, each one something the agent can do and check), **Outputs**, **Best practices**.
- Refer to another skill as "the **name** skill". The validator checks that every such name exists.
- A stage of the pipeline is one thin file in `skills/design-mode/stages/` and one entry in `pipeline.json`. Change the stage table in `skills/design-mode/SKILL.md` and `README.md` in the same change.

## Best practices come from real runs

A line goes under **Best practices** only after the skill was run on a real project and that run showed it. Write what happened, where and when (the project, the date, the owner's words if they gave the reason), then the rule. A guess, a nice-to-have or advice from elsewhere goes in an issue, not in the skill.

## Words the owner sees

Whatever the agent shows or says to the site's owner stays in plain words in the owner's language (Korean in the existing runs): what a part does, not the library it came from, no file names or jargon. Keep the instructions themselves in plain English.

## What never goes in

- No secrets: tokens, keys, `.env` files, cookies.
- No client material: a client's logos, photos, private documents, screenshots that show them, or their unpublished words. Project-only values belong in the owner's own `owner/projects/<project>.md`, not in a skill.
- No third-party code whose licence forbids redistributing it (React Bits, Animate UI): those parts are fetched into the project at use. A new source needs its licence read and dated in `skills/component-sources/references/sources.json`.
- No installed packages: nothing under `skills/` may hold a `node_modules`.

## Before a pull request

```sh
node scripts/validate.mjs
```

It must print `ok`. It checks skill names and frontmatter, skill references, that `pipeline.json`, the stage files, the state template, the `design-mode` table and the README table agree, the human-gate count, the manifests, and that nothing is installed in the pack. CI runs the same check.

Keep a pull request to one topic and say which real run, if any, the change comes from.
