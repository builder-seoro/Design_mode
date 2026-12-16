---
name: part-variations
description: "Show one part of a page (a diagram, a card row, a step list) in 6 to 8 genuinely different versions, each inside the real section at computer and phone width, on a board where the owner pins, notes and mixes them. Use for /part-variations, '이 부품 다른 버전 보고 싶어', or after converge when one part is settled in place but not in form."
disable-model-invocation: true
---

# Part variations (부품별 시안)

> Status: v0, from one run (seoro-company-site run 3, 2026-12-14: the 서로FDE loop on the home page). Add best practices only from a real run.

**Best practice (run 3, 2026-12-14).** The first board's versions v02–v08 were made from the one-line brief and looked guessed; the owner asked that the part tool use the measured values first, as the first site did (its loop: trionn's pinned sideways strip, family's spring at 0.45 / 0.25 s, toss's 800 ms entrance). Hence step 3 and `@from`.

The whole-page variations (stage 04) only show the parts that happened to land in them, so the owner can graft or tune a part but never see one part in many forms side by side. This fills that gap: one part, many structures, in the real section, on one board.

## When it runs

- In the **design-mode** skill, as a sub-step of stage 06 (converge), after 6a is settled and before stage 07: for a part the owner calls weak or wants options for, and for any diagram that carries the page's main idea.
- From the **detail-pass** skill, when the owner says "이 부품 다른 버전 보고 싶어", "다른 모양 없어?" or points at one part and asks for options instead of a fix.
- On its own, on any built page.

## Inputs

- The page that holds the part, built (converged pages or the stage 08 site), and its section's real copy
- `DESIGN.md` and `.design/params.json` (colours, type, radii), `.design/kit/config.json` (`reducedMotion`)
- `owner/taste.md`, the project's note and `.design/owner-words.md`: what the owner already rejected is not offered again
- `.design/moodboard/motion.json` and the 움직임 숫자 table in `.design/moodboard/analysis.md` (the **moodboard** skill): measured springs, curves and scroll structure from the references

## Steps

Copy these into the todo list before you start.

