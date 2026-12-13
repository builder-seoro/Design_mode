# The owner's taste, across projects

Read at the start of every run, before the moodboard and the component shortlist. A part or style turned down here stays out of every new project unless the owner brings it back. Add to it whenever the owner rejects or chooses something in any run, with the project, the date and their words. A choice is written with its values (props, colours, timings), not only its name: on the 서로AI test run (2026-12-12) "Antigravity as a dot ring" came back with 260 dots instead of 1500, because only the name had been kept.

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
- **Antigravity (React Bits) as a dot field/ring** on a light ground. seoro-company-site, 2026-12-06. Shipped values (the site's adapted copy, `components/marketing/motion/pit.js`): `{ color: '#2F5BFF', particleShape: 'sphere', count: 1500 (700 on phones), particleSize: 1.5, magnetRadius: 10, ringRadius: 8, fieldStrength: 9, waveAmplitude: 1, waveCount: 3, lerpSpeed: 0.05, autoAnimate: true, interactive: true, lightMode: true }` ("phones" means `innerWidth < 700`), plus three added to the adapted copy: `ambient: 0.28` (drift), `intro: true` (the dots gather on load), `clickBurst: true` (a click scatters them).
- **Apple-style floating scrollbar**, the one Scroll component. 2026-12-11.
- **Section-to-section move with give ("쫀득하게")**, on every page, also under reduce motion. 2026-12-11. Values: the **motion** skill's Section Pager defaults (`expo.out`, 0.85s; under reduce motion 0.45s `power2.out`). The owner has not yet tuned these by hand; when they do, write the values here.
- **One blue, `#2F5BFF`, on white with black text**; red only for the word the page argues about ("DX"). seoro-company-site.
- **Every home section one screen tall.** "그게 가장 큰 퀄리티 차이로 느껴져". 2026-12-11.
- **Previews of a behaviour on grey glass boxes**, placeholder pieces only where contents move. 2026-12-11.
- **Library parts (React Bits, shadcn, Astryx) adapted to the spec**, a different part per variation. 2026-12-11.
- **Reviews in Claude's built-in browser first** (Mac, reduce motion on). A preview must look and react there as it does in a web browser: "내장브라우저도 동일하게 보이도록", "앞으로 이런 일 안 일어나게 해야돼". 2026-12-12.
- **Plain, short Korean; one question at a time.**
