// Checks section paging the way a hand does it: trackpad flicks with momentum, a tiny nudge, mouse wheel notches.
//   node flick.js <page.html | url> [more pages…] [--scroller <selector>]   (an element that scrolls instead of the page)
//   node flick.js <page> --trace <trace.json>   replays a wheel trace recorded on a real trackpad or mouse with
//                                               wheel-recorder.html (open it, flick, copy the JSON into a file) and
//                                               prints how many sections it moved against how many times the hand flicked
// At 1440 and 720 wide (WIDTHS=… to choose), prints where each gesture landed against the section tops, one line each:
//   ok     the gesture moved as it should
//   MOVES  a flick, a notch or a burst of fast notches that did not move exactly one section (none, two, or between
//          sections), or a nudge that moved the page at all
//   SLOW   an input the other way during a glide or just after it landed that did not turn the page round within
//          100 ms (mouse notch and trackpad flick; "reverses at once")
//   COUNT  flicks in a row, a new one starting while the last one's momentum is still running, that did not move one
//          section each (3, 4 and 5 flicks 250 to 600 ms apart; one long flick and its momentum must move exactly one;
//          3 mouse notches 300 ms apart, three). Sent as a real trackpad sends them, an event every 16 ms, through the
//          browser's own input (not the page's), on time. 서로AI run 3, 2026-12-14, "연속 세번째부터는 넘어가지지가
//          않고 있어": the third flick in a row never moved.
// Where a gesture should land follows SectionPager's own rule (see expect() below): from a section's top, the next (or
// previous) section's top; inside a section taller than the screen, or past the last, the page reads on and any move
// the right way is ok. Then the reach test: from the top, wheel notches, trackpad flicks, End and PageDown must each get
// to the end of the scroller (footer included) and Home and notches back to the top (a STUCK line otherwise,
// "stuck at …").
// Pages with fewer than two sections print a note and are not judged. Exit code 1 on any MOVES, SLOW, COUNT or STUCK
// line (in --trace mode, on a COUNT line).
// Launches through layout-audit's _browser.js (CHROMIUM, SwiftShader flags, PW_ENDPOINT from check-all.js).
const { launch, open, url, widths, still, PAGE } = require("../../layout-audit/scripts/_browser");
const FLICK = [8, 20, 45, 70, 85, 80, 70, 58, 47, 38, 30, 24, 19, 15, 12, 9, 7, 5, 4, 3, 2, 2, 1, 1, 1]; // ~16 ms apart
const TOL = 4;
const fs = require("fs");

// A trackpad's wheel stream for flicks starting at `starts` (ms): each rises over five frames and then decays by `decay`
// a frame (momentum, about 1.3 s at 0.94), an event every 16 ms with a little jitter, as macOS sends them. A new flick
// ends the one before 50 ms before it starts (the fingers landing stop the momentum, as on a Mac); with `sum` the tails
// run on and add up instead (a harder case). Returns [[ms, deltaY], …].
const rand = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
function flicks(starts, { amp = 85, decay = 0.94, sum = false, seed = 1, sign = 1 } = {}) {
  const r = rand(seed), ev = [];
  starts.forEach((s, k) => {
    const next = starts[k + 1] ?? Infinity, a = amp * (0.8 + 0.4 * r()), vals = [0.1, 0.25, 0.5, 0.8, 1].map((f) => a * f);
    for (let v = a; v > 0.5; ) vals.push((v *= decay));
    vals.forEach((x, i) => { const t = Math.round(s / 16) * 16 + 16 * i; if (sum || t < next - 50) ev.push([t, x * (1 + 0.12 * (r() - 0.5))]); });
  });
  const m = new Map(); for (const [t, d] of ev) m.set(t, (m.get(t) || 0) + d);
  return [...m].sort((a, b) => a[0] - b[0]).map(([t, d]) => [t, sign * Math.max(0.5, Math.round(d * 10) / 10)]);
}
// Sends a wheel trace through the browser's input (trusted events, as a hand makes), each event at its time: Playwright's
// mouse.wheel waits about two frames per event, which would stretch a 16 ms stream to twice its length.
const player = async (p) => {
  const cdp = await p.context().newCDPSession(p);
  return async (tr, x, y) => {
    const t0 = Date.now(), sent = [];
    for (const [t, d] of tr) {
      for (let w; (w = t0 + t - Date.now()) > 0; ) await new Promise((r) => setTimeout(r, Math.min(w, 4)));
      sent.push(cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY: d }));
    }
    await Promise.all(sent);
  };
};
// A recorded trace (wheel-recorder.html's JSON): { events: [[ms, deltaY, deltaMode], …], flicks?: n } → [[ms, px], …]
const readTrace = (file) => {
  const j = JSON.parse(fs.readFileSync(file, "utf8")), evs = Array.isArray(j) ? j : j.events;
  if (!Array.isArray(evs) || !evs.length) throw new Error(`${file}: no events`);
  const t0 = evs[0][0];
  return { events: evs.map(([t, d, m]) => [Math.round(t - t0), d * (m === 1 ? 16 : m === 2 ? 800 : 1)]), flicks: Number(j.flicks) || null };
};

