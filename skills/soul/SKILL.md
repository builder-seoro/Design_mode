---
name: soul
description: "Collect everything known about a project into one soul.md that every later design decision reads from, then interview the user to fill what the sources leave out. Use for /soul, 'build the soul file', or at the start of a design project."
disable-model-invocation: true
---

# Soul

> Status: draft v0. The steps come from the source video, with an interview step added. Best practices are added only after this skill has been run on a real project. Do not invent them.

One file that holds as much context as you can get. It is the source of truth for the project, and every later stage is only as good as this file. Apply the **principle-dump-dont-summarize** skill throughout.

It is built in two passes. First everything that already exists is collected unchanged. Then the user is interviewed about what the sources do not say.

## Inputs

- Whatever the user can point to: meeting recordings or transcripts, plans, decks, notes, a manifesto, existing pages, chat threads.
- The user, for the interview.

## Steps

Copy these into the todo list before you start.

**Pass 1: collect**

1. Ask the user for every source they have. Ask once, in one list, and include sources they may not think of as design input.
2. Put each source under `.design/raw/` unchanged.
3. Look up what you can find yourself: the existing site, the repository, earlier decisions written down in the project.
4. Start `.design/soul.md` from `references/soul-template.md`. Add one section per source, verbatim or near-verbatim, with the source named. Do not merge sources and do not tidy the wording.

**Pass 2: interview**

5. Walk the territory in `references/territory.md` against what the sources say. For each area, sort what you find into three lists: answered by a source, contradicted between sources, and not answered.
6. Run the **grill** skill on the second and third lists. Scope: this project, recorded to `.design/raw/interview.md`.
7. Add the interview to `.design/soul.md` as its own section, in the user's exact words, one entry per question.
8. Write the Decisions section: every point where the user's answer overrides a source, with the date, what the source said, and what holds now.

**Close**

9. Mark every statement's origin with the tags in the template: a source, the user's own words, or your inference. An inference is never written as a fact.
10. Write the index at the top: what the project is, who it is for, and which section answers which question.
11. List what is still open. An honest gap is better than a filled one.
12. Mark private material. Flag personal data, contract terms, and anything a third party said in confidence, so later stages can keep it out.
13. Run the **logo** skill. It finds out whether the project has a mark, decides with the user whether it needs one, and makes it if so. Its outcome goes into the Decisions section and the brand line like any other answer.
14. Ask the user whether `.design/soul.md` and `.design/raw/` belong in version control. Default to ignoring `.design/raw/`.
15. Read the index and the open list back to the user and ask them to confirm the file describes their project.

## Outputs

- `.design/soul.md`
- `.design/raw/` with the untouched sources
- `.design/raw/interview.md` with every interview round, verbatim
- `.design/logo/kit/`, when the logo skill made or completed one

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
