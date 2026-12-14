// Checks section paging the way a hand does it: trackpad flicks with momentum, a tiny nudge, mouse wheel notches.
//   node flick.js <page.html | url> [more pages…] [--scroller <selector>]   (an element that scrolls instead of the page)
// At 1440 and 720 wide (WIDTHS=… to choose), prints where each gesture landed against the section tops, one line each:
//   ok     the gesture moved as it should
//   MOVES  a flick, a notch or a burst of fast notches that did not move exactly one section (none, two, or between
//          sections), or a nudge that moved the page at all
//   SLOW   an input the other way during a glide or just after it landed that did not turn the page round within
//          100 ms (mouse notch and trackpad flick; "reverses at once")
// Where a gesture should land follows SectionPager's own rule (see expect() below): from a section's top, the next (or
// previous) section's top; inside a section taller than the screen, or past the last, the page reads on and any move
// the right way is ok. Then the reach test: from the top, wheel notches, trackpad flicks, End and PageDown must each get
// to the end of the scroller (footer included) and Home and notches back to the top (a STUCK line otherwise,
// "stuck at …").
// Pages with fewer than two sections print a note and are not judged. Exit code 1 on any MOVES or STUCK line.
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
          scene: secs.map((x) => !!(x.closest("[data-scroll-scene]") || x.querySelector("[data-scroll-scene]"))),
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
      // The section the page rests on counts first (its top, or the end of the page for one that starts past it). A move
      // is clamped to the end of the page, and one that would not move, or would move the wrong way, is reading on.
      const expect = (y, dir) => {
        let c = stops.findIndex((t) => Math.abs(t - y) <= 2);
        if (c < 0) { c = 0; geo.tops.forEach((t, k) => { if (t <= y + geo.view / 2) c = k }); }
        const t = geo.tops[c], b = t + geo.heights[c];
        const keep = (w) => (w && Math.abs(w.y - y) > 2 && Math.sign(w.y - y) === dir ? w : null);
        if (dir > 0) return b - (y + geo.view) > geo.view * 0.15 || c + 1 >= stops.length ? null : keep({ y: stops[c + 1], n: c + 1 });
        if (y - t > geo.view * 0.15 || c === 0) return null;
        const q = c - 1, tallQ = geo.heights[q] > geo.view * 1.15;
        return keep({ y: Math.min(Math.max(0, tallQ ? geo.tops[q] + geo.heights[q] - geo.view : geo.tops[q]), geo.max), n: q, end: tallQ });
      };
      const judge = (label, y0, y1, dir) => {
        // a nudge where the page reads on (no section to page to, a footer below the last) may scroll a little
        if (dir === 0) { const still = Math.abs(y1 - y0) <= TOL, reads = !expect(y0, 1) && y1 >= y0; return out.push(`${still || reads ? "ok   " : "MOVES"} ${label}: ${y0} → ${y1}${still ? "" : reads ? " (reading on)" : " (should not move)"}`); }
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
      // Reverses at once: an input the other way during a glide, or right after it lands, turns the page round within
      // 100 ms of that input (from its arrival in the page to the scroller moving back), for a mouse notch and for a
      // trackpad flick, 150 ms into the glide and 100 ms after it lands. 서로AI run 3, 2026-12-14: "아래로 갔다가 바로
      // 위로 가려고 하면 잘 안가져": the other way was swallowed until the glide landed and the wheel had been quiet
      // (NEVER in 6 of 8 cases at 1417×1036 before the fix; 17 to 32 ms after).
      const REACT = 100;
      // from the first section whose move down is a glide to the next one (not reading on in a tall section; neither one
      // a scroll scene, which owns its own input once it fills the screen)
      const ri = stops.findIndex((y, i) => i + 1 < stops.length && !geo.scene[i] && !geo.scene[i + 1] && (expect(y, 1) || {}).y === stops[i + 1] && (expect(stops[i + 1], -1) || {}).y === y);
      if (ri < 0) out.push("note  no section pair to glide between; reversal not judged");
      else {
        const A = stops[ri], B = stops[ri + 1];
        const glideMs = await p.evaluate(() => Math.round(((window.__dmPagerLast && window.__dmPagerLast.duration) || 0.85) * 1000));
        for (const kind of ["notch", "flick"]) for (const when of [150, glideMs + 100]) {
          await p.evaluate(`${S}.scrollTo(0, ${A})`); await p.waitForTimeout(700);
          await p.evaluate(() => { window.__dmPagerLast = null });
          await p.evaluate((sel) => {
            const el = sel ? document.querySelector(sel) : document.scrollingElement;
            const S = (window.__rev = { pts: [], first: 0 });
            if (!window.__revOn) { window.__revOn = 1; window.addEventListener("wheel", (e) => { const R = window.__rev; if (R && R.armed && e.deltaY < 0 && !R.first) R.first = performance.now() }, { capture: true, passive: true }) }
            const f = () => { S.pts.push([performance.now(), el.scrollTop]); if (S.pts.length < 240) requestAnimationFrame(f) }; requestAnimationFrame(f)
          }, sel);
          // down until the glide has started (a slow machine may need more of the flick than 150 ms), then wait `when`
          // from that start; the rest of the flick keeps streaming meanwhile, as momentum does
          let t0 = 0;
          if (kind === "notch") { await p.mouse.wheel(0, 100); t0 = Date.now() }
          else for (const d of FLICK) { if (t0 && Date.now() - t0 >= when) break; await p.mouse.wheel(0, d); await p.waitForTimeout(16); if (!t0 && (await pos()) > A + 2) t0 = Date.now() }
          const g = await p.evaluate(() => window.__dmPagerLast);
          if (!t0 || !g || Math.abs(g.to - B) > TOL) { out.push(`note  ${kind} down did not glide ${A} → ${B}; reversal not judged`); await p.waitForTimeout(1400); continue }
          await p.waitForTimeout(Math.max(0, when - (Date.now() - t0)));
          await p.evaluate(() => (window.__rev.armed = 1));
          if (kind === "notch") await p.mouse.wheel(0, -100); else for (const d of FLICK.slice(0, 6)) { await p.mouse.wheel(0, -d); await p.waitForTimeout(16) }
          await p.waitForTimeout(1400);
          const r = await p.evaluate(() => { const { pts, first } = window.__rev; if (!first) return null; let top = -1;
            for (const [t, y] of pts) { if (t < first) { top = y; continue } if (top < 0) top = y; if (y > top) top = y; if (y < top - 2) return Math.round(t - first) } return -1 });
          const label = `${kind} up ${when === 150 ? "150 ms into the glide" : "100 ms after it lands"}`;
          // turned round, it lands back on the section it left: one gesture the other way is still one move
          const end = await pos();
          if (Math.abs(end - A) > TOL) out.push(`MOVES ${label}: ended at ${end}, expected ${A} (section ${ri + 1}) after turning round`);
          out.push(r === null ? `note  ${label}: no input arrived` : r >= 0 && r <= REACT ? `ok    reverses at once, ${label}: ${r} ms` : `SLOW  ${label}: ${r < 0 ? "never turned round" : `turned round after ${r} ms`} (want ≤ ${REACT} ms)`);
        }
      }
      // The whole page must be reachable: from the top, by wheel notches, by trackpad flicks and by keys, with the pointer
      // in the middle of the screen (over whatever sits there: a sideways strip, a card row), down to the end of the
      // scroller, footer included, and back to the top. 서로AI run 3: a case page stopped 316 px short of its footer for
      // good, the pointer over a sideways strip whose viewport contained vertical overscroll; and a glide to where the
      // page already was locked the wheel.
      const toTop = async () => { await p.evaluate(`${S}.scrollTo(0, 0)`); await p.waitForTimeout(500); };
      const reach = async (label, want, fn) => {
        await fn(); await p.waitForTimeout(1300);
        const y = await pos(), ok = want > 0 ? y >= geo.max - TOL : y <= TOL;
        out.push(`${ok ? "ok   " : "STUCK"} ${label}: ${ok ? `reached ${want > 0 ? "the bottom" : "the top"}` : `stuck at ${y} of ${geo.max}`}`);
      };
      const n = Math.ceil(geo.max / 100) + geo.tops.length * 2 + 6;
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await toTop();
      await reach("bottom by wheel notches", 1, async () => { for (let k = 0; k < n; k++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(260); } });
      await reach("top by wheel notches", -1, async () => { for (let k = 0; k < n; k++) { await p.mouse.wheel(0, -120); await p.waitForTimeout(260); } });
      await reach("bottom by trackpad flicks", 1, async () => { for (let k = 0; k < geo.tops.length + 6; k++) await flick(1); });
      await toTop();
      // keys go to the page: a click on empty page first would be the visitor's way, but it could hit a link, so blur
      await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
      await reach("bottom by End", 1, () => p.keyboard.press("End"));
      await reach("top by Home", -1, () => p.keyboard.press("Home"));
      await reach("bottom by PageDown", 1, async () => { for (let k = 0; k < n; k++) { await p.keyboard.press("PageDown"); await p.waitForTimeout(250); } });
      if (out.some((l) => /^(MOVES|STUCK|SLOW)/.test(l))) process.exitCode = 1;
      console.log(`\n## ${target} @${W}\nsection tops: ${stops.join(" ")}\n${out.join("\n")}`);
      await p.close();
    }
  }
  await b.close();
})();
