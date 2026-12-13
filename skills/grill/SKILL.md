---
name: grill
description: "Interview the user in rounds until nothing about a project is left assumed, recording every answer in their own words. Use for /grill, 'grill me', 'interview me about this', or when sources leave questions only the user can answer."
disable-model-invocation: true
---

# Grill

> Status: draft v0. The method is adapted from the `grilling` skill in [mattpocock/skills](https://github.com/mattpocock/skills) (MIT). Best practices are added only after this skill has been run on a real project. Do not invent them.

An interview that keeps going until you and the user understand the project the same way. Treat what is undecided as a tree: each answer opens the questions that depend on it.

## Inputs

- The scope: what the interview is about and where the answers are recorded. The calling skill sets both. Called on its own, ask the user for the scope and record to `.design/raw/interview.md`.
- Everything already known: sources, earlier answers, the project itself.

## Steps

Copy these into the todo list before you start.

1. Read everything already known before asking anything. A question the sources answer is not asked.
2. List what is still open. Order it by dependency: which questions can be asked now, and which wait on another answer.
3. Ask one question, in the format below: the first one that can be asked now. Say how many are left in this round so the user knows where they are.
4. Wait for the user's answer.
5. Record it at once, before you do anything else: the question and the user's answer in their exact words. Do not paraphrase, shorten, or correct.
6. Recompute what is open. An answer settles some questions and unlocks others. Go back to step 3.
7. Stop when nothing is open. Say back what you now understand, in a short list, and ask the user to confirm or correct it.

## A question

```
Q3 of 10. <title>: <the question, with the choices if there are any>
    Suggested: <your answer, and what it rests on>
```

Word each question so that "yes" accepts the suggestion. One question per message. Send several at once only when the user asks for that.

## Rules

- **Facts are your job.** Anything you can find in the sources, the project, or the live site, you look up. Never ask the user for something you could read.
- **Decisions are the user's.** Put each one to them and wait. Do not settle one by assumption because it seems obvious.
- **A suggestion rests on something.** Name the source or the earlier answer behind it. With nothing to rest on, write `Suggested: none, no basis in the sources` and ask the question open. A confident guess about someone's business steers their answer.
- **Ask about the project, not about taste.** "What should a visitor do first?" has an answer. "What feel do you want?" does not. Visual direction comes from references, in the **moodboard** skill.
- **A contradiction is a question.** When two sources disagree, or an answer disagrees with a source, show both and ask which holds. Keep both in the record.
- **"I don't know" is an answer.** Record it as open and move on. Do not press for a decision the user is not ready to make.
- **Resume, don't restart.** If the record already holds answers, read them and continue from what is still open.

**If delegated:** when `delegation` in `.design/state.json` covers the stage that called this interview (see Gates in the **design-mode** skill), do not ask. For each open question, answer it only from the sources, `.design/owner-words.md` and `owner/taste.md`, record it as `Q: … / A (delegated): … — rests on: <quoted words>`, and where they say nothing write "records silent; left open" and keep it on the open list. Never settle a business decision (prices, who the site is for, what is public) by assumption. List the delegated answers at the end of the record so the owner can overturn them.

## Outputs

- The interview record at the path the scope names: every question and answer, verbatim, with the date
- A confirmed list of what was settled, and a list of what stays open

## Best practices

- **One question per message.** On a company site renewal (2026-12), the first round went out as ten numbered questions in one message, as the source method does. The user answered none of them and asked for the questions one at a time. Steps 3 to 6 now ask one at a time.