1. **Pick one part.** One per board. Name the section it lives in and what stays fixed around it (the heading, lead, price line: exactly as on the page).
2. **Write the brief in one line**: what the part must say, in the owner's language, from the page and its FAQ, not from you ("긴 외주 한 번이 아니라, 실무자와 함께 짧은 바퀴를 계속 돈다"). Save it as `brief.md` beside the versions.
3. **재료 모으기 (gather the material) before making anything.** A version is assembled from measured motion and real structure, the way the first 서로FDE loop was, never invented from the brief alone. Write `sources.md` beside the versions with what you gathered:
   - **Motion:** read `.design/moodboard/motion.json` and the 움직임 숫자 table. List the springs (damping ratio, response), curves (duration, cubic-bezier) and scroll structures (pinned length, px sideways per px scrolled) this part could use, each with its source site. If the part needs a kind of motion the moodboard has no numbers for (a bounce, a scroll-driven strip, an entrance), run the moodboard's measuring step (`skills/moodboard/scripts/measure.mjs`, then `motion.mjs`) on the reference the owner named for it first, and add the result to `motion.json` and the table. A reference the network blocks is written down as unmeasured; its numbers are not guessed.
   - **Values:** `.design/params.json` (colours, type, radii, the project's own motion values).
   - **Structure:** the references' structure notes in `analysis.md` (and the recording frames they cite): what holds, what moves sideways, what changes in place.
   - **Real source:** any page, file or earlier version the owner points at ("첫 사이트 7번처럼", a repository, a live page). Open it and copy from it: its geometry, sizes and timings. Never redraw something from its name.
4. **Move the section into a shared wrapper.** The fixed parts go in one component (`section.tsx`) that both the page and the board render, so the board shows the real section and nothing drifts. Add `frame.tsx`: the section with the page's own styles and tokens, no nav or footer. The frame imports every global stylesheet the page itself imports (the design system's CSS included), or buttons and links in the frame fall back to plain link styling and the board misleads (run 3 hero, 2026-12-15: the CTA showed as small underlined text until the frame imported the same CSS as the page).
5. **Make 6 to 8 versions, split across makers.** Do not make them one after another: after step 3, hand the versions to 2 or 3 helpers working at the same time (the owner's rule, 2026-12-15: a board took 13 minutes made one by one), each owning its own version files and nothing else, each given the brief, `sources.md`, the shared `section.tsx`/`frame.tsx`/`_kit.tsx` (written first, by you) and the house rules below. You keep `index.tsx` and the board.  as `v01.tsx … v08.tsx` in `site/src/parts/<part>/` (or beside the converged generator). `v01` is the part as it is now, unchanged: the baseline. Each other version is a different structure, not a recolour or a resize: a ring, a staircase, a timeline, two sides passing it back and forth, a deck, a contrast with the old way. Real copy only, the project's tokens only, motion where it helps the meaning (gentle; starts when it comes into view; loops or settles). Each file starts with `// @name`, `// @say` (one plain line of what the owner will see, "고리가 돌 때마다 한 칸씩 커져요"), `// @moving yes|no` and `// @from`: where its structure and its motion came from, in plain Korean with the numbers ("trionn의 옆으로 가는 띠 + family의 튐(0.45, 0.25초)", "toss의 카드 등장(0.8초)"; `v01`: "지금 페이지 그대로"). Every motion value in the file is one of the numbers named in `@from` or in `sources.md`; a value tuned by feel goes to `params.json` (step 10). A version built on no measured source is allowed only if `@from` says so: "새로 지은 모양" and what little it does borrow. The board shows `@from` on each card as 가져온 곳, so the owner sees what each version stands on.
6. **Let the staging page switch versions.** The part's `index.tsx` renders the picked version; when `__DM_TUNE__` is true (the staging build, `build.mjs --production --tune`) it also takes `?part=<part>:<n>` from the address. Write the switch so a production build drops it and the other versions (`const ALL = __DM_TUNE__ ? [...] : null`, versions free of top-level side effects), then check the release bundle holds neither.
7. **Build the board** with a plain Korean `--title` ("첫 화면", not the part's file name). A card shows the number, name, one short line, 핀, 다시 보기 and 메모; the note and 가져온 곳 open under 메모, the brief is folded at the top (the owner, 2026-12-16: cards full of text were "너무 별로"). Build it first without rebuilding the site: `node skills/component-sources/kit/part-board.mjs <project> --part <part> --anchor <section id> --no-home [--out <dir>]`. The draft board needs no staging build; 페이지에서 보기 says it opens after the pick. Once the owner picks, build staging and rebuild the board with `--home <published staging url or a staging copy inside the board folder>` so the link works. Each version shows in the real section at 1440 and 390, side by side, with its plain line, its 가져온 곳 line, 핀, 메모, 페이지에서 보기; the bar has 다시 보기 (all in sync), 느리게 (0.25×), 멈춤, 움직임 줄인 화면; the 섞기 box takes "2번 모양에 5번 움직임"; 복사 gives the JSON. Pick the board's mode by the part (run 3, 2026-12-16):
   - **Ordinary part** (no flag): frames grow to the content.
   - **`--mode small`** for a button, chip or toggle: small frames (520×320 and 390×280), each version three times, 기본 / 마우스 올렸을 때 / 눌렀을 때. The frame page passes `state` ("rest" | "hover" | "press") to the version and to `frame.tsx`; the version puts `data-state={state}` on its root and styles `[data-state=hover]` / `[data-state=press]` beside its real `:hover` / `:active` (a selector strong enough to beat the site's own `a` rules: `a.cta`, not `.cta`).
   - **`--scroll`** for a part driven by scroll (a pinned first screen, a line that fills as you scroll): frames keep the window height (900, 844) and scroll inside by wheel; each card gets 스크롤해 보기 (top to bottom and back, about 4 s), and 다시 보기 does it too.
   - **`--mode page`** for what spans the page (the menu, section moves, the loader): each card loads the staging home itself (`?part=<part>:<n>`) at 1440×900 and 390×844, scrollable, with 스크롤해 보기. Needs staging built first and `--home`: copy `site/staging` into the board folder as `site/` and pass `--home site/index.html`, so the folder publishes whole.
8. **Quick check, then show.** **Quick check only at this stage** (the owner's rule, 2026-12-14: "시안 단계는 빠르게 먼저 보여주는 걸로"): open each page at 1440 only, confirm it renders with no page error and no sideways scroll, take one screenshot and look at it yourself. Nothing else runs before showing. For the board: every card has its 가져온 곳 line and the board opens at 1440 with no page error. Once the owner picks a version, run the full checks on it alone before it goes into the page: the version in its frame and on the staging home (`?part=`) at 1440, 720, 390 and 360, no page errors, no sideways scroll, nothing off screen, reduce motion shows a still complete state, and `layout-audit/scripts/check-all.js --quick` on the staging home passes as before.
8b. **Build the asset gallery** so the owner sees what each part stands on: `node skills/component-sources/kit/part-assets.mjs <project> [--out <dir>] --title "부품별 자료"` (one tile per photo, logo, figure, mark or video, part by part and for the page's other sections, with 채움 / 기다림 / 제안 chips; paths and version numbers only on hover or a fold). Publish it beside the board.
9. **Show the board** (publish it as one folder; the board, `frame/` and nothing else) and ask one question: which to keep, or what to mix.
10. **Record the pick.** Save the owner's pasted JSON as `.design/parts/<part>.json` and write `.design/parts/<part>.md`: the brief, the pick and the owner's words, the mix if any, what was left out. Set the picked version in `index.tsx` (a mix becomes a new version, shown once more before it is picked). Values judged by feel (timings, sizes) go into `.design/params.json` and onto the **tuning-panel** skill's panel, not into the version file. Delete nothing: unpicked versions stay in the folder for the record and stay out of production by step 6.

## Rules

- Motion and structure come from what was measured or copied (step 3), and each version says so in `@from`. No made-up durations, springs or curves.
- No invented numbers, statistics, client names or data. Counts in a drawing (three stairs, five loops) are shapes, not claims; no label states them as facts.
- No fake screens and no decorative extras the owner did not ask for: no subtext, badges, shapes or grounds added to make a version look full.
- Plain Korean (the project's language) on everything the owner sees: the board, each `@say` line, the report. No library or component names.
- Reduce motion is respected with the project's `follow|show` setting (`.design/kit/config.json › reducedMotion`, read by the kit): under reduce each version shows a still state that still says the whole idea (all steps visible), never a frozen half-way frame. The board's 움직임 줄인 화면 shows it.
- One part per board, 6 to 8 versions. Fewer is not a choice; more is noise.

## Outputs

- `site/src/parts/<part>/` (`section.tsx`, `frame.tsx`, `brief.md`, `sources.md`, `v01…vNN.tsx`, `index.tsx`)
- The board folder (`index.html`, `frame/`), default `.design/parts/<part>/board/`
- After the owner picks: `.design/parts/<part>.json` and `.design/parts/<part>.md`
