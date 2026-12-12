// Checks section paging the way a hand does it: trackpad flicks with momentum, a tiny nudge, mouse wheel notches.
//   node flick.js <page.html | url> [scrollerSelector]      (scrollerSelector: an element that scrolls instead of the page)
// At 1440 and 720 wide, prints where each gesture landed and the section tops. Every flick and notch must move exactly one section;
// the nudge must move nothing. Needs Playwright.
const { chromium } = require("playwright");
const path = require("path");
const FLICK = [8, 20, 45, 70, 85, 80, 70, 58, 47, 38, 30, 24, 19, 15, 12, 9, 7, 5, 4, 3, 2, 2, 1, 1, 1]; // ~16 ms apart

(async () => {
  const [target, selArg] = process.argv.slice(2);
  const url = /^https?:/.test(target) ? target : "file://" + path.resolve(target);
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  // 1440 wide and 720 wide (a preview pane beside a chat, where the owner often looks first).
  for (const W of [1440, 720]) {
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.goto(url); await p.waitForTimeout(1500);
  // A page that scrolls inside PageScroll (scrolling skill) is checked through that scroller.
  const sel = selArg || ((await p.evaluate(() => !!document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]'))) ? '[data-page-scroll] [data-slot="scroll-area-viewport"]' : null);
  const box = sel && !sel.startsWith("[data-page-scroll]") ? await p.locator(sel).first().boundingBox() : { x: 0, y: 0, width: W, height: 900 };
  await p.mouse.move(box.x + box.width / 2, box.y + Math.min(120, box.height / 3));
  const pos = () => p.evaluate((s) => Math.round(s ? document.querySelector(s).scrollTop : scrollY), sel || null);
  const tops = await p.evaluate((s) => { const r = s ? document.querySelector(s) : null; const base = r ? r.getBoundingClientRect().top - r.scrollTop : -scrollY;
    return [...(r || document).querySelectorAll("section")].filter((x) => !x.parentElement.closest("section")).map((x) => Math.round(x.getBoundingClientRect().top - base)); }, sel || null);
  const flick = async (sgn) => { for (const d of FLICK) { await p.mouse.wheel(0, sgn * d); await p.waitForTimeout(16); } await p.waitForTimeout(1200); };
  const log = [];
  await flick(1); log.push("flick down   " + await pos());
  await flick(1); log.push("flick down   " + await pos());
  await p.mouse.wheel(0, 6); await p.waitForTimeout(900); log.push("tiny nudge   " + await pos());
  await p.mouse.wheel(0, 100); await p.waitForTimeout(1200); log.push("wheel notch  " + await pos());
  for (let k = 0; k < 4; k++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(60); } await p.waitForTimeout(1300); log.push("4 fast notches " + await pos());
  await flick(-1); log.push("flick up     " + await pos());
  console.log(`## ${W} wide\nsection tops: ` + tops.join(" ") + "\n" + log.join("\n"));
  await p.close();
  }
  await b.close();
})();
