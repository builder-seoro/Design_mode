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
3. Ask one round: every question that can be asked now, numbered, in the format below. A question that depends on an answer still open in this round waits for a later round.
4. Wait for the user's answers.
5. Record the round at once, before you do anything else: each question and the user's answer in their exact words. Do not paraphrase, shorten, or correct.
6. Recompute what is open. Answers settle some questions and unlock others. Go back to step 3.
7. Stop when nothing is open. Say back what you now understand, in a short list, and ask the user to confirm or correct it.

## A round

```
Q1. <title>: <the question, with the choices if there are any>
    Suggested: <your answer, and what it rests on>

Q2. <title>: <the question>
    Suggested: <your answer, and what it rests on>
```

Word each question so that "yes" accepts the suggestion.

## Rules

- **Facts are your job.** Anything you can find in the sources, the project, or the live site, you look up. Never ask the user for something you could read.
- **Decisions are the user's.** Put each one to them and wait. Do not settle one by assumption because it seems obvious.
- **A suggestion rests on something.** Name the source or the earlier answer behind it. With nothing to rest on, write `Suggested: none, no basis in the sources` and ask the question open. A confident guess about someone's business steers their answer.
- **Ask about the project, not about taste.** "What should a visitor do first?" has an answer. "What feel do you want?" does not. Visual direction comes from references, in the **moodboard** skill.
- **A contradiction is a question.** When two sources disagree, or an answer disagrees with a source, show both and ask which holds. Keep both in the record.
- **"I don't know" is an answer.** Record it as open and move on. Do not press for a decision the user is not ready to make.
- **Resume, don't restart.** If the record already holds rounds, read them and continue from what is still open.

## Outputs

- The interview record at the path the scope names: every round, verbatim, with the date
- A confirmed list of what was settled, and a list of what stays open

## Best practices

None recorded yet. Add one only after a real run showed it, with the project and what happened.
