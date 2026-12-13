# Example variation

The test that proved the kit: React Bits Aurora, PillNav, BlurText and SplitText, an Astryx Button, the Scroll component and PageScroll, two `AssetSlot`s (one missing, one with `src`), dark and light.
PillNav gets `activeHref={activeHrefFor(items)}` (from `@design-mode/site`), so no item is marked current on a page the menu does not list; SplitText sits below the first screen and must play when the page is scrolled to it inside PageScroll.
React Bits source is not kept here (its licence forbids redistributing the parts on their own), and nothing is built or installed inside the pack. Copy this folder into a project (or any scratch folder with a `.design/` beside it), then from that copy:

    NODE_USE_ENV_PROXY=1 node <pack>/skills/component-sources/scripts/fetch.mjs . Aurora PillNav BlurText SplitText npm:@astryxdesign/core
    node <pack>/skills/component-sources/kit/build.mjs . --title example

`fetch.mjs` saves the parts in `.design/components/vendor/` (imported here as `@vendor/<Name>/<Name>`) and pins their packages in `.design/kit/package.json` (`npm:@astryxdesign/core` adds a package without a registry item). Outside a project, pass `--kit <folder>` to both.
