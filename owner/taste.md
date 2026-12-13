# The owner's taste, across projects

Read at the start of every run, before the moodboard and the component shortlist. A part or style turned down here stays out of every new project unless the owner brings it back.

**What belongs here:** how the owner likes things in general, true whatever the client. **What does not:** a value that belongs to one project only (its brand colours, the words its page argues about, a file path in its repository, a part's exact props as tuned for that site). Those go in `projects/<project>.md` beside this file, and a run reads that note only for the project it names. A new client never inherits them: if a project note's value looks right for another project, it is proposed to the owner as a choice, not applied.

**How it changes:** this file lives in the pack's repository and the owner keeps it in git. A run reads it and never edits it, except through **Recording taste** in the **design-mode** skill: the entry is proposed to the owner in one line, and written only after their yes, with the project, the date and their words. Never under a delegation. A choice is written with its values (props, colours, timings), not only its name: on the 서로AI test run (2026-12-12) "Antigravity as a dot ring" came back with 260 dots instead of 1500, because only the name had been kept. Values that are specific to one site go in that project's note, and the entry here points to it.

## Turned down
- **Ballpit (React Bits) — a heap of 3D balls on the first screen.** seoro-company-site, 2026-12-06: tried at the owner's suggestion ("이런거 도입해보는건 어때?"), then dropped for the dot ring ("B로 가자"). It came back in the AIMakingSpace test run (2026-12-11) because nothing carried the rejection across projects; the owner called it "전에 반려했던 이상한 모션".
- **A paper-coloured ground with a fine grid.** seoro-company-site: "종이색 바탕과 가는선 격자는 뭐야 그런얘기한적 없는거 같은데".
- **Small source lines and footnote-like subtext.** seoro-company-site: "그런 쓸데없는 서브텍스트 주석같은 것들이 다 AI Slop디자인처럼 보여".
- **Shapes stuck on with no meaning.** seoro-company-site: "이런건 왜 붙은거야".
- **Glossy or cheap-looking 3D objects.** seoro-company-site, illustration rounds: "좀 싼티나", "별론데"; settled on clay figures.
- **Animating each section's contents when the ask is the move between sections.** seoro replay, 2026-12-11.
- **Library parts used with their defaults** (a logo squeezed into a nav's image slot, floating bubbles). seoro replay, 2026-12-11.
- **Splitting one thing into many entries.** "왜 다 이렇게 나눠놓은거야".

## Chosen
- **Antigravity (React Bits) as a dot field or ring on a light ground**, over Ballpit. seoro-company-site, 2026-12-06. A candidate the owner has liked, not a default for every project; its colour and exact props were tuned for that site and are in `projects/seoro.md`.
- **Apple-style floating scrollbar**, the one Scroll component. 2026-12-11.
- **Section-to-section move with give ("쫀득하게")**, also under reduce motion. 2026-12-11. The owner's default for the `section-pager` page preset is on (see Page presets in the **design-mode** skill). Values: the **motion** skill's Section Pager defaults (`expo.out`, 0.85s; under reduce motion 0.45s `power2.out`). The owner has not yet tuned these by hand; when they do and say the values hold beyond that project, write them here.
- **Every home section one screen tall.** "그게 가장 큰 퀄리티 차이로 느껴져". 2026-12-11. The owner's default for the `full-screen-sections` preset is on.
- **The page's own bar is the floating one (`PageScroll`).** 2026-12-11. The owner's default for the `page-scroll` preset is on.
- **Previews of a behaviour on grey glass boxes**, placeholder pieces only where contents move. 2026-12-11.
- **Library parts (React Bits, shadcn, Astryx) adapted to the spec**, a different part per variation. 2026-12-11.
- **Reviews in Claude's built-in browser first** (Mac, reduce motion on). A preview must look and react there as it does in a web browser: "내장브라우저도 동일하게 보이도록", "앞으로 이런 일 안 일어나게 해야돼". 2026-12-12.
- **Talk to the owner in plain, short Korean; one question at a time.** This is how the run speaks to the owner. The site's own language is set per project in the content map.

## Per project

Values that hold for one project only. Read the note for the project you are running; ignore the others.

- `projects/seoro.md`: 서로AI (seoro-company-site and its test runs): the brand blue, the red word, the shipped Antigravity values and where they live.
