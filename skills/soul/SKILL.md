---
name: soul
description: "Collect everything known about a project into one soul.md that every later design decision reads from, then interview the user to fill what the sources leave out. Use for /soul, 'build the soul file', or at the start of a design project."
disable-model-invocation: true
---

# Soul

> Status: draft v0. The steps come from the source video, with an interview step added. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

One file that holds as much context as you can get. It is the source of truth for the project, and every later stage is only as good as this file. Apply the **principle-dump-dont-summarize** skill throughout.

It is built in two passes. First everything that already exists is collected unchanged. Then the user is interviewed about what the sources do not say.

## Inputs

- Whatever the user can point to: meeting recordings or transcripts, plans, decks, notes, a manifesto, existing pages, chat threads.
- The user, for the interview.

## Steps

Copy these into the todo list before you start.

**Pass 1: collect**

1. Ask the user for every source they have. Ask once, in one list, and include sources they may not think of as design input, and the files the pages will show (product screens, photos, video).
2. Put each source under `.design/raw/` unchanged.
3. Look up what you can find yourself: the existing site, the repository, earlier decisions written down in the project.
4. Start `.design/soul.md` from `references/soul-template.md`. Add one section per source, verbatim or near-verbatim, with the source named. Do not merge sources and do not tidy the wording. Fill its **Supplied files** table: every file the owner supplied that could appear on a page (screens, photos, videos, logos, art, documents), with path, kind and pixel size or length. The content map marks these `have`; the pack never makes such files itself. Create `.design/owner-words.md` too. If the owner supplied one (a file of their words from earlier runs), copy it unchanged and add to it; otherwise seed it from the supplied files: every line the owner said or wrote, quoted exactly, grouped by topic, each with its date and source (or its place in the source when undated). Add the interview's answers to it in step 7.

**Pass 2: interview**

5. Walk the territory in `references/territory.md` against what the sources say. For each area, sort what you find into three lists: answered by a source, contradicted between sources, and not answered.
6. Run the **grill** skill on the second and third lists. Scope: this project, recorded to `.design/raw/interview.md`.
7. Add the interview to `.design/soul.md` as its own section, in the user's exact words, one entry per question, and add each answer to `.design/owner-words.md` under its topic with the date.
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
- **Supplied files** in `.design/soul.md`: the owner's files that could appear on a page, with path, kind and size
- `.design/raw/interview.md` with every interview round, verbatim
- `.design/owner-words.md`: every line the owner said or wrote, quoted exactly, by topic, with date and source
- `.design/logo/kit/`, when the logo skill made or completed one

## Best practices

Each of these comes from the run named beside it.

- **Keep writing Decisions after the gate.** seoro-company-site: the soul file was approved on day two, and thirteen more decisions (business model, who the site speaks to, prices, what a free diagnosis is, what happens to customer data) arrived during convergence. Each went into the Decisions table the day it was said, with the user's words. Without that the later stages would have had only a chat log.
- **A decision that reverses an earlier one names it.** seoro-company-site: "terms are never defined on the page", "no comparison with other developers" and "the representative's name is not shown" were each reversed later, in one place and for one reason. The row says what held before and where the exception applies, so the old rule still governs everywhere else.
- **Ask what a number means before it reaches a page.** seoro-company-site: a survey figure was written three ways across the sources (share satisfied, rise in satisfaction). The agent flagged the difference twice; the owner fixed the wording once and it was recorded as fixed. Later stages stopped reopening it.
