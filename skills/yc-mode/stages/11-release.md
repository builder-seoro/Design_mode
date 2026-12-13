### Build for production

**You own the one build that ships, made from the final values.**

**Entry:** Stage 09 is approved and stage 10 is done. If this does not hold, go back to the stage that produces it.

1. Read the Production build part of the **build** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `.design/release.md`.

**Gate: auto.** Mark the stage `done` in `.design/state.json` once the exit artifact exists and passes the skill's own checks. Merging to the default branch or deploying still waits for the owner's yes (see the **ground-check** skill); a delegation does not cover it.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `12-verify.md`.
