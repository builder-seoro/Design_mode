# Moodboard: Reference curation & measurement guide

Detailed reference-curation templates and measurement notes for `../SKILL.md`.

## Curating reference candidates (Step 1)

When the owner has not shared links yet, prepare three lists grounded in `.design/soul.md`, `.design/content-map.md`, `owner/taste.md`, and `owner/projects/<project>.md`:

- **Awwwards (5–8 live sites):** pick sites close to the project's domain and mood, mixing structures (pinned scroll scene, restrained typography-led page, product-in-device). Open every site first and drop broken or off-mood sites (e.g., heavy dark themes when the owner asked for light). Add 1–2 relevant Awwwards category links (`https://www.awwwards.com/websites/...`). If `awwwards.com` is unreachable from this environment, say so plainly and list only verified links.
- **Dribbble (4–6 shots + 2–3 search links):** `https://dribbble.com/search/<keywords>` (hyphen-joined). Use Playwright (plain HTTP fetch hits a bot check); inspect multiple frames ~1s apart for video shots. Note that shots inspire look/motion ideas but cannot be measured like live sites — include any linked live site URL when present.
- **Pinterest (4–6 English search links, optional):** `https://www.pinterest.com/search/pins/?q=<keywords>` (`%20`-joined) with plain explanations in the owner's language. Note if Pinterest login/blocks prevented checking results.

Present the lists in one concise message in the owner's language asking for 3+ sites with one line each explaining what they like. If the owner asks you to search more, send 6–10 more verified links — never auto-select on the owner's behalf unless under explicit delegation.

## Measurement scripts (Steps 2–4)

Run from the project root (Playwright resolved from project `node_modules`, `.design/kit/`, or `NODE_PATH`):

```sh
node <pack>/skills/moodboard/scripts/capture.mjs <url> .design/moodboard/<name>
node <pack>/skills/moodboard/scripts/record.mjs <url> .design/moodboard/<name>
node <pack>/skills/moodboard/scripts/frames.mjs .design/moodboard/<name> 0.5   # optional: requires ffmpeg; use 0.2 for fast transitions
node <pack>/skills/moodboard/scripts/measure.mjs <url> .design/moodboard/<name>
node <pack>/skills/moodboard/scripts/motion.mjs .design/moodboard/motion.json <name>=.design/moodboard/<name>/measure.json
```

- Unmeasured or blocked sites: pass `<name>=-::<reason>` to `motion.mjs` so they stay documented without fabricated values.
- Reusing measurements from an earlier run for the same owner is allowed only with the source file cited and owner approval recorded.
- Never commit raw recording videos (`.webm`/`.mp4`); commit `analysis.md`, `motion.json`, and `measure.json` per project git policy.

## Lessons from real runs

- **Measure motion instead of describing it.** Real springs (e.g., damping ratio `0.45`, response `0.25s`), curves (`800ms cubic-bezier(0.16, 1, 0.3, 1)`), and pinned sideways-scroll ratios produce cohesive animations; text-only briefs produce generic invented motion.
- **Take one pattern per reference, never a whole layout.** Combining focused strengths (e.g., spring feel from site A, scroll structure from site B, typography pacing from site C) avoids cloning any single reference.
