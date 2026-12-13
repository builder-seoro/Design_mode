# Replay (for maintaining design-mode)

Not a skill. A procedure for whoever maintains these skills: it tests whether a run's records are enough to rebuild its result, and turns each gap into a fix in a skill. Run it after a real run, before changing the skills.

> Status: v0, written after one real run (seoro-company-site replay, 2026-12-11). Not in the video.

A run's decisions live in three places: the records (`.design/`), the conversation, and the finished pages. Only the records survive into the next run. A replay tests them: build again from the records alone, put the new pages beside the real ones, and every difference points at something the records did not hold.

## Inputs

- The run's `.design/` records: `soul.md`, `content-map.md` (and earlier approved versions), `moodboard/analysis.md`, `components/picks.md`, `pins.json`.
- The session transcripts, for the owner's own words.
- The finished pages, for comparison only. The rebuild must not see them.

## Steps

Copy these into the todo list before you start.

1. Collect the owner's words: `python3 scripts/owner-words.py <transcripts…>` gives every message they typed. Have a subagent sort them into `.design/owner-words.md` as verbatim quotes under: direction, screen and parts, content and copy, never do, way of working, technical. Each message comes with its place and time (`[#41 2026-12-06T10:22:05]`); keep that on every quote as `[2026-12-06 #41]` and keep quotes in that order within a topic. When the owner changed their mind, keep both: tag the earlier `[superseded by #n]` and the later `[supersedes #m]` (or `[superseded; replacement not recorded]` when the change is mentioned but not what it became). Check every quote against the raw text with a script.
2. Make a clean folder with only the records and `owner-words.md`. Include every earlier approved content map, not only the latest; a rewrite drops settled decisions.
3. Run the shortlist and compose steps of the component-sources skill (`skills/component-sources/`) on that folder, with four variations, one part per role per variation. Briefs point at the records and quote them; they never restate a rule more narrowly than the owner did.
4. Give each variation the tuning panel, build them, and check them as the diverge stage does: 1440, 720 and 390 wide, the **scrolling** script, and `layout-audit/scripts/interactions.js` (every button does something; hover highlights land on their item).
5. Publish a gallery: the real home page first, openable, then the four, each with desktop and phone covers and its parts listed (the **gallery** skill).
6. Compare and trace. For each difference, name the record that should have carried it: a prop never written down, a decision only in conversation, a string missing from the content map, a rejected part not dropped, a brief that narrowed a rule.
7. Fix the records, not the replay: write the missing decision where it belongs. Write a lesson into the skill whose step let it through.

## Outputs

- `.design/owner-words.md`
- The gallery of the four replays beside the real page
- A list of differences, each traced to a record, and the records fixed

## Best practices

Each of these comes from the run named beside it.

- **The big things survive; the tuned things do not.** seoro-company-site replay: all four kept the ground, colours, headline, a pill menu and a dot field. They lost the tuned look of the dot field, the nav's behaviour, a red accent and real wording for step names and answers.
- **The owner looks at the gallery the way a visitor does.** seoro-company-site replay: in one sitting the owner asked for openable covers, sliders, a different nav per variation and a working 문의 button, and pointed at a hover that landed off its item. Each was a check the replay had not run; each is now a step above.
- **Earlier approved versions matter.** seoro-company-site replay: the nav's full-width-then-pill behaviour was only in the first approved content map.
