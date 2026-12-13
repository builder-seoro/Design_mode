### Fix the rules

**You own the rules the real build must follow.**

**Entry:** The converged design is approved. If this does not hold, go back to the stage that produces it.

1. Read the **design-md** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `DESIGN.md`, with `.design/params.json` beside it holding every tunable value and the presets copied from the content map.

**Gate: auto.** Mark the stage `done` in `.design/state.json` once the exit artifact exists and passes the skill's own checks.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `08-build.md`.
