---
name: grill
description: "Interviews the user one question at a time until project facts, contradictions, and open decisions are settled, recording every answer verbatim. Adapted from mattpocock/skills. Use for /grill, 'interview me', or during stage 01 soul."
disable-model-invocation: true
---

# Grill

Runs a focused, dependency-ordered interview until you and the owner share the exact same understanding. Adapted from `grilling` in [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).

## Inputs

- Scope and destination file (set by caller; standalone default: ask scope and write to `.design/raw/interview.md`)
- All existing sources, prior answers, and repo/site facts

## Steps

1. **Read everything already available first** — never ask the owner for facts you can read in sources, repo, or live site. Resume from existing answers if the record already exists.
2. **Build a dependency-ordered open list** of unanswered questions and contradictions across sources.
3. **Ask one question per message** (only batch multiple if the user explicitly asks), formatted so `"yes"` accepts the grounded suggestion:
   ```text
   Q3 of 10. <title>: <question + concrete choices if any>
       Suggested: <answer + exact source it rests on, or "none, no basis in sources">
   ```
4. **Wait and record verbatim immediately** — write the question and the owner's exact words without paraphrasing, shortening, or polishing.
5. **Recompute the open list** (each answer settles or unlocks downstream questions) and repeat step 3 until nothing remains open.
6. **Confirm understanding:** read back a short summary of settled decisions and open items for owner confirmation.

## Rules

- **Facts are yours; business decisions are the owner's.** Never assume pricing, audience, or public/private boundaries.
- **Ground every suggestion.** Without source evidence, write `Suggested: none, no basis in sources` so you do not steer business decisions.
- **Interview facts and goals, not visual taste** (taste comes from references in **moodboard**).
- **Surface contradictions directly** (quote both sides and keep both in the record).
- **Accept "I don't know"** — mark it open and move on without pushing.

**If delegated:** do not ask interactively. Answer each open item strictly from sources, `.design/owner-words.md`, and `owner/taste.md` (`Q: … / A (delegated): … — rests on: <quote>`), leave unsupported business decisions `"records silent; left open"`, and list all delegated answers at the end for owner review.

## Outputs

- Verbatim Q&A record with dates at the scoped path (`.design/raw/interview.md`), plus settled vs. open summary

## Done when

- Every contradiction and dependency-ordered question is either answered verbatim by the owner or explicitly listed open, and the owner confirms the summary.
