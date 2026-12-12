---
name: component-sources
description: "Connect the component libraries a run may use (React Bits, shadcn/ui, Astryx), build one catalog from them, shortlist parts for each role from what the owner has asked for, and compose variations from those parts. Use for /component-sources, at the start of every design-mode run, in the moodboard stage, and whenever a page needs a background, a nav bar, buttons, a dark-mode switch or any other ready part."
disable-model-invocation: true
---

# Component sources

> Status: v0, written 2026-12 at the owner's request after the first real run (seoro-company-site). The setup, the catalog, the fetch script and the kit were run once on a test variation (React Bits Aurora, PillNav and BlurText, an Astryx Button, the Scroll component, dark and light). The shortlist and the board have not been through a real run yet. Not in the video.

On the first run the owner found the parts by hand: a ball pit and an antigravity field for the opening screen, a layered shadow for panels, a nav bar that shrinks into a floating pill. Each was good, and each came from the owner browsing a library. This skill makes the agent do that browsing: it knows what the libraries hold, reads what the owner has asked for, and brings the parts that fit, already assembled into pages. The owner still chooses.

## Sources

| Source | What it has | Licence | Reached by |
|---|---|---|---|
| React Bits (reactbits.dev) | about 420 parts: backgrounds, text motion, nav bars, cards, cursors, galleries, sounds | MIT + Commons Clause: use in a site or product, paid included, is allowed; selling the part itself is not | shadcn registry `@react-bits`, through the shadcn MCP server or CLI |
| shadcn/ui (ui.shadcn.com) | about 65 plain interface parts: button, dialog, tabs, form fields | MIT | shadcn MCP server or CLI. Needs Tailwind in the page |
| Astryx (Meta) | about 180 typed parts with themes and dark mode, plus page templates | MIT, beta | its own MCP server or CLI (`npx @astryxdesign/cli`) |
| Scroll | the one scrollbar | Apache-2.0 (ui-sdk) | the **scrolling** skill. Required |

React Bits Pro (pro.reactbits.dev) is paid; use it only if the owner has a licence.

## Steps

Copy these into the todo list before you start.

### Setup, once per run, at its start

1. Copy `references/mcp.json` to the project's `.mcp.json` (merge if one exists) and `references/components.json` to `components.json` (merge the `registries` key only). Commit both, so every later session of this project starts with the servers. A session that is already running does not load new MCP servers; use the CLIs below until the next session.
2. Check each source can be reached: `node scripts/catalog.mjs .design/components`. Behind an HTTPS proxy, prefix `NODE_USE_ENV_PROXY=1`. A source shown as unreachable is a host the network does not allow (`reactbits.dev`, `ui.shadcn.com`, the npm registry). In a cloud session, ask to allow that exact host; do not look for the same parts elsewhere.
3. Install the kit once: `npm install` in `kit/`.

### Shortlist, in the moodboard stage