(async () => {
  const args = process.argv.slice(2);
  const pi = args.indexOf("--pager"), forcePager = pi >= 0 && !!args.splice(pi, 1); // the project says it has a section pager
  const si = args.indexOf("--scroller");
  // the older form, `flick.js <page> <selector>`, still works: an argument starting with . # or [ is the scroller
  const ti = args.indexOf("--trace");
  const trace = ti >= 0 ? readTrace(args.splice(ti, 2)[1]) : null;
  const selArg = si >= 0 ? args.splice(si, 2)[1] : args.find((x) => /^[.#\[]/.test(x) && !/\.html?$|\//.test(x) && !fs.existsSync(x)) || null;
  const targets = args.filter((x) => x !== selArg);
  if (!targets.length) { console.error("usage: node flick.js <page.html | url> [more pages…] [--scroller <selector>] [--trace <trace.json>]"); process.exit(2); }
  const b = await launch();
  for (const target of targets) {
    // 1440 wide and 720 wide (a preview pane beside a chat, where the owner often looks first).
    // Wheel and trackpad only: a phone width in WIDTHS (check-all --quick passes 720,390) is left out.
    // Each part starts from its own fresh page, so the parts run side by side (a few at a time) and print in this order.
    const PARTS = ["gestures", "reverse", "rows 1", "rows 2", "down", "up", "flicks", "keys"];
    for (const [W, H] of widths([[1440, 900], [720, 900]]).filter(([w]) => w > 480)) {
     // --- one part on one page; returns its lines. pace: ms between the notches and key presses that cross the whole
     // page (a pager needs time for each glide, plain scrolling does not)
     const one = async (part, pace = 260, paged = true) => {
      const p = await open(b, W, H);
      await p.goto(url(target)); await p.waitForTimeout(1500);
      if (p.__skipped) { await p.close(); return null; }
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
      if (geo.tops.length < 2) { console.log(`\n## ${target} @${W}\nnote: ${geo.tops.length} section${geo.tops.length === 1 ? "" : "s"}, nothing to page through; not judged`); await p.close(); return null; }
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
      // a gesture is over when the scroller stands still; the wait is at least 0.45s, past the pager's quiet time
      const rest = (max) => still(p, { min: 450, max, read: pos });
      const flick = async (sgn) => { for (const d of FLICK) { await p.mouse.wheel(0, sgn * d); await p.waitForTimeout(16); } await rest(1200); };
      const step = async (label, dir, fn) => { const y0 = await pos(); await fn(); judge(label, y0, await pos(), dir); };
      const play = await player(p), px = box.x + box.width / 2, py = box.y + Math.min(120, box.height / 3);
      // Gestures in a row: from the first stop with `want` glides one after another the given way (none into or out of a
      // scroll scene), play the trace and count the sections moved. `tr` is a trace, or make(k) giving one of k gestures:
      // a page with fewer glides in a row gets that many (more would read on past them, which is right but not counted).
      const glides = (y, dir, k) => { const path = [y]; for (let i = 0; i < k; i++) { const w = expect(path[i], dir); const a = at(path[i]), b = w && at(w.y); if (!w || b < 0 || geo.scene[a] || geo.scene[b] || w.end) return null; path.push(w.y); } return path; };
      const inRow = async (label, tr, want) => {
        const make = typeof tr === "function" ? tr : () => tr;
        const dir = Math.sign(make(want).reduce((s, [, d]) => s + d, 0)) || 1;
        const order = dir > 0 ? stops : [...stops].reverse();
        let k = want, from;
        while (k >= 1 && (from = order.find((y) => glides(y, dir, k))) === undefined) k--;
        if (from === undefined) { out.push(`note  ${label}: no run of sections to glide through; not judged`); return; }
        await p.evaluate(`${S}.scrollTo(0, ${from})`); await p.waitForTimeout(700);
        const path = glides(from, dir, k);
        if (k < want && typeof tr !== "function") { out.push(`note  ${label}: this page has only ${k} glide${k === 1 ? "" : "s"} in a row; not judged`); return; }
        await play(make(k), px, py); await rest(1600);
        const y = await pos(), i0 = at(from), i1 = at(y), moved = i1 < 0 ? null : (i1 - i0) * dir;
        const ok = moved === k && Math.abs(y - path[k]) <= TOL;
        out.push(`${ok ? "ok   " : "COUNT"} ${label}: moved ${moved === null ? `to ${y}, between sections` : `${moved} section${moved === 1 ? "" : "s"}`}${ok ? "" : `, expected ${k}`}${k < want ? ` (this page has ${k} in a row)` : ""}`);
      };
      if (trace) {
        // --trace: only the replay. The hand's count is the recorder's "flicks" (what the owner says they did), else the
        // number of gestures the recorder's rule found.
        const n = trace.flicks;
        if (!n) out.push("note  the trace does not say how many flicks were made; give it \"flicks\": n");
        else await inRow(`recorded trace, ${n} flick${n === 1 ? "" : "s"} (${trace.events.length} events, ${Math.round(trace.events.at(-1)[0])} ms)`, trace.events, n);
        if (out.some((l) => /^COUNT/.test(l))) process.exitCode = 1;
        console.log(`\n## ${target} @${W} --trace\nsection tops: ${stops.join(" ")}\n${out.join("\n")}`);
        await p.close(); return null;
      }
      if (part === "gestures") {
      await step("flick down", 1, () => flick(1));
      await step("flick down", 1, () => flick(1));
      // Does this page page at all? The kit's pager leaves __dmPagerLast; another one shows by landing on section tops.
      if (!forcePager && !out.some((l) => /^ok .*\(section \d+\)/.test(l)) && !(await p.evaluate(() => !!window.__dmPagerLast))) {
        await p.close();
        return { stops, pages: false, out: ["note  no section pager on this page (plain scrolling); its moves are not judged, only that every part can be reached"] };
      }
      await step("tiny nudge", 0, async () => { await p.mouse.wheel(0, 6); await p.waitForTimeout(900); });
      await step("wheel notch", 1, async () => { await p.mouse.wheel(0, 100); await rest(1200); });
      await step("4 fast notches", 1, async () => { for (let k = 0; k < 4; k++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(60); } await rest(1300); });
      await step("flick up", -1, () => flick(-1));
      }
      // Reverses at once: an input the other way during a glide, or right after it lands, turns the page round within
      // 100 ms of that input (from its arrival in the page to the scroller moving back), for a mouse notch and for a
      // trackpad flick, 150 ms into the glide and 100 ms after it lands. 서로AI run 3, 2026-12-14: "아래로 갔다가 바로
      // 위로 가려고 하면 잘 안가져": the other way was swallowed until the glide landed and the wheel had been quiet
      // (NEVER in 6 of 8 cases at 1417×1036 before the fix; 17 to 32 ms after).
      const REACT = 100;
      // from the first section whose move down is a glide to the next one (not reading on in a tall section; neither one
      // a scroll scene, which owns its own input once it fills the screen)
      const ri = stops.findIndex((y, i) => i + 1 < stops.length && !geo.scene[i] && !geo.scene[i + 1] && (expect(y, 1) || {}).y === stops[i + 1] && (expect(stops[i + 1], -1) || {}).y === y);
      if (part !== "reverse") {} else if (ri < 0) out.push("note  no section pair to glide between; reversal not judged");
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
      // Flicks in a row: each new flick starts while the last one's momentum is still running, at a hand's pace (250 to
      // 600 ms apart). Each must move one section; momentum alone, however long, never more than one.
      const GAPS = [400, 300, 550, 250];
      const startsOf = (n) => GAPS.slice(0, n - 1).reduce((a, g) => [...a, a[a.length - 1] + g], [0]);
      if (part === "rows 1") {
      await inRow("one flick with a long momentum tail (2.5 s)", flicks([0], { decay: 0.97, seed: 3 }), 1);
      for (const n of [3, 4]) await inRow(`${n} flicks in a row`, (k) => flicks(startsOf(k), { seed: n }), n);
      } else if (part === "rows 2") {
      await inRow("5 flicks in a row", (k) => flicks(startsOf(k), { seed: 5 }), 5);
      await inRow("3 flicks in a row, momentum not stopped (tails add up)", (k) => flicks([0, 450, 900].slice(0, k), { sum: true, seed: 9 }), 3);
      await inRow("3 flicks up in a row", (k) => flicks(startsOf(k), { seed: 5, sign: -1 }), 3);
      await inRow("3 mouse notches 300 ms apart", (k) => [[0, 100], [300, 100], [600, 100]].slice(0, k), 3);
      }
      // The whole page must be reachable: from the top, by wheel notches, by trackpad flicks and by keys, with the pointer
      // in the middle of the screen (over whatever sits there: a sideways strip, a card row), down to the end of the
      // scroller, footer included, and back to the top. 서로AI run 3: a case page stopped 316 px short of its footer for
      // good, the pointer over a sideways strip whose viewport contained vertical overscroll; and a glide to where the
      // page already was locked the wheel.
      const toTop = async () => { await p.evaluate(`${S}.scrollTo(0, 0)`); await p.waitForTimeout(500); };
      const reach = async (label, want, fn) => {
        await fn(); await rest(1300);
        const y = await pos(), ok = want > 0 ? y >= geo.max - TOL : y <= TOL;
        out.push(`${ok ? "ok   " : "STUCK"} ${label}: ${ok ? `reached ${want > 0 ? "the bottom" : "the top"}` : `stuck at ${y} of ${geo.max}`}`);
      };
      const there = async (dir) => { const y = await pos(); return dir > 0 ? y >= geo.max - TOL : y <= TOL; }; // no need to push on at the end
      const stepY = paged ? 120 : 480;
      const n = Math.ceil(geo.max / (stepY * 0.85)) + geo.tops.length * 2 + 6;
      const flickNeed = paged ? geo.tops.length + 6 : Math.max(geo.tops.length + 6, Math.ceil(geo.max / 500) + 4);
      const fastFlick = async (sgn) => {
        if (paged) return flick(sgn);
        await play(FLICK.map((d, i) => [i * 16, sgn * d]), box.x + box.width / 2, box.y + box.height / 2);
        await p.waitForTimeout(pace);
      };
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await toTop();
      if (part === "down") await reach("bottom by wheel notches", 1, async () => { for (let k = 0; k < n && !(await there(1)); k++) { await p.mouse.wheel(0, stepY); await p.waitForTimeout(pace); } });
      if (part === "up") { await p.evaluate(`${S}.scrollTo(0, ${geo.max})`); await p.waitForTimeout(500); }
      if (part === "up") await reach("top by wheel notches", -1, async () => { for (let k = 0; k < n && !(await there(-1)); k++) { await p.mouse.wheel(0, -stepY); await p.waitForTimeout(pace); } });
      if (part === "flicks") await reach("bottom by trackpad flicks", 1, async () => { for (let k = 0; k < flickNeed && !(await there(1)); k++) await fastFlick(1); });
      if (part === "keys") {
      // keys go to the page: a click on empty page first would be the visitor's way, but it could hit a link, so blur
      await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
      await reach("bottom by End", 1, async () => { await p.keyboard.press("End"); await p.waitForTimeout(300); });
      await p.evaluate(`${S}.scrollTo(0, ${geo.max})`); await p.waitForTimeout(300);
      await reach("top by Home", -1, async () => { await p.keyboard.press("Home"); await p.waitForTimeout(300); });
      await toTop();
      await reach("bottom by PageDown", 1, async () => { for (let k = 0; k < n && !(await there(1)); k++) { await p.keyboard.press("PageDown"); await p.waitForTimeout(pace); } });
      }
      await p.close();
      return { stops, out, pages: true };
     };
      if (trace) { await one("trace"); continue; }
      const first = await one("gestures");
      if (!first) continue;
      const rest = PARTS.slice(1).filter((x) => first.pages || !/^(reverse|rows)/.test(x)), got = [];
      let next = 0;
      const parallel = process.env.PW_ENDPOINT ? 2 : 4;
      await Promise.all(Array.from({ length: parallel }, async () => { while (next < rest.length) { const k = next++; got[k] = (await one(rest[k], first.pages ? 260 : 30, first.pages)) || { out: [] }; } }));
      const out = [first, ...got].flatMap((x) => x.out);
      if (out.some((l) => /^(MOVES|STUCK|SLOW|COUNT)/.test(l))) process.exitCode = 1;
      console.log(`\n## ${target} @${W}\nsection tops: ${first.stops.join(" ")}\n${out.join("\n")}`);
    }
  }
  await b.close();
})();
