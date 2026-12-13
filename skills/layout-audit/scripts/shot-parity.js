// Screenshots two renderings of a page at the same scroll positions, for scroll-driven pages where element sizes
// are not enough. Then run diff.py on the folder.
// node shot-parity.js <mock.html | url> <built url> <out dir> [width,height ...]
// The page's own scroller is scrolled: the PageScroll viewport when the page has one (scrolling skill), else the window.
// Widths 480 and under open as a phone (_browser.js), where PageScroll is off and the window scrolls.
// Exit code 1 when a side cannot scroll (every shot would be the top of the page) or a page throws.
const fs = require("fs");
const { launch, open, url, PAGE } = require("./_browser");

(async () => {
  const [a, b, out, ...sizes] = process.argv.slice(2);
  if (!out) { console.error("usage: node shot-parity.js <mock.html | url> <built url> <out dir> [width,height ...]"); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  for (const size of sizes.length ? sizes : ["1440,900", "720,900", "390,844"]) {
    const [w, h] = size.split(",").map(Number);
    let reach = 0; // both sides are scrolled to the same positions, taken from the first
    for (const [key, target] of [["a", a], ["b", b]]) {
      const page = await open(browser, w, h);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message.slice(0, 80)));
      await page.goto(url(target), { waitUntil: "load" });
      await page.waitForTimeout(2500);
      const { total, view, inner } = await page.evaluate(`(() => { const s = ${PAGE}; return { total: s.scrollHeight, view: s.clientHeight || innerHeight, inner: s !== document.scrollingElement } })()`);
      if (!reach) reach = total - view - 600; // stop short of the footer, which may differ in height
      if (reach <= 0) { console.log(`STUCK ${key} @${w}: ${target} does not scroll (${total}px in a ${view}px ${inner ? "PageScroll viewport" : "window"})`); process.exitCode = 1; }
      const shots = [];
      for (let i = 0; i <= 14; i++) {
        const want = Math.max(0, Math.round((reach * i) / 14));
        const got = await page.evaluate(`(() => { const s = ${PAGE}; s.scrollTo({ top: ${want}, behavior: "instant" }); return Math.round(s.scrollTop) })()`);
        await page.waitForTimeout(1300);
        await page.screenshot({ path: `${out}/${w}-${String(i).padStart(2, "0")}-${key}.png` });
        shots.push(got);
      }
      console.log(`${key} @${w}: ${inner ? "PageScroll viewport" : "window"} scrolled to ${shots.join(" ")}`);
      if (errors.length) { console.log(`ERRORS ${key} @${w}: ${errors.join(" | ")}`); process.exitCode = 1; }
      await page.close();
    }
  }
  await browser.close();
})();
