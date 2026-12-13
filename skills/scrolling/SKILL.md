---
name: scrolling
description: "Give every interface one standard for scrolling: what is allowed to scroll, how a scrollbar looks, how a region shows there is more, and what never happens (a scroller inside a scroller, a default grey bar, a page that moves behind a panel). Use for /scrolling, 'the scrolling looks bad', when building any screen with a list, a table, a side panel, a dialog or a row of cards, and before showing a page."
disable-model-invocation: true
---

# Scrolling

> Status: v0, written 2026-12 at the owner's request after the first real run (seoro-company-site): "scrolling is what always looks bad in the interfaces I get." The sheet and the checking script were run in a browser; the standard has not yet been through a whole project. Not in the video.

Scrolling goes wrong by default. Left alone, a browser gives every overflowing box its own thick grey bar, lets boxes scroll inside boxes, and moves the page behind a panel when the panel reaches its end. None of that is chosen; it is what happens when nobody decides. This skill is the decision, made once. Apply the **principle-one-source-of-parameters** skill: one component, `Scroll`, with three colour tokens.

**Required.** The **design-mode** skill makes this component the only scrollbar on every run: variations, mocks and builds alike. In plain HTML use `references/scroll-standalone.js` with `data-scroll="y" | "x" | "both"`; in React use `library/src/scroll.tsx`.

This is about scrolling as a surface. A section whose content is driven by scroll position is the **scroll-scene** skill.

## The standard

1. **The page scrolls. Almost nothing else does.** A screen has one vertical scroller. If a region is tall, the page grows.
2. **A region scrolls only for one of these reasons**, and says so with a class:
   - an app's fixed frame: a side list or a main pane beside navigation that stays put
   - a dialog or drawer whose content can exceed the screen
   - a table or code block that is wider than its column (sideways only)
   - a row of cards, tabs or chips (sideways only)
