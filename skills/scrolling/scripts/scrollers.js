// Lists every element on a page that really scrolls, and what is wrong with it by the scrolling standard:
//   NESTED    it scrolls the same way as an ancestor that also scrolls (a scroller inside a scroller)
//   NOT-SCROLL it scrolls but is not the Scroll component (library/src/scroll.tsx, or data-scroll with references/scroll-standalone.js)
//   LEAKS     scrolling past its end moves the page behind it (no overscroll-behavior)
//   (a preview inside [data-scroll-demo] on a docs page is not counted as NESTED)
//   PAGE-X    the page itself scrolls sideways
//   TWO-BARS  both <html> and <body> scroll
// A page wrapped in PageScroll scrolls inside a Scroll; that is the page, not a NESTED parent.
// node scrollers.js <page.html | url> [more pages...]        CHROMIUM=/path uses an installed browser
const path = require("path");
const { chromium } = require("playwright");
const url = (t) => (/^https?:\/\//.test(t) ? t : "file://" + path.resolve(t));

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of [[1440, 900], [720, 900], [390, 780]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(url(target));
      await page.waitForTimeout(1200);
      const found = await page.evaluate(() => {
        const out = [];
        const name = (e) => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
        const scrolls = (e, axis) => {
          const c = getComputedStyle(e);
          const o = axis === "y" ? c.overflowY : c.overflowX;
          const more = axis === "y" ? e.scrollHeight - e.clientHeight : e.scrollWidth - e.clientWidth;
          return /(auto|scroll)/.test(o) && more > 1;
        };
        const root = document.documentElement, body = document.body;
        if (root.scrollWidth > innerWidth + 1) out.push(`PAGE-X the page is ${root.scrollWidth}px wide in a ${innerWidth}px window`);
        if (scrolls(body, "y") && root.scrollHeight > innerHeight + 1 && /(auto|scroll)/.test(getComputedStyle(body).overflowY)) out.push("TWO-BARS both <html> and <body> scroll");
        document.querySelectorAll("body *").forEach((el) => {
          for (const axis of ["y", "x"]) {
            if (!scrolls(el, axis)) continue;
            const c = getComputedStyle(el);
            const problems = [];
            for (let a = el.parentElement; a && a !== body; a = a.parentElement) {
              if (el.closest("[data-scroll-demo]")) break; // a preview of a component on a docs page
              if (a.matches('[data-page-scroll] [data-slot="scroll-area-viewport"]')) break; // the page itself (PageScroll) is not a nested scroller
              if (scrolls(a, axis)) { problems.push(`NESTED in ${name(a)}`); break; }
            }
            const isScroll = el.matches('[data-slot="scroll-area-viewport"]');
            if (!isScroll) problems.push("NOT-SCROLL");
            const over = axis === "y" ? c.overscrollBehaviorY : c.overscrollBehaviorX;
            if (over === "auto") problems.push("LEAKS");
            out.push(`${axis} ${name(el)}: ${problems.length ? problems.join(", ") : "ok"}`);
          }
        });
        return out;
      });
      console.log(`\n## ${target} @${w}\n${found.length ? found.join("\n") : "only the page scrolls"}`);
      await page.close();
    }
  }
  await browser.close();
})();
