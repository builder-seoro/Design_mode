### Pick a base and graft

**You own one coherent design, not an average of the pins.**

**Entry:** `.design/pins.json` has at least one pin. If this does not hold, go back to the stage that produces it.

1. Read the **converge** skill in full and copy its steps into the todo list under this stage.
2. Run phase 6a: the base, the grafts, and the home page plus one inner page settled with the owner. Record `"phase": "6b"` on this stage in `.design/state.json` when the owner says those two are settled. A one-page site has only 6a.
3. Run phase 6b for a multi-page site: the remaining pages from the two settled ones, with the **page-sessions** skill when there are many or large pages.
4. Confirm the exit artifact: `.design/converge.md`. Client files not yet supplied stay slots, as in the variations, and are on its **Left for build** list.
5. Propose what fills each empty slot, before stage 07: run Proposals for empty slots in the **content-map** skill on the converged pages. It writes `.design/asset-proposals.md` (two or three options per empty or unclear slot, each with a sketch, and your pick) and the asset board (`.design/asset-board/index.html`, `kit/asset-board.mjs --shots`). Link the board at the end of `.design/converge.md`.

6. For a part the owner calls weak or wants options for, or a diagram that carries the page's main idea, run the **part-variations** skill: 6 to 8 versions of that one part on a part board, each built from the moodboard's measured motion (`.design/moodboard/motion.json`) and the references' structure, and each saying where it came from (가져온 곳), the pick recorded in `.design/parts/<part>.md`. Link the board at the end of `.design/converge.md`.

**Detail reports:** when the owner points at a spot on a page (a screenshot, "이거 어색해", a feel word), handle each with the **detail-pass** skill.

**Gate: human.** Show the converged design and the synthesis note, and the asset board in the same message: the owner picks an option or writes their own for each empty slot and pastes the copied decisions back (`.design/asset-decisions.json`; record them as the **content-map** skill says). Ask the user to approve the design as the direction for the real build. Slots the owner leaves undecided do not hold the gate; they stay `missing` and on the **Left for build** list. Record the approval in `.design/state.json` only after the user says yes in this conversation.

**If delegated:** when `delegation` in `.design/state.json` covers `06-converge`, follow Delegation rules in `../references/gates-and-rules.md` (the **design-mode** skill) instead of waiting: pick the base and grafts from the pins and their recorded reasons, settle the 6a pages against the owner's words and `owner/taste.md`, and quote the words each choice rests on in `.design/converge.md`. Write the asset proposals and the board as in step 5, with every slot marked `제안만, 대표님 결정 대기`: a delegation never decides an asset, so the agent's picks stay proposals and the rows stay `missing`. Set the stage `approved` with `approved_by: "delegated"` and list each decision in its `note`, and the slots waiting for the owner's pick.

**Reply:** what the artifact contains, each decision you made and why, and what you need from the user, if anything.

**Next:** open `07-design-md.md`.
