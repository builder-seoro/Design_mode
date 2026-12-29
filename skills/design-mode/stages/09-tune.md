### Tune the details by hand

**You own the knobs. The user owns the values.**

**Entry:** The staging build renders and reads `.design/params.json`. If this does not hold, go back to the stage that produces it.

1. Read the **tuning-panel** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `.design/params.json`, holding the owner's values. Tuning writes nowhere else.

4. Before you give the owner the panel, run the **tuning-panel** skill's two checks. Exit 0 on both or no link:
   - `scripts/part-knobs.mjs --check .design/knobs --params .design/params.json`: every option of every part, each kind of motion included, is on the panel or left out for a written reason.
   - `scripts/check-panel.mjs <copy> --knobs .design/knobs`: the panel is ours, works, and shows all of them.

**Detail reports:** when the owner points at a spot on a page (a knob that does nothing, a value they would rather say in words), handle each with the **detail-pass** skill.

**Gate: human.** Give the user the panel. They turn the knobs and tell you when it feels right. Save their values, not yours, unless the If delegated line below applies. Record the approval in `.design/state.json` only after the user says yes in this conversation.

**If delegated:** when `delegation` in `.design/state.json` covers `09-tune`, follow Delegation rules in `../references/gates-and-rules.md` (the **design-mode** skill) instead of waiting: keep the values already in `.design/params.json` unless the owner's words or `owner/taste.md` name a different value; change nothing by eye, and note "records silent; kept the stage 07 value" for each knob left as it was. Values the agent chose and the owner never felt (loader timings, scene moments, a transition built at stage 08) stay marked in `_untuned` in `.design/params.json`; list each, with its value, in the stage `note` under "for the owner's first tuning session". Set the stage `approved` with `approved_by: "delegated"` and list each decision in its `note`.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `10-machine-page.md`.
