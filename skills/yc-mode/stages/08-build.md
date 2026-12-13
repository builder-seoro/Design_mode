### Build the real thing on staging

**You own the real implementation, built and checked on staging. The production build is stage 11.**

**Entry:** `DESIGN.md` exists. If this does not hold, go back to the stage that produces it.

1. Read the **build** skill in full and copy its staging steps (stage 08) into the todo list under this stage. Its Production build part is stage 11.
2. Run those steps.
3. Confirm the exit artifact: `.design/build.md`. The build reads `.design/params.json`, the tuning panel is reachable behind a flag, every client file still missing from `.design/assets.md` is an `AssetSlot` (never a stand-in) and `.design/build.md` lists them, and nothing is merged to the default branch or deployed to production.

**Gate: auto.** Mark the stage `done` in `.design/state.json` once the exit artifact exists and passes the skill's own checks.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `09-tune.md`.
