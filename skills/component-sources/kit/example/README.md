# Example variation

The test that proved the kit: React Bits Aurora, PillNav, BlurText and SplitText, an Astryx Button, the Scroll component and PageScroll, dark and light.
PillNav gets `activeHref={activeHrefFor(items)}` (from `@design-mode/site`), so no item is marked current on a page the menu does not list; SplitText sits below the first screen and must play when the page is scrolled to it inside PageScroll.
React Bits source is not kept here (its licence forbids redistributing the parts on their own); fetch it first:

    NODE_USE_ENV_PROXY=1 node ../../scripts/fetch.mjs . Aurora PillNav BlurText SplitText
    npm --prefix .. install --no-save motion @gsap/react @astryxdesign/core @stylexjs/stylex
    node ../build.mjs . --title example
