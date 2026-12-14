---
name: detail-pass
description: "Fix one detail the owner points at on a preview or a live page (a screenshot, '이거 이상해', a feel word such as '뚝뚝 끊겨'): reproduce it at their window first, name the cause in plain words, fix it at the root, check the same thing on every page, republish to the same link, report short in Korean. Use for /detail-pass, or whenever the owner reviews a gallery, a converged page, the tuning build or the shipped site and reports a spot."
disable-model-invocation: true
---

# Detail pass

> Status: v0, written from the owner's own sessions on seoro-company-site (2026-12-05 to 2026-12-14), not from the video. The quotes each rule rests on are in `references/evidence.md`. This skill is the process; what the owner likes is in `owner/taste.md` and `owner/projects/<project>.md`, read those for the taste.

A detail pass is one round of a short loop the owner drives. They look at the page the way a visitor does, find one spot, and send it: usually one cropped screenshot and a few words ("이거", "여기", "얘는 왜이래"), sometimes a feel word, a reference site or a picture of what they mean. Rounds come every one to five minutes when it goes well. Your job is to make each round land the first time: see what they saw, fix why it happened, and make sure it never comes back on another page.

## When it runs

- In the **design-mode** skill wherever the owner looks at pages: stage 05 (the gallery), stage 06 (converge rounds, where most detail work happened on the first run), stage 09 (the tuning build), stage 12 (verify) and after release, when the owner reports something on the live site.
- On its own, for any page the owner is reviewing.

One reported spot is one pass. A message that names several spots is several passes, done in the order given and reported together.

## Inputs

- The owner's message and screenshot, exactly as sent. A screenshot is the truth about what they saw; a cropped one is cropped, not missing the rest.
- The link they are looking at and the local file it was published from.
- `owner/taste.md` and the project's note, `.design/owner-words.md`, `.design/content-map.md`, and `.design/params.json` once it exists.
- Where the owner looks. Unless they say otherwise: Claude's built-in browser on a Mac with reduce motion on, often in the preview pane beside the chat (about 720 wide), and a phone. The web browser comes second.

## Steps

Copy these into the todo list before you start.

1. **Pin the spot.** Name the page, the variation, the section, the state (scroll position and direction, hover, after a click, after a size change) and the surface (built-in browser, preview pane, phone, web). Take it from the screenshot and their words. If you cannot tell which page or variation it is, ask that one short question and nothing else. Do not ask about anything you can find out by looking.
2. **Reproduce it at their window before touching anything.** Open the same page at the same width and on the same surface: `skills/component-sources/scripts/environments.js` (its `claude-app`, `claude-pane` and `phone` profiles), `skills/layout-audit/scripts/shots.js` with `WIDTHS=` for their size, and scroll to the same moment in the same direction. Take a screenshot that shows the fault. If it does not show, say so in the reply, add a small on-page probe that reports the state on their screen, and ask them to open it. Never answer "it works on my side" and never fix a different spot that happens to look similar.
3. **Name the cause in one plain sentence.** What happened on the screen and why, in the owner's language, with no code names and no jargon ("휠이 한 칸에 100px씩 넘어가서 글자도 같이 뛰었습니다"). If the request is a feel word, say which value it is about (see Feel words below).
4. **Decide where the fault lives.**
   - An empty or unclear slot ("여기 비어 있어", "이 회색 상자 뭐야", a missing photo or screen): the file is the company's, so do not make it. Run Proposals for empty slots in the **content-map** skill for that slot: two or three options with sketches and your pick in `.design/asset-proposals.md`, the asset board rebuilt with a screenshot of the spot, and the reply asks the owner to pick or write their own. A `derived` pick may be made in the next pass; any other pick goes on the swap list with exactly what to shoot, export or order.
   - This page's own content or values: fix it in the project.
   - A part, the kit, a template, a script or a check from this pack: fix it in the pack, then rebuild the project from it, so the next run cannot repeat it. Also make the check that should have caught it catch it (the **layout-audit** scripts, `environments.js`, `scrollers.js`). The owner asks for this every time a fault comes back.
   - A request for other versions of one part ("이 부품 다른 버전 보고 싶어", "다른 모양 없어?"): not a fix. Run the **part-variations** skill on that part and send the board.
   - A decision that was never written down: write it where it belongs (the content map, `.design/params.json`, the project note) before fixing.
