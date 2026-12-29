### Define the content

**You own what the site says and what it must never say.**

**Entry:** `.design/soul.md` exists. If this does not hold, go back to the stage that produces it.

1. Read the **content-map** skill in full and copy its steps into the todo list under this stage.
2. Run those steps.
3. Record the page presets in a **Presets** section of the content map, one line each for `page-scroll`, `section-pager` and `full-screen-sections` (see Page presets in the **design-mode** skill). For a marketing or landing site write all three `on`. For any other kind of project ask the owner once whether to keep the defaults (on), and write their answer in their words.
4. Record the site's shape (`one-page` or `multi-page`) as `shape` in `.design/state.json`.
5. Confirm the exit artifact: `.design/content-map.md`, and beside it `.design/assets.md` (the **content-map** skill, step 10).

**Gate: human.** Show the content map. Ask the user to approve it or name changes. Publication limits are theirs to set. In the same message, ask for every `missing` row of `.design/assets.md` in one list (id, what it shows, ratio and size), and record the answer there. Record the approval in `.design/state.json` only after the user says yes in this conversation.

**If delegated:** when `delegation` in `.design/state.json` covers `02-content-map`, follow Delegation rules in `../references/gates-and-rules.md` (the **design-mode** skill) instead of waiting: take every string and publication limit from the soul file and the owner's words only; anything they do not settle is left out of the page and listed, never invented. A `missing` asset stays `missing` and is a slot on the page; nothing is made to stand in for it. Presets stay at the owner's default (on) unless their records say otherwise. Set the stage `approved` with `approved_by: "delegated"` and list each decision in its `note`.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `03-moodboard.md`.
