---
name: soul
description: "Collect everything known about a project into one soul.md that every later design decision reads from. Use for /soul, 'build the soul file', or at the start of a design project."
disable-model-invocation: true
---

# Soul

> Status: draft v0. The steps come from the source video. Best practices are added only after this skill has been run on a real project. Do not invent them.

One file that holds as much context as you can get. It is the source of truth for the project. Apply the **principle-dump-dont-summarize** skill throughout.

## Inputs

- Whatever the user can point to: meeting recordings or transcripts, plans, decks, notes, a manifesto, existing pages, chat threads.

## Steps

Copy these into the todo list before you start.

1. Ask the user for every source they have. Ask once, in one list, and include sources they may not think of as design input.
2. Put each source under `.design/raw/` unchanged.
3. Write `.design/soul.md`: one section per source, verbatim or near-verbatim, with the source named. Do not merge sources and do not tidy the wording.
4. Add a short index at the top: what the project is, who it is for, and which section answers which question.
5. List what is missing. Name the questions the sources do not answer.
6. Mark private material. Flag personal data, contract terms, and anything a third party said in confidence, so later stages can keep it out.
7. Ask the user whether `.design/soul.md` and `.design/raw/` belong in version control. Default to ignoring `.design/raw/`.

## Outputs

- `.design/soul.md`
- `.design/raw/` with the untouched sources

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