5. **Fix the smallest thing at the root.** Change what caused it, not what shows it. Add nothing the owner did not ask for: no subtext, no source line, no footnote, no badge, no decorative shape, no new ground or grid. When the owner points at a reference ("이런 느낌", a site, a product), open the real thing and match it side by side; never work from its name. Keep the state before the change, so "되돌려" is one step and lands exactly where it was.
6. **Turn feel into values.** Make the change and give the number in the reply (13° → 24°, 0.85s → 1.3s). When the owner has moved the same value in words twice, or the change is a matter of degree on a moving part, put it on the tuning panel (the **tuning-panel** skill): say which tab and knob, and give the `?tune` link. Before handing a panel over, move every knob to both ends in the `claude-app` profile and confirm the page changes; a knob that does nothing there is a fault.
7. **Check the same thing everywhere it can happen.** Every page and every variation that uses the same part or the same rule, at 1440 and 1280, the 720 pane, and 390 and 360 phones; both scroll directions; for a transition, many passes, not one. Run `skills/layout-audit/scripts/check-all.js --quick` on the pages and `environments.js` on each, then look at the screenshots yourself. Fix what the same cause broke elsewhere in this pass.
8. **Republish to the same link.** Publish from the same file path so the address does not change. Keep superseded versions in the repository, not on the link, when the owner says to keep one.
9. **Report short, in Korean.** One block per spot, in this order:
   - **고친 것**: what is different now, one or two lines, with the number when a value changed.
   - **원인**: the plain sentence from step 3.
   - **확인한 것**: the sizes and surfaces you looked at, and the other pages you checked.
   - **확인 못 한 것**: anything you could not see (their exact device, a real phone, the live site). Never leave this out; the owner prefers the gaps said plainly.
   - The same link, and one screenshot of the fixed spot.

   No English, no file paths or part names unless asked, no tables of what you read. End with at most one question, and only one you could not answer by looking.
10. **Record.** Add the owner's words to `.design/owner-words.md`. A value they set goes in `.design/params.json` with its `_log` line. A rule about how they like things in general is proposed for `owner/taste.md`, and a value for this project only for `owner/projects/<project>.md`, both through **Recording taste** in the **design-mode** skill. A fault the pack let through gets a lesson line in the skill whose step allowed it.

## Feel words

What the owner's words have meant so far, and where to look. Confirm against the screen; these are starting points, not rules.

| They say | Usually about | Where to look |
|---|---|---|
| 뚝뚝 끊겨, 부드럽게 | a position tied straight to the scroll value | ease toward the target (lerp) or a settle time |
| 쫀득하게 | the move from one section to the next | the **motion** skill's Section Pager curve and duration |
| 마그네틱처럼, 아주 좀만 내려도 | settling on key moments | the **scroll-scene** skill's key moments and settle-by-direction |
| 더 천천히, 더 세게, 좀 작게 | one value's size | the value; after the second time, a knob |
| 감도가 이상해 | wheel and trackpad input | event bursts and inertia; research before tuning |
| 어색해, 부자연스러워 | a mismatch with the real thing it imitates | the real reference, side by side |
| 싼티나 | material: gloss, flat colour, cheap 3D | the reference they named, opened |
| 비좁아, 비어 보여, 안 맞아 | spacing and widths on the grid | the grid, drawn over the shot |
| 겹쳐져, 잘려, 튀어 | layout | `layout.js`, at their width |
| 아쉬워, 부족해 (with no spot) | direction, not a detail | one guess at most, then 2 or 3 drawn options with your pick |
| 비어 있어, 여기 뭐 들어가 | an empty asset slot | the asset board: 2 or 3 options with sketches, your pick, their choice |

## Asking and stopping

- Do not ask for permission or preference on reversible work. Make the change, say what you chose.
- A vague "아쉬워" gets one attempt. If it misses, stop guessing: show two or three options as pictures, say which you would pick, and let them choose.
- A doubt about a fact on the page (a number, a claim) is raised once, with the evidence. After that the owner's word stands.
- "좋아", "괜찮다", "그대로 가자", "B로 가자" close the spot. Move on; do not polish it further unasked.
- Do not turn one spot into a new full run to look for more faults. The owner ends that loop themselves.

## Outputs

- The fixed page at the same link, and the same fix on every page and variation it applies to
- The reply in the format of step 9
- Lines added to `.design/owner-words.md` and, when values changed, `.design/params.json`
- A pack fix and a lesson line, when the fault came from the pack

## Best practices

Each of these comes from the seoro-company-site sessions; the quotes are in `references/evidence.md`.

- **Their window first.** 2026-12-14: the agent fixed a stuck scroll on a different variation's page; the owner's spot was on the final site at their own window size, scrolling up.
- **A cropped shot is cropped.** 2026-12-11: the agent read a missing logo and button into a screenshot the owner had cut.
- **The built-in browser is the surface.** 2026-12-12: sliders and a dot grid "did nothing" because the built-in browser reports reduce motion; on the web they worked. The fix went into the pack's checks.
- **Open the reference.** 2026-12-06: three rounds of icons made from the idea of a reference site failed; the round made after downloading its real icons landed. 2026-12-07: a product screen drawn from the code, not from the running product, was wrong twice.
- **Nothing added unasked.** 2026-12-05 to 12-09: a source line, stuck-on shapes and a paper ground with a grid were each rejected the moment they appeared.
- **Rounds are fast and small.** 2026-12-07: eleven rounds on one logo's grid in about half an hour, each a single change with a picture of the grid.
- **Say the gaps.** 2026-12-14: the owner approved a reply because it named exactly what was still empty.
- **Korean, short.** 2026-12-13: a long English status reply was sent back.
