// Checks section paging the way a hand does it: trackpad flicks with momentum, a tiny nudge, mouse wheel notches.
//   node flick.js <page.html | url> [more pages…] [--scroller <selector>]   (an element that scrolls instead of the page)
// At 1440 and 720 wide (WIDTHS=… to choose), prints where each gesture landed against the section tops, one line each:
//   ok     the gesture moved as it should
//   MOVES  a flick, a notch or a burst of fast notches that did not move exactly one section (none, two, or between
//          sections), or a nudge that moved the page at all
// Where a gesture should land follows SectionPager's own rule (see expect() below): from a section's top, the next (or
// previous) section's top; inside a section taller than the screen, or past the last, the page reads on and any move
// the right way is ok. Pages with fewer than two sections print a note and are not judged. Exit code 1 on any MOVES line.
// Launches through layout-audit's _browser.js (CHROMIUM, SwiftShader flags, PW_ENDPOINT from check-all.js).
const { launch, open, url, widths, PAGE } = require("../../layout-audit/scripts/_browser");
const FLICK = [8, 20, 45, 70, 85, 80, 70, 58, 47, 38, 30, 24, 19, 15, 12, 9, 7, 5, 4, 3, 2, 2, 1, 1, 1]; // ~16 ms apart
const TOL = 4;

(async () => {
  const args = process.argv.slice(2);
  const si = args.indexOf("--scroller");
  // the older form, `flick.js <page> <selector>`, still works: an argument starting with . # or [ is the scroller
  const selArg = si >= 0 ? args.splice(si, 2)[1] : args.find((x) => /^[.#\[]/.test(x) && !/\.html?$|\//.test(x) && !require("fs").existsSync(x)) || null;
  const targets = args.filter((x) => x !== selArg);
  if (!targets.length) { console.error("usage: node flick.js <page.html | url> [more pages…] [--scroller <selector>]"); process.exit(2); }
  const b = await launch();
  for (const target of targets) {
    // 1440 wide and 720 wide (a preview pane beside a chat, where the owner often looks first).
    // Wheel and trackpad only: a phone width in WIDTHS (check-all --quick passes 720,390) is left out.
    for (const [W, H] of widths([[1440, 900], [720, 900]]).filter(([w]) => w > 480)) {
      const p = await open(b, W, H);
      await p.goto(url(target)); await p.waitForTimeout(1500);
      if (p.__skipped) { await p.close(); continue; }
      // The page's scroller: --scroller, else the PageScroll viewport (scrolling skill), else the window.
      const sel = selArg || ((await p.evaluate(() => !!document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]'))) ? '[data-page-scroll] [data-slot="scroll-area-viewport"]' : null);
      const box = sel && !sel.startsWith("[data-page-scroll]") ? await p.locator(sel).first().boundingBox() : { x: 0, y: 0, width: W, height: H };
      await p.mouse.move(box.x + box.width / 2, box.y + Math.min(120, box.height / 3));
      const S = sel ? `document.querySelector(${JSON.stringify(sel)})` : PAGE;
      const pos = () => p.evaluate(`Math.round(${S}.scrollTop)`);
      const geo = await p.evaluate(`(() => { const r = ${sel ? S : "null"}; const s = ${S}; const base = r ? r.getBoundingClientRect().top - r.scrollTop : -scrollY;
        const secs = [...(r || document).querySelectorAll("section")].filter((x) => !x.parentElement.closest("section"));
        return { tops: secs.map((x) => Math.round(x.getBoundingClientRect().top - base)), heights: secs.map((x) => Math.round(x.offsetHeight)),
          max: Math.round(s.scrollHeight - (r ? s.clientHeight : innerHeight)), view: r ? s.clientHeight : innerHeight } })()`);
      // where each section can be landed on: its top, or the end of the page when the top is past it
      const stops = geo.tops.map((t) => Math.min(t, geo.max));
      const at = (y) => stops.findIndex((t) => Math.abs(t - y) <= TOL);
      const out = [];
      if (geo.tops.length < 2) { console.log(`\n## ${target} @${W}\nnote: ${geo.tops.length} section${geo.tops.length === 1 ? "" : "s"}, nothing to page through; not judged`); await p.close(); continue; }
      // What SectionPager does with one gesture from y (its targetFor): the section on screen is the last one whose top
      // is above the middle of the screen. Down: when that section's bottom is within 15% of the screen's bottom, glide
      // to the next top; up: when y is within 15% of the screen below its top, glide to the previous top (to the bottom
      // screen of a tall previous section). Otherwise, or with no section that way, the page reads on (null).
      const expect = (y, dir) => {
        let c = 0; geo.tops.forEach((t, k) => { if (t <= y + geo.view / 2) c = k });
        const t = geo.tops[c], b = t + geo.heights[c];
        if (dir > 0) return b - (y + geo.view) > geo.view * 0.15 || c + 1 >= stops.length ? null : { y: stops[c + 1], n: c + 1 };
        if (y - t > geo.view * 0.15 || c === 0) return null;
        const q = c - 1, tallQ = geo.heights[q] > geo.view * 1.15;
        return { y: Math.min(tallQ ? geo.tops[q] + geo.heights[q] - geo.view : geo.tops[q], geo.max), n: q, end: tallQ };
      };
      const judge = (label, y0, y1, dir) => {
        if (dir === 0) return out.push(`${Math.abs(y1 - y0) <= TOL ? "ok   " : "MOVES"} ${label}: ${y0} → ${y1}${Math.abs(y1 - y0) <= TOL ? "" : " (should not move)"}`);
        const want = expect(y0, dir), i = at(y1);
        const where = i >= 0 ? `section ${i + 1}` : Math.abs(y1 - y0) <= TOL ? "did not move" : "between sections";
        // reading on: any move the right way, or none at either end of the page
        const ok = want ? Math.abs(y1 - want.y) <= TOL : (Math.sign(y1 - y0) === dir && Math.abs(y1 - y0) > TOL) || y1 <= TOL || y1 >= geo.max - TOL;
        out.push(`${ok ? "ok   " : "MOVES"} ${label}: ${y0} → ${y1} (${where}${want ? "" : ", reading on"}${ok ? "" : want ? `, expected ${want.y}: ${want.end ? "the end of " : ""}section ${want.n + 1}` : ", did not move"})`);
      };
      const flick = async (sgn) => { for (const d of FLICK) { await p.mouse.wheel(0, sgn * d); await p.waitForTimeout(16); } await p.waitForTimeout(1200); };
      const step = async (label, dir, fn) => { const y0 = await pos(); await fn(); judge(label, y0, await pos(), dir); };
      await step("flick down", 1, () => flick(1));
      await step("flick down", 1, () => flick(1));
      await step("tiny nudge", 0, async () => { await p.mouse.wheel(0, 6); await p.waitForTimeout(900); });
      await step("wheel notch", 1, async () => { await p.mouse.wheel(0, 100); await p.waitForTimeout(1200); });
      await step("4 fast notches", 1, async () => { for (let k = 0; k < 4; k++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(60); } await p.waitForTimeout(1300); });
      await step("flick up", -1, () => flick(-1));
      if (out.some((l) => l.startsWith("MOVES"))) process.exitCode = 1;
      console.log(`\n## ${target} @${W}\nsection tops: ${stops.join(" ")}\n${out.join("\n")}`);
      await p.close();
    }
  }
  await b.close();
})();
