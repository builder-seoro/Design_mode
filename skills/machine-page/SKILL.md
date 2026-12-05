---
name: machine-page
description: "Write a version of a page for AI agents: the same content as markdown, with no visuals and a copy button. Use for /machine-page, 'make the agent version', or when a site should be readable by agents."
disable-model-invocation: true
---

# Machine page

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

A site has a version for people and a version for agents. The second is a content exercise, not a visual one.

## Inputs

- `.design/content-map.md`
- The real build

## Steps

Copy these into the todo list before you start.

1. Write the page's content as one markdown document, distilled and in the same order as the human page.
2. Leave out everything that exists only for looks.
3. If the page contains commands or code samples, open with a note telling any agent reading it not to run them.
4. Serve it at a stable address and link it from the human page.
5. Add a copy-to-clipboard control for the whole document.
6. Check it against the content map: nothing not public, nothing missing.
7. Record the address and the check in `.design/machine-page.md`.

## Outputs

- The markdown version, served by the site
- `.design/machine-page.md`

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
