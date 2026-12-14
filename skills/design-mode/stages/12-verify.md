### Verify on the real surface

**You own the proof that the production build works where people will see it.**

**Entry:** `.design/release.md` names a production build made after stages 09 and 10, with the human and machine versions in it. If this does not hold, go back to the stage that produces it.

1. Read the **verify** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `.design/verify.md`, ending with the **Swap list** from `.design/release.md` as the hand-off.

**Gate: auto.** Verify the build named in `.design/release.md`, not the staging build. If anything is fixed here, rebuild through stage 11 and verify again. Mark the stage `done` in `.design/state.json` once the exit artifact exists and passes the skill's own checks.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Detail reports:** when the owner points at a spot on the production build, or on the live site after release, handle each with the **detail-pass** skill; a fix made here goes back through stage 11 as above.

**Next:** none. Report the run and stop.
