### Collect context

**You own the completeness of the context, not its polish. Every later stage reads from this file, so spend the time here.**

**Entry:** A project the user wants designed, and any source material they can point to. If this does not hold, go back to the stage that produces it.

1. Read the **soul** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `.design/soul.md`, with its **Supplied files** list (the owner's files a page could show).

**Gate: human.** Read the index and the open list back to the user. Ask them to confirm the soul file describes their project, or to name what is wrong or missing. Record the approval in `.design/state.json` only after the user says yes in this conversation.

**If delegated:** when `delegation` in `.design/state.json` covers `01-soul`, follow Delegation rules in `../references/gates-and-rules.md` (the **design-mode** skill) instead of waiting: answer the interview's open questions only from the sources and `.design/owner-words.md` (the **grill** skill's If delegated line), leave anything they do not answer on the open list rather than filling it, and confirm the soul file against the sources. Set the stage `approved` with `approved_by: "delegated"` and list each decision in its `note`.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `02-content-map.md`.
