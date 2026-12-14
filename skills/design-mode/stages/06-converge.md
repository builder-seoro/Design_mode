### Pick a base and graft

**You own one coherent design, not an average of the pins.**

**Entry:** `.design/pins.json` has at least one pin. If this does not hold, go back to the stage that produces it.

1. Read the **converge** skill in full and copy its steps into the todo list under this stage.
2. Run phase 6a: the base, the grafts, and the home page plus one inner page settled with the owner. Record `"phase": "6b"` on this stage in `.design/state.json` when the owner says those two are settled. A one-page site has only 6a.
3. Run phase 6b for a multi-page site: the remaining pages from the two settled ones, with the **page-sessions** skill when there are many or large pages.
4. Confirm the exit artifact: `.design/converge.md`. Client files not yet supplied stay slots, as in the variations, and are on its **Left for build** list.

**Detail reports:** when the owner points at a spot on a page (a screenshot, "이거 어색해", a feel word), handle each with the **detail-pass** skill.

**Gate: human.** Show the converged design and the synthesis note. Ask the user to approve it as the direction for the real build. Record the approval in `.design/state.json` only after the user says yes in this conversation.

**If delegated:** when `delegation` in `.design/state.json` covers `06-converge`, follow Gates › delegated in the **design-mode** skill instead of waiting: pick the base and grafts from the pins and their recorded reasons, settle the 6a pages against the owner's words and `owner/taste.md`, and quote the words each choice rests on in `.design/converge.md`. Set the stage `approved` with `approved_by: "delegated"` and list each decision in its `note`.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `07-design-md.md`.