3. **Never a scroller inside a scroller on the same axis.** A list inside a scrolling pane grows to its full height. A dialog's body scrolls; nothing inside the body does.
4. **The bar is the one Apple's systems use.** No track, no arrows. A thin rounded bar floats over the content, appears while you scroll, fades out when you stop, grows a little under the pointer, and can be dragged. Its colour follows the ground it is on.
5. **The bar takes no space.** It appearing never shifts content. Leave a little inner padding at the edge so it does not sit on text.
6. **A sideways row shows its bar only while it moves**, like any other. It also shows there is more by letting the next item peek in.
7. **An edge with more content beyond it fades.** The fade goes when that end is reached.
8. **Scrolling does not leak.** Reaching the end of a region does not start moving the page behind it. While a dialog is open the page does not move at all.
9. **The page never scrolls sideways.** One row that is too wide is clipped at its own edge, not at the window's.
10. **A link into the page lands below the fixed header**, not under it.
11. **The page's own bar is the same bar.** When the project's page presets have PageScroll on (the default; see the **design-mode** skill's presets), wrap the page once in `PageScroll`: on a computer the page scrolls inside it with the floating bar; on phones and tablets it steps aside, because their own bar already floats and the browser toolbar must keep collapsing. It announces its viewport (React context `usePageScrollViewport()`, a `pagescroll:change` event on window, `getPageScrollViewport()`), so section motion rebinds whatever the mount order or pointer type, and the check scripts find it by `[data-page-scroll]`.

Scrolling is one thing. It differs only by direction, so there is one component, `Scroll`, with `axis="y"` (down, the default), `"x"` (a row) or `"both"` (a big table). A list, an app pane, a dialog body, a chat log, a row of cards and a wide table are all `Scroll`; they are examples, not separate parts.

## Inputs

- The screen or page, running.
- The project's colour tokens for light and dark grounds.

## Steps

Copy these into the todo list before you start.

1. Run `scripts/scrollers.js` on every screen (1440, 720 and 390 wide; `WIDTHS=720,390` to choose). It lists each element that really scrolls and what is wrong with it: NESTED, NOT-SCROLL (scrolls without the component), LEAKS, PAGE-X, TWO-BARS. It then opens each menu it finds (aria-expanded, aria-haspopup, `[data-menu]`, buttons named menu or 메뉴) and scans again; those lines end in `(menu "…" open)`, and a menu region set to scroll without Scroll is listed even when it fits (`fits here`). A menu it could not open is printed as MENU …: open that one by hand. `layout-audit/scripts/check-all.js` runs it with the other checks.
2. For each scroller, ask whether it has one of the four reasons in rule 2. If not, remove the fixed height or the `overflow` that made it scroll, and let the page carry it.
3. For each NESTED, decide which of the two is the scroller. The other grows.
4. For a plain HTML page, copy `references/scroll-standalone.js` beside it, load it once, wrap the page's content once in `<div data-page-scroll>` (PageScroll, optional `data-page-scroll-label`), and mark each region `data-scroll` (optional `data-scroll-show`, `-delay`, `-size`, `-fade="false"`, `-label`). GSAP from a script tag is found by itself; with GSAP bundled, call `ScrollStandalone.bindScrollTrigger(ScrollTrigger)` once. For React, install `@ui-sdk/react` and `@ui-sdk/core` (Apache-2.0, React 19), then copy `library/src/scroll.tsx` and `library/src/scroll.css` into the project. The component wraps ui-sdk's Scroll Area, which draws the floating bar. Map `--scroll-thumb`, `--scroll-thumb-active` and `--scroll-track` to the project's tokens for light and dark grounds.
5. Wrap the whole page in `<PageScroll>` (same file as `Scroll`). Replace each remaining scroller with `<Scroll>` and the right `axis`. Remove any scrollbar styling written by hand elsewhere.
   If the page uses GSAP ScrollTrigger (React Bits SplitText, ScrollReveal, ScrollFloat, or the **motion** parts), hand it to PageScroll once, at the top of the entry file, before the page renders; this works the same in Vite, Next.js or any bundler:

   ```tsx
   import { ScrollTrigger } from "gsap/ScrollTrigger"
   import { PageScroll, bindScrollTrigger } from "@/components/scroll"
   bindScrollTrigger(ScrollTrigger)   // or <PageScroll scrollTrigger={ScrollTrigger}>
   ```

   (In Next.js put it in the client component that renders `PageScroll`, at module top, with `"use client"`.) Without it, parts that watch the window never fire under PageScroll and stay hidden: GSAP does not put ScrollTrigger on `window` from an ES module. The **motion** skill's `motion.tsx` hands it over by itself, so a page with `SectionPager` or `Reveal` needs no call; the kit's `build.mjs` also does, as a convenience for previews. Check a scroll-triggered part below the first screen plays after scrolling to it in the real build, not only in a kit preview.
6. A row inside a grid or flex column: check the column did not grow to the row's full width. Give the column `min-width: 0` or `minmax(0, 1fr)`.
7. Run the script again until every line reads `ok` or `only the page scrolls`.
8. Look at it in a browser on a system that draws classic scrollbars (Windows or Linux): scroll a region, stop, put the pointer on the bar, drag it, on a light and a dark ground. An automated browser usually hides scrollbars; turn that off or you will be checking nothing. The library page (`library/index.html` at the repository root, Components › Scroll) is the component's page: a live preview at desktop, tablet and phone widths on light and dark grounds, its code, its settings, and four ways to copy it for an agent: configuration, install command, markdown, prompt.
9. Check on a touch device or emulation: rows swipe, a dialog's end does not drag the page.
10. Write the standard into the project's rules file, in one short section, so the next screen starts from it.

## Outputs

- The Scroll component in the project, with its tokens mapped
- A clean run of the script
- A scrolling section in the project's rules file

## Best practices

Each of these comes from the run named beside it.

- **Ask what "bad" means before fixing it.** seoro-company-site: the owner said scrolling always looks bad. One question with examples separated three things: how it looks, the shape of the bar, and scrollers inside scrollers. Jumpy motion and wrong landing positions, which an agent would have guessed first, were not chosen.
- **A reading site can lose the page bar entirely.** seoro-company-site: the owner asked first for the bar to be invisible and then for its space to go. The page bar was hidden on the public site and scrolling itself was left alone.
- **A sideways row breaks its column unless told not to.** seoro-company-site, while writing this skill: the demo page's two-column grid grew to several screens wide because a row of cards set the column's minimum width. `min-width: 0` on the row and `minmax(0, 1fr)` on the column fixed it.
- **Screenshots from an automated browser lie about scrollbars.** seoro-company-site, while writing this skill: the first before-and-after picture showed no bars on either side, because the test browser hides them by default. With that default off, the left side showed the grey bars, the arrows and a white track on a dark panel.
- **Run the script on pages you think are fine.** seoro-company-site: on the finished site it reported one row of category tabs that let a sideways swipe leak into the page on a phone.
- **Show the standard as parts, not as rules.** seoro-company-site, while writing this skill: the owner pointed at a component library's documentation page and asked for the standard in that form. The library page is built from `library/` at the repository root by `npm run build`, which reads `library/src/scroll.tsx` and `scroll.css` here, so the code shown and copied there is the component itself. The same build writes `references/scroll-standalone.js`.
- **Ask which scrollbar, by name.** seoro-company-site, while writing this skill: the first version was a thin bar that showed on hover and kept its own space. The owner then said it was not what they wanted: they had meant the bar Apple's systems use. One more question at the start ("like a Mac's, or always visible?") would have saved a full rebuild.
- **Do not split one thing into parts to fill a template.** seoro-company-site, while writing this skill: the first library page listed eight parts (list, app frame, chat, table, cards, tabs, dialog, page). The owner asked why, since they were all the same scroll. There were three: down, a swiped row, something too wide. The rest became examples.
- **One part means one entry.** seoro-company-site, while writing this skill: the second page still had a getting-started section and three entries. The owner asked for one item, Scroll, under Components. The page now has nothing else.
- **The page counts.** AIMakingSpace test run, 2026-12-12: the site had no inner scroll region, so Scroll was never used and the page showed the browser's grey bar with arrows. The owner asked whether the template was applied. `PageScroll` now puts the page itself on the same bar, by default.
- **The floating bar needs a script, and that is fine.** seoro-company-site, while writing this skill: CSS alone cannot make a bar that overlays content, appears only while scrolling and looks the same on Windows. The first version drew it with 130 lines of our own; it now uses ui-sdk's Scroll Area, which the owner chose, so the bar's behaviour is someone else's tested code.
- **A preview-only hook is not a fix.** design-mode review, 2026-12-13: PageScroll found ScrollTrigger only because the kit's esbuild plugin put it on `window`; a Vite build of the same page left SplitText at opacity 0. `bindScrollTrigger` (or the motion parts) now hands it over in any bundler; in a Vite build SplitText played with it and stayed hidden without it.
- **Open the menus before you call a page clean.** run-seoro-2 (2026-12): the converged phone menu sheet scrolled with `overflow:auto`, not Scroll, and passed every run because the script only scanned closed pages; it was found by reading code. `scrollers.js` now opens each menu at each width and scans again.
