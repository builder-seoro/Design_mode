### Build for production

**You own the one build that ships, made from the final values.**

**Entry:** Stage 09 is approved and stage 10 is done. If this does not hold, go back to the stage that produces it.

1. Read the Production build part of the **build** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `.design/release.md`, with its **Swap list** (each missing asset's id, size and the path its file goes to, and, where the owner chose on the asset board, what exactly to shoot, export or order). An asset `.design/assets.md` marks `required` for launch and still missing stops the release: ask the owner for the file.

**Gate: auto.** Mark the stage `done` in `.design/state.json` once the exit artifact exists and passes the skill's own checks. Merging to the default branch or deploying still waits for the owner's yes (see the **ground-check** skill); a delegation does not cover it.

**If delegated:** when `delegation` covers the run, a `required` asset still missing does not stop the stage: record it in the stage's `note` as a delegated decision with the swap list, finish `.design/release.md`, and leave the merge or deploy to the owner (see `../references/gates-and-rules.md` in the **design-mode** skill).

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `12-verify.md`.