4. Read the requirements: `owner/taste.md` (the owner's rejections and choices across projects), `.design/soul.md`, `.design/content-map.md`, `.design/moodboard/analysis.md`, everything the owner said they liked or rejected, and `DESIGN.md` if a later stage is redoing this.
5. List the roles the site needs. Usually: background or first-screen motion, nav bar, buttons, dark-mode switch, headline motion, cards or panels, a gallery or case row, footer, form fields, scrolling. Add a role only when the content map has something for it.
6. For each role pick two to four candidates from `.design/components/catalog.md`. Drop anything the owner has already turned down, in this project or any earlier one (`owner/taste.md` at the root of this pack), and keep anything they already chose. Each pick cites the owner's words, a soul line or a reference it answers. A pick that answers nothing is not made. Prefer fewer, calmer parts: one moving background per page at most, motion that respects reduced-motion.
7. Write `.design/components/picks.md`: role, candidate, source and exact id (for example `@react-bits/Aurora-TS-CSS`, `@astryxdesign/core/Button`), why, and the licence. Once a part is tuned (sizes, counts, colours, speed), write the props there too; a part with its default props is a different part.
8. Build a board: one page that shows every candidate live, grouped by role, with dark and light. Fetch React Bits parts with `node scripts/fetch.mjs <dir> <Name...>`, install the packages it prints with `npm install --no-save` in `kit/`, write `src/main.tsx`, and build with `node kit/build.mjs <dir>`. Show it with the moodboard analysis. The owner can strike a candidate or add one; record that in `picks.md` with their words.

### Compose, in the diverge stage

9. Each variation is built from the shortlist, each part changed to fit the owner's spec (props first, then a wrapper, then an edit to the vendored copy; the licences allow changes): a different combination per variation, recorded in its `rationale.md` (which part fills which role). Use the kit: fetch, write `src/main.tsx`, build to `index.html`. The page is wrapped in `PageScroll` and every inner scrolling region is `Scroll` (both from `"@design-mode/scroll"`).
10. Give every variation a tuning panel for its main parts: `import { useTune, TunePanel } from "@design-mode/tune"`, one `useTune(part, knobs, plainNames)` per part with the props worth adjusting (size, count, shape, colour, speed) and plain Korean names for the owner, and `<TunePanel />` once. Give the part `key={JSON.stringify(t)}` and `intro={false}`: many parts read some props only when they start (point colours, counts), so without a restart those knobs do nothing, and without `intro={false}` every change replays the part's fade-in. Mark knobs that only show under the pointer or over time in their names ("(마우스를 올리면 보여요)"). Put only knobs the owner can judge by feel on the panel; a reaction that acts within a small radius gets its reach and strength as knobs too, or its modes look the same. Before handing the panel over, move every knob to its ends and check the screen changes. Previews show full motion even when the browser reports reduce motion (`?motion=reduced` shows the reduced version); build the real site with `kit/build.mjs --production`, which always follows the visitor's setting. Values persist in the viewer's browser; "값 복사" gives JSON the owner pastes back. Write pasted values into `picks.md` as that part's props.
11. Keep a copy of every fetched part's source under `.design/components/vendor/<Name>/`. The registries change; the copy makes a rerun produce the same page.
12. The gallery shows each variation's parts beside it, so a pin also says which parts were liked.

### Carry into the build

13. Install the chosen parts into the real project from the same ids: `npx shadcn@latest add @react-bits/<Name>-TS-TW` (or `-TS-CSS` without Tailwind), `npx shadcn@latest add <name>` for shadcn, `npm install @astryxdesign/core` for Astryx. Compare with the vendored copy; the build uses the version the owner saw.
14. Put the licence notices beside the parts (React Bits needs its notice kept) and list every part and its licence in `.design/build.md`.

## Outputs

- `.mcp.json` and `components.json` in the project
- `.design/components/catalog.json`, `catalog.md`
- `.design/components/picks.md`, the board, and `vendor/`
- Each variation's parts listed in its rationale

## Tools

- `scripts/catalog.mjs <out-dir>`: one catalog from all reachable sources, grouped by a guessed role. The guess is a starting point; read the descriptions.
- `scripts/fetch.mjs <dir> <Name...>`: copies React Bits parts (TypeScript + plain CSS) into `<dir>/src/components/`, and prints the npm packages they import.
- `kit/tune.tsx` (`@design-mode/tune`): the tuning panel: a tab per part at the top, its knobs in our Scroll below, ui-sdk sliders and switches, curves chosen from drawn cards, colours as swatches, pointer-only knobs as an icon with a tooltip (write "(마우스를 올리면 보여요)", "(누르면 보여요)" or "(움직일 때 보여요)" at the end of a name), previous/next buttons on the section-move tab, reset per tab. Knobs: `[value, min, max, step]` slider, `"#rrggbb"` colour, boolean switch, `[value, [options]]` choice.
- `kit/motion.tsx` (`@design-mode/motion`): the **motion** skill's parts (`skills/motion/src/motion.tsx`) plus `<TunedSectionPager />` once after the page (its panel shows only the time and the curve, the two the owner can feel): one physical gesture moves one section. Wheel deltas are summed per gesture and fire once past a threshold (50px); the next move waits until the wheel has been quiet for 220ms, so a trackpad's momentum tail cannot skip sections; the glide starts at once and settles softly (`expo.out`, 0.85s); tall sections and inner scroll regions read normally; touch pages on release by distance or flick speed. Speed, curve, threshold, quiet gap and squash are on the tuning panel. `<SectionMotion />` (pieces revealed inside each section) is there too, but it is not what landing pages need by default.
- `@assets/…` in a variation resolves to the nearest `assets/` folder above it, so image imports survive the move from variations to converged to the site.
- `scripts/environments.js [--production] <page.html…>`: opens each page as a web browser, as Claude's built-in browser (reduce motion on, storage blocked, its user agent, pixel ratio 1), as the same browser 720 wide (the preview pane beside the chat) and as a phone; reports whether reduce motion is seen, how much the first screen changes as the pointer moves, one wheel notch, the panel and errors, then SAME or DIFFERS (exit code 1 on DIFFERS). Run it on every preview before showing it. On the built site add `--production`: the site follows reduce motion on purpose, so only the wheel, panel and errors lines are compared. Needs Playwright and python3 with Pillow.
- `kit/build.mjs <dir> [--title ...]`: bundles `<dir>/src/main.tsx` and its CSS into one `index.html` that opens from disk, with one React for everything and the Scroll component and its sheet included.

## Best practices

Each of these comes from the run named beside it.

- **The owner picked these by hand on the first run; the agent should have offered them.** seoro-company-site: React Bits' Ballpit was tried on the opening screen and Antigravity became the second candidate (`.design/converge.md`), a panel's layered shadow was taken from a React Bits panel, and the nav bar that narrows into a floating pill was the owner's own request. All came after the owner went looking.
- **Never add a style nobody asked for.** seoro-company-site: a paper-coloured ground with a fine grid appeared in a mock, and the owner asked where it came from; nobody had asked for it. That is why every pick cites its source.
- **Check the licence the day a part is picked.** seoro-company-site: Antigravity carried a "check the licence before this ships" note for days. React Bits is MIT + Commons Clause; a site may use it, nobody may sell the part.
- **One React per page.** While writing this skill: an Astryx part and a React Bits part in one page showed a blank screen ("Cannot read properties of null (reading 'useId')") until the kit pointed every import of React at one copy.
- **A rerun lands close, but only as close as the records.** seoro-company-site, replay test 2026-12-11: four variations were built from the soul, the content map, the moodboard analysis and the owner's quoted words, without seeing the site. All four kept the light ground, black and one blue, the exact headline, the pill menu and a dot field. They missed three things, each traced to the records: Antigravity came out as blue dashes, not the tuned ring of dots, because its props were never written down; one variation used Ballpit, which the owner had already turned down, because the shortlist did not drop rejected parts; and step names and FAQ answers were invented where the content map had none.
- **Knobs come with the variations, not after the build.** Same replay: the owner asked for sliders as soon as the gallery appeared. With a panel on the first-screen part, Antigravity changed from blue dashes to round dots (shape "sphere", larger size), close to the site's tuned look, in two moves.
- **A library part is a starting point, not the owner's spec.** Same replay: every variation dropped in React Bits' PillNav or GooeyNav with its defaults: a logo squeezed into a circle meant for an image, separate floating bubbles, no dropdowns, menus wrapping or running off the side at 700px. The owner asked why the nav looked so odd. The spec (full width at the top, narrowing into a floating pill on scroll, 서비스 and 교육 with sub-items, 문의 as a button) was in an earlier approved content map, not the current one. The fix kept the library part and changed it to the spec: PillNav without its logo slot, joined and surface-less, plain items with its gliding blue highlight, inside a full-width bar that narrows into a pill on scroll, with dropdowns added around it. Adapt the part; do not replace it with a handmade one unless no part comes close.
- **Each variation gets its own part for the same role.** Same replay: after the nav was fixed once, the owner pointed out that each variation could use a different nav. The four became PillNav, GooeyNav, CardNav and Astryx's DropdownMenu, each inside the same spec.
- **Anything added to a part must be inside what the part measures.** Same replay: a caret added with CSS after the menu label made PillNav's blue hover pill land off-centre with its white text cut, because PillNav measures each item and draws the white text in a second layer that the caret was not in. Passing the caret as the item's own icon fixed it. After adapting a part, hover every item at the top and after scrolling, and check the highlight sits on the item.
- **A rejection outlives its project.** AIMakingSpace test run, 2026-12-11: Ballpit, dropped by the owner on seoro-company-site, was shortlisted again because the new project's records did not carry it, and became the base of the final page. Rejections now live in `owner/taste.md`, read before every shortlist.
- **A shared part must not assume the page's ids.** Same replay: one nav was shared by four variations and its 문의 button pointed at `#contact`; only one variation had that id, so in three it did nothing. It now finds the page's form. Click every button in every variation before showing them.
- **A part's own stylesheet comes with it.** Same replay: Astryx's DropdownMenu showed as bare browser buttons in a variation that had not imported `@astryxdesign/core/astryx.css`.
- **Departure dims only the last part of a section's exit.** Same replay: with the fade starting when a section's bottom reached the middle of the screen, a tall FAQ on a phone was dimmed while it was still being read. It now starts at 40% from the top and stops at half opacity.
- **"Motion between sections" means the move, not the contents.** Same replay: asked for motion when passing from one section to the next, the agent first animated each section's contents as they arrived. The owner meant the page itself gliding from one section to the next with some give. Ask which, or show both, before building.
- **Section paging needs gesture detection, not event handling.** Same replay, after research (lethargy-ts, GSAP Observer, Lenis snap, fullPage.js issues): the first pager moved on any wheel event over 4px, unlocked 120ms after its glide and used `expo.inOut`. The owner said the feel was off. A Mac trackpad sends one flick as dozens of events plus about a second of momentum, so sections skipped; a slow-starting ease felt like lag. Grouping deltas per gesture, waiting for quiet before the next move and an ease that starts at once fixed both. Test with a simulated flick (a rising then decaying run of deltas 16ms apart): one flick must move exactly one section.
- **A knob that changes nothing is worse than no knob.** AIMakingSpace test run, 2026-12-12: the owner moved sliders and felt nothing. Measured at their extremes, about half changed nothing on screen: parts read colours and counts only at start, restarts replayed a fade-in, and some knobs act only under the pointer. Restarting on every change (`key`), skipping the intro and labelling pointer-only knobs fixed it. The section-move duration did change (0.76s to 1.36s) but `expo.out` does almost all its movement in the first third, so a longer duration is hard to feel; the curve changes the feel far more than the time.
- **A part that draws only when woken can sleep forever in an embedded browser.** AIMakingSpace test run, 2026-12-12: DotGrid reacted in a web browser and not in Claude's built-in one, while Particles and Antigravity reacted in both. DotGrid draws only when the pointer or an IntersectionObserver wakes it and skips frames while it believes it is off screen; the other two draw every frame. The vendored copy now treats a pointer over the grid as proof it is visible and re-measures a zero-sized canvas. The panel's "이 브라우저 진단" lists what the browser reports (reduce motion, visibility, pointer type, WebGL), so such a difference can be read off the owner's screen.
- **Claude's built-in browser reports reduce motion when the Mac has it on.** AIMakingSpace test run, 2026-12-12: the panel's diagnostics read "동작 줄이기 켜짐" in the built-in browser (Claude/18) and not in the web browser, and DotGrid switches its reaction off entirely under that setting. A preview button to ignore it was lost on reload where storage is not kept. Previews now ignore it by default; the site build does not.
- **Check the viewer's reduce-motion setting before blaming the knobs.** AIMakingSpace test run, 2026-12-12: in Claude's built-in browser the knobs seemed dead, in a web browser they all worked. The built-in browser reported reduce motion, so the parts switched their motion off and the pager fixed itself at 0.45s. The panel now shows this and can ignore it for the preview.
- **Test in the owner's browser, not only in ours.** AIMakingSpace test run, 2026-12-12: every check passed in a plain headless browser while DotGrid was dead and the knobs felt inert in Claude's built-in browser, found only when the owner tried a web browser. `scripts/environments.js` now opens each page as a web browser and as Claude's built-in browser (reduce motion on, storage blocked, its user agent) and prints SAME or DIFFERS. On the broken build it printed DIFFERS (4.9 vs 0.4 under the pointer); on the fixed previews SAME.
- **A brief never overrides the owner's words.** Same replay: the brief said "black and one blue only", the owner had asked for "DX" and "원인" in red on one poster, and every variation followed the brief. Briefs now quote the records instead of restating them.
- **Node's fetch ignores the proxy.** While writing this skill: the catalog reported shadcn unreachable while `curl` reached it. `NODE_USE_ENV_PROXY=1` fixed it.
