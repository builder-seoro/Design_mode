---
name: part-variations
description: "Show one part of a page (a diagram, a card row, a step list) in 6 to 8 genuinely different versions, each inside the real section at computer and phone width, on a board where the owner pins, notes and mixes them. Use for /part-variations, '이 부품 다른 버전 보고 싶어', or after converge when one part is settled in place but not in form."
disable-model-invocation: true
---

# Part variations (부품별 시안)

> Status: v0, from one run (seoro-company-site run 3, 2026-12-14: the 서로FDE loop on the home page). Add best practices only from a real run.

The whole-page variations (stage 04) only show the parts that happened to land in them, so the owner can graft or tune a part but never see one part in many forms side by side. This fills that gap: one part, many structures, in the real section, on one board.

## When it runs

- In the **design-mode** skill, as a sub-step of stage 06 (converge), after 6a is settled and before stage 07: for a part the owner calls weak or wants options for, and for any diagram that carries the page's main idea.
- From the **detail-pass** skill, when the owner says "이 부품 다른 버전 보고 싶어", "다른 모양 없어?" or points at one part and asks for options instead of a fix.
- On its own, on any built page.

## Inputs

- The page that holds the part, built (converged pages or the stage 08 site), and its section's real copy
- `DESIGN.md` and `.design/params.json` (colours, type, radii), `.design/kit/config.json` (`reducedMotion`)
- `owner/taste.md`, the project's note and `.design/owner-words.md`: what the owner already rejected is not offered again

## Steps

Copy these into the todo list before you start.

1. **Pick one part.** One per board. Name the section it lives in and what stays fixed around it (the heading, lead, price line: exactly as on the page).
2. **Write the brief in one line**: what the part must say, in the owner's language, from the page and its FAQ, not from you ("긴 외주 한 번이 아니라, 실무자와 함께 짧은 바퀴를 계속 돈다"). Save it as `brief.md` beside the versions.
3. **Move the section into a shared wrapper.** The fixed parts go in one component (`section.tsx`) that both the page and the board render, so the board shows the real section and nothing drifts. Add `frame.tsx`: the section with the page's own styles and tokens, no nav or footer.
4. **Make 6 to 8 versions** as `v01.tsx … v08.tsx` in `site/src/parts/<part>/` (or beside the converged generator). `v01` is the part as it is now, unchanged: the baseline. Each other version is a different structure, not a recolour or a resize: a ring, a staircase, a timeline, two sides passing it back and forth, a deck, a contrast with the old way. Real copy only, the project's tokens only, motion where it helps the meaning (gentle; starts when it comes into view; loops or settles). Each file starts with `// @name`, `// @say` (one plain line of what the owner will see, "고리가 돌 때마다 한 칸씩 커져요") and `// @moving yes|no`.
5. **Let the staging page switch versions.** The part's `index.tsx` renders the picked version; when `__DM_TUNE__` is true (the staging build, `build.mjs --production --tune`) it also takes `?part=<part>:<n>` from the address. Write the switch so a production build drops it and the other versions (`const ALL = __DM_TUNE__ ? [...] : null`, versions free of top-level side effects), then check the release bundle holds neither.
6. **Build the board**: `node skills/component-sources/kit/part-board.mjs <project> --part <part> --anchor <section id> [--home <published staging url>] [--out <dir>]`. Each version shows in the real section at 1440 and 390, side by side, with its plain line, 핀, 메모, 페이지에서 보기; the bar has 다시 보기 (all in sync), 느리게 (0.25×), 멈춤, 움직임 줄인 화면; the 섞기 box takes "2번 모양에 5번 움직임"; 복사 gives the JSON.
7. **Check before showing.** Every version in its frame and the board at 1440 and 390: no page errors, no horizontal scroll, nothing off screen; replay, slow, pause, pin and copy work; the staging home opens with each `?part=` value; `layout-audit/scripts/check-all.js --quick` on the staging home passes as before. Take one board screenshot and look at it yourself.
8. **Show the board** (publish it as one folder; the board, `frame/` and nothing else) and ask one question: which to keep, or what to mix.
9. **Record the pick.** Save the owner's pasted JSON as `.design/parts/<part>.json` and write `.design/parts/<part>.md`: the brief, the pick and the owner's words, the mix if any, what was left out. Set the picked version in `index.tsx` (a mix becomes a new version, shown once more before it is picked). Values judged by feel (timings, sizes) go into `.design/params.json` and onto the **tuning-panel** skill's panel, not into the version file. Delete nothing: unpicked versions stay in the folder for the record and stay out of production by step 5.

## Rules

- No invented numbers, statistics, client names or data. Counts in a drawing (three stairs, five loops) are shapes, not claims; no label states them as facts.
- No fake screens and no decorative extras the owner did not ask for: no subtext, badges, shapes or grounds added to make a version look full.
- Plain Korean (the project's language) on everything the owner sees: the board, each `@say` line, the report. No library or component names.
- Reduce motion is respected with the project's `follow|show` setting (`.design/kit/config.json › reducedMotion`, read by the kit): under reduce each version shows a still state that still says the whole idea (all steps visible), never a frozen half-way frame. The board's 움직임 줄인 화면 shows it.
- One part per board, 6 to 8 versions. Fewer is not a choice; more is noise.

## Outputs

- `site/src/parts/<part>/` (`section.tsx`, `frame.tsx`, `brief.md`, `v01…vNN.tsx`, `index.tsx`)
- The board folder (`index.html`, `frame/`), default `.design/parts/<part>/board/`
- After the owner picks: `.design/parts/<part>.json` and `.design/parts/<part>.md`
