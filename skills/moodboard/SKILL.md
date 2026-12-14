---
name: moodboard
description: "Gather visual references and read what they have in common, so a direction comes from examples and not adjectives. Use for /moodboard, 'analyze these references', or when the user shares sites or images they like."
disable-model-invocation: true
---

# Moodboard

> Status: draft v0. The steps come from the source video. Best practices below come from one real run (seoro-company-site, 2026-12). Add more only from a real run.

The user does not need to know why they like a reference. Read the pattern for them. Apply the **principle-taste-from-references** skill.

## Inputs

- `.design/content-map.md`
- `owner/taste.md` at the root of this pack, and this project's note under `owner/projects/` if there is one. Another project's note is not read: its colours and props are not this project's.
- References from the user: image boards, screenshots, or URLs of sites they like.

## Steps

Copy these into the todo list before you start.

1. Ask for references if none were given. A handful is enough.
2. Save each one under `.design/moodboard/`. For a URL, capture screenshots of the whole page at desktop and phone widths (`node skills/moodboard/scripts/capture.mjs <url> .design/moodboard/<name>`: scroll frames at 1440 and 390, fonts, colours, heading sizes and the hosts that failed). Look at each capture: a reference that came out incomplete (images or fonts from a host this environment blocks, such as `framerusercontent.com`) is listed in `analysis.md` as incomplete, with what is missing and the host, and read only from what loaded.
   When the owner asked you to find candidates ("너가 후보 찾아서 링크 보내줘봐"), record each one you found, and which the owner kept or turned down with their words, in `.design/owner-words.md` under References, with the date. `.design/` belongs to this run, so also propose the ones the owner kept for the project's note, `owner/projects/<project>.md` under `## References` (link, date, the owner's words), through **Recording taste** in the **design-mode** skill; a rerun of the project reaches them from there.
3. Describe each reference on its own: layout, type, colour, density, imagery, motion.
4. **Measure the motion** of each reference whose motion or structure the owner likes ("모션이랑 구조 진짜 좋은 거 같아", "녹화해서 분석해줘"), or whose motion a later part will borrow. Nothing about motion is guessed from screenshots. The scripts are in `skills/moodboard/scripts/` (Playwright from the project or `NODE_PATH`; paths below are from the pack root, output paths from the project):
   - `node skills/moodboard/scripts/record.mjs <url> .design/moodboard/<name>` records the page at 1440×900 while real wheel input scrolls it, with a log of the scroll position against the recording time. Read frames from the video at the times the log names: that is where structure (a pinned section, a strip that vertical scroll moves sideways, a scene that changes while the page holds) is seen. The video is not committed.
   - `node skills/moodboard/scripts/measure.mjs <url> .design/moodboard/<name>` scrolls and hovers the same way and logs every CSS transition and animation, every Web Animations call and every inline style the page's scripts write each frame. It fits springs (damping ratio and response in seconds, from overshoot and time to the first peak), lists timed curves (duration and cubic-bezier), and finds pinned sections and scroll-driven strips (how long the page holds, how far the strip moves per pixel scrolled). Output: `measure.json`.
   - `node skills/moodboard/scripts/motion.mjs .design/moodboard/motion.json <name>=.design/moodboard/<name>/measure.json …` turns those into `.design/moodboard/motion.json` (the machine form the **part-variations** skill reads) and prints a draft of the table below. A reference not measured is still listed: `<name>=-::<why>`.
   In `analysis.md`, write a **움직임 숫자** table: source site, element (in plain words of what it is on the page, after looking at the recording: "첫 화면 캐릭터 그림", not a class name), kind (스프링, 곡선, 스크롤 장면), values (damping ratio and response; duration and curve; pinned length and px sideways per px scrolled), and where the number comes from (measured now with the date, or an earlier measurement it reuses). Under it, one line per reference saying what it gives: "튀는 것은 family에서, 미끄러지는 등장은 toss에서".
   **The network decides, not you.** When a script prints `UNREACHABLE` or lists blocked hosts, write in the table that the reference could not be measured and why (host, error) and leave its values empty. Never fill a gap with a typical value or a number remembered from elsewhere. Numbers from an earlier measurement of the same reference (another run for the same owner) may be reused only with that file named as the source and the owner's approval recorded.
5. Name what the references share. This is the direction.
6. Name what only one reference does and whether it is worth keeping.
7. Write `.design/moodboard/analysis.md` with the shared direction first, then one short entry per reference, then the 움직임 숫자 table.
8. Run the shortlist part of the **component-sources** skill: candidates for each role from the catalog, each tied to what the owner asked for, written to `.design/components/picks.md`, and a board that shows them live. Diverge makes eight variations and gives each its own part per role where it can, so shortlist up to eight for the nav and the first screen when the catalog and the owner's words support that many, not only the component-sources skill's two to four. Check the board with `skills/layout-audit/scripts/check-all.js --out .design/moodboard/board-checks`. Show the board with the analysis; the owner approves both at this gate.

## Outputs

- `.design/moodboard/` with the saved references
- `.design/moodboard/analysis.md`, with the 움직임 숫자 table
- `.design/moodboard/motion.json` and each measured reference's `measure.json` (and its recording log; the video stays out of the repository)
- `.design/components/picks.md` and its board

## Best practices

Each of these comes from the run named beside it.

- **Measure motion; do not describe it.** seoro-company-site: the 서로FDE loop the owner approved was assembled from numbers, nothing guessed: trionn was recorded with real wheel input (structure: a pinned section where vertical scroll moves a strip sideways), family.co and toss.im were measured (family's bouncy spring, damping 0.44 and response 0.23 s, became the loop dot's 0.45 / 0.25 s; toss's 800 ms `cubic-bezier(0.16,1,0.3,1)` entrances and 300 ms text). Run 3 of the same site skipped measuring, and its part versions were made from a text brief and looked invented.
- **Take a pattern from each reference, never one reference whole.** seoro-company-site: the owner brought four sites and said not to follow any one of them completely. The reading that survived was two sentences about motion and a dot that guides the page, not a layout.
