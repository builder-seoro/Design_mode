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

1. **Get references from the owner. This is required; do not start the moodboard without them.** References the agent finds alone are not enough: the owner's eye picks them. If none were given, prepare three lists from `.design/soul.md`, `.design/content-map.md`, `.design/owner-words.md` (create it if missing) and the owner's taste in `owner/taste.md` and `owner/projects/<project>.md` (what the business is, who it is for, the mood and colours the owner asked for, what they turned down), then ask in one short Korean message:
   - **Awwwards: 5 to 8 recommended sites, each linked, with one plain line on what to look at** ("스크롤하면 장면이 옆으로 넘어가요", "밝은 바탕에 큰 글자 하나"). Pick sites close to this project's kind of business and the owner's words, not just famous ones, and mix structures (a pinned scroll scene, a calm text-led page, a product shown in a device, …). Open every site before you list it and drop one that does not load, is gone, or is dark and heavy when the owner asked for light. Under the list, give one or two Awwwards category or collection links that fit the business (for example the business, technology or animation categories under `https://www.awwwards.com/websites/`), opened and checked the same way. If this environment cannot reach awwwards.com or the sites, say so in the message ("이번에는 Awwwards 접속이 끊겨서 열어 보지 못했어요. 직접 둘러보고 링크를 보내 주셔도 좋아요") and give only the links you could open, which may be none.
   - **Pinterest: 4 to 6 search keywords for this project, each a ready search link** (`https://www.pinterest.com/search/pins/?q=<keywords>`, words joined with `%20`). Write them in English, because Pinterest's design boards are mostly tagged in English, with the Korean meaning beside each: the business kind plus "website" ("b2b saas website", "consulting landing page"), the mood the owner described ("minimal white website", "playful web design"), and the parts they care about ("scroll animation website", "hero section typography"). One line each on why that search. Pinterest often needs a login or is blocked from an agent's network: try one link, and if it does not open, say in the message that the results were not checked.
   - **Dribbble: 4 to 6 recommended shots, each linked, with one plain line on what to look at, plus 2 or 3 ready search links** (`https://dribbble.com/search/<keywords>`, words joined with `-`). Shots are designers' screens and short motion clips, good for a hero, a card, a diagram or a motion idea. Choose them the same way: close to the business and the owner's words, opened before listing, dropped if they do not load or go against what the owner asked for (dark and heavy when they asked for light, colours they did not choose). For a video shot, take several frames about a second apart and look at all of them: one screenshot can catch a blank first frame. Shots are mostly single screens, so they cannot show a page's scroll structure; say so when Dribbble stands in for Awwwards. A shot is a picture, not a live site, so it shapes the look and the idea of a motion but is never measured; when a shot links to a live site, offer that link too. When Awwwards cannot be reached from this environment, Dribbble's list carries the recommendations and the message says so. Open Dribbble in a real browser (Playwright): a plain fetch gets only its security check and an empty page; shot links are the `/shots/<number>-…` ones.
   Then the message, for example:
   > 마음에 드는 사이트를 직접 골라 주세요. 아래에서 둘러보고 좋은 걸 링크로 보내 주시면 돼요. 사이트 3개 이상, 하나마다 무엇이 좋은지 한 줄씩 적어 주세요.
   >
   > **움직이는 사이트 (Awwwards에서 골라 봤어요)**
   > 1. <사이트 이름> <링크>: 스크롤하면 화면이 붙잡히고 카드가 옆으로 지나가요.
   > 2. …
   > 더 보기: <카테고리 링크>
   >
   > **화면과 움직임 아이디어 (Dribbble에서 골라 봤어요)**
   > 1. <작품 이름> <링크>: 첫 화면 큰 글자 아래로 점이 모였다 흩어져요.
   > 2. …
   > 더 찾아보기: "saas landing page" <검색 링크>
   >
   > **분위기 사진 (Pinterest, 선택)**
   > - "minimal white b2b website" (깔끔한 흰 바탕 기업 사이트): <검색 링크> : 흰 바탕 기업 사이트에서 글자와 여백을 어떻게 쓰는지 볼 수 있어요.
   > - …
   >
   > 예: "2번처럼 옆으로 넘어가는 게 좋아", "색이 밝아서 좋아"
   - Wait for them. At least three live site links are needed, because motion and structure can only be measured on a live site, not on a picture. A Pinterest pin or a screenshot of a website counts as a picture: ask for the site's own link if they want its motion.
   - Record each link with the owner's line in `.design/owner-words.md` under References. A link with no line gets one short question ("이 사이트는 어떤 점이 좋으셨어요?"); do not guess why they like it.
   - The listed Awwwards sites and Dribbble shots are suggestions, not picks: only the ones the owner sends back or says they like go on. If the owner asks you to choose ("너가 찾아봐"), send 6 to 10 more, opened and checked the same way, with one plain line each, and let the owner keep the ones they like.
2. Save each one under `.design/moodboard/`. For a URL, capture screenshots of the whole page at desktop and phone widths (`node skills/moodboard/scripts/capture.mjs <url> .design/moodboard/<name>`: scroll frames at 1440 and 390, fonts, colours, heading sizes and the hosts that failed). Look at each capture: a reference that came out incomplete (images or fonts from a host this environment blocks, such as `framerusercontent.com`) is listed in `analysis.md` as incomplete, with what is missing and the host, and read only from what loaded.
   When the owner asked you to find candidates ("너가 후보 찾아서 링크 보내줘봐"), record each one you found, and which the owner kept or turned down with their words, in `.design/owner-words.md` under References, with the date. `.design/` belongs to this run, so also propose the ones the owner kept for the project's note, `owner/projects/<project>.md` under `## References` (link, date, the owner's words), through **Recording taste** in the **design-mode** skill; a rerun of the project reaches them from there.
3. Describe each reference on its own: layout, type, colour, density, imagery, motion.
4. **Record and measure every live site reference**, not only the ones whose motion the owner praised: a later part may borrow from any of them, and nothing about motion is guessed from screenshots. Record, turn the recording into sheets and read them, then measure:
   - `node skills/moodboard/scripts/record.mjs <url> .design/moodboard/<name>` records the page at 1440×900 while real wheel input scrolls it, with a log of the scroll position against the recording time. Read frames from the video at the times the log names: that is where structure (a pinned section, a strip that vertical scroll moves sideways, a scene that changes while the page holds) is seen. The video is not committed.
   - `node skills/moodboard/scripts/frames.mjs .design/moodboard/<name> [step=0.5]` turns the recording into contact sheets (`motion/sheet-NN.jpg`, twelve frames each, every frame labelled in red with its time and scroll position) plus `motion/frames.json`. Look at every sheet in order and write in `analysis.md` what moves, when and how (what holds while the page scrolls, what slides in from where, where a pinned section starts and ends). Use a smaller step (0.2) with from/to around a moment that changes fast. The scripts are in `skills/moodboard/scripts/` (Playwright from the project or `NODE_PATH`; paths below are from the pack root, output paths from the project):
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
