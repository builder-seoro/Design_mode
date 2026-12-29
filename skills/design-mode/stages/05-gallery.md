### Browse and pin

**You own the tool that makes choosing fast. The choice is the user's.**

**Entry:** `.design/variations/` holds the variations. If this does not hold, go back to the stage that produces it.

1. Read the **gallery** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Confirm the exit artifact: `.design/pins.json`.

**Detail reports:** when the owner points at a spot on a page (a cover that does not open, a nav, a hover, a knob), handle each with the **detail-pass** skill.

**Gate: human.** Give the user the gallery. They pin what they like and say why. Never pin on their behalf unless the If delegated line below applies. Record the approval in `.design/state.json` only after the user says yes in this conversation.

**If delegated:** when `delegation` in `.design/state.json` covers `05-gallery`, follow Delegation rules in `../references/gates-and-rules.md` (the **design-mode** skill) instead of waiting: pin from the records: for each pin write in `.design/pins.json` the owner's words or `owner/taste.md` entry it rests on, with `"pinned_by": "delegated"`, and "records silent; chose X" where they say nothing. The visible note (`owner_words`) is only the owner's quoted words and `section` the part of the page in plain language; the records it rests on, file and part names and your reasoning go in `rests_on` and `why`, never in the note the owner reads. Still publish the gallery so the owner can re-pin later, unless the run's brief says not to publish: then keep it as a local file (`.design/gallery/index.html`), say in the `note` that it was not published and why, and publish nothing. Set the stage `approved` with `approved_by: "delegated"` and list each decision in its `note`.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `06-converge.md`.
