// Checks the section move's presets on the tuning panel the way the owner meets them: Claude's built-in browser (reduce
// motion reported, storage blocked) and a plain web window, at 1417×1036 (WIDTHS=… to choose).
//   node pager-presets.js <page.html | url> [more pages…]     (a page with <TunePanel /> and TunedSectionPager; a
//                                                               production --tune copy needs ?tune in the address)
// For every preset card (.dm-preset) it picks the card (which replays the move), records the scroller every frame and
// reads what the glide really got (window.__dmPagerLast, written by SectionPager). One line each:
//   ok        the preset's curve and time are what played
//   OVERRIDE  the glide played another curve or time than the card's (a reduce-motion softening, a stale value, a
//             choice that never reached the pager). 서로AI run 3, 2026-12-14: staging?tune in Claude's browser played
//             every curve as the 0.45s power2.out reduce-motion glide.
//   SAME      two presets whose moves are too alike to feel apart: never 15% of the distance apart at the same moment,
//             arrivals under 150 ms apart and overshoots under 5% apart. 서로AI run 3: the old curve list's "out"
//             curves at 0.85s were 2 to 6% apart after 100 ms and landed within 30 ms of each other.
// Exit code 1 on any OVERRIDE or SAME line, 2 when the page has no preset cards.
const { launch, widths } = require("../../layout-audit/scripts/_browser");
const path = require("path");
const SC = '[data-page-scroll] [data-slot="scroll-area-viewport"]';
const PROFILES = {
  web: {},
  "claude-app": { reducedMotion: "reduce", deviceScaleFactor: 1, blockStorage: true,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.0" },
};
const GAP = 0.15, ARRIVE = 150, OVER = 0.05;

(async () => {
  const targets = process.argv.slice(2);
  if (!targets.length) { console.error("usage: node pager-presets.js <page.html | url> [more pages…]"); process.exit(2); }
  const b = await launch();
  for (const target of targets) {
    const url = /^(https?|file):/.test(target) ? target : "file://" + path.resolve(target.split("?")[0]) + (target.includes("?") ? "?" + target.split("?")[1] : "");
    for (const [W, H] of widths([[1417, 1036]])) for (const [name, prof] of Object.entries(PROFILES)) {
      const { blockStorage, ...opts } = prof;
      const ctx = await b.newContext({ viewport: { width: W, height: H }, ...opts });
      if (blockStorage) await ctx.addInitScript(() => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new Error("storage blocked") } }) });
      const p = await ctx.newPage(), out = [];
      await p.goto(url); await p.waitForTimeout(2500);
      const launcher = p.locator(".dm-launch");
      if (!(await launcher.count())) { console.log(`\n## ${target} @${W} ${name}\nno tuning panel on this page (a --tune copy needs ?tune)`); process.exitCode = 2; await ctx.close(); continue; }
      await launcher.click(); await p.waitForTimeout(300);
      const tab = p.locator(".dm-tabs [role=radio]", { hasText: /섹션 이동|Section move/ });
      if (await tab.count()) { await tab.first().click(); await p.waitForTimeout(200); }
      const cards = await p.$$eval(".dm-preset", (cs) => cs.map((c) => ({ id: c.dataset.preset, name: c.querySelector(".dm-pn").textContent, ease: c.dataset.ease, duration: Number(c.dataset.duration) })));
      if (!cards.length) { console.log(`\n## ${target} @${W} ${name}\nno preset cards (.dm-preset) on the panel`); process.exitCode = 2; await ctx.close(); continue; }
      const runs = {};
      for (const c of cards) {
        // rest on the second section, so the replay glides from the first to it
        await p.evaluate((sc) => { const el = document.querySelector(sc) || document.scrollingElement; const s = [...(el === document.scrollingElement ? document : el).querySelectorAll("section")].filter((x) => !x.parentElement.closest("section"))[1]; if (s) el.scrollTop = s.getBoundingClientRect().top - (el === document.scrollingElement ? 0 : el.getBoundingClientRect().top) + el.scrollTop }, SC);
        await p.waitForTimeout(400);
        await p.evaluate((sc) => { const el = document.querySelector(sc) || document.scrollingElement; window.__pp = []; window.__dmPagerLast = null; const t0 = performance.now(); const f = () => { window.__pp.push([performance.now() - t0, el.scrollTop]); if (performance.now() - t0 < 2600) requestAnimationFrame(f) }; requestAnimationFrame(f) }, SC);
        await p.locator(".dm-preset", { hasText: c.name }).first().click();
        await p.waitForTimeout(2700);
        const { pts, last } = await p.evaluate(() => ({ pts: window.__pp, last: window.__dmPagerLast }));
        const played = last && last.ease === c.ease && Math.abs(last.duration - c.duration) < 0.01;
        out.push(played ? `ok        ${c.name}: ${c.ease} ${c.duration}s played` : `OVERRIDE  ${c.name}: card ${c.ease} ${c.duration}s, glide ${last ? `${last.ease} ${last.duration}s${last.soft ? " (reduce-motion softening)" : ""}` : "never started"}`);
        // normalise: from the glide's start (it begins at last.from, after the replay's jump) to its stop (last.to)
        if (!last) { runs[c.name] = null; continue }
        const lo = last.from, D = last.to - last.from;
        const i0 = pts.findIndex(([, y]) => Math.abs(y - lo) <= 1);
        let s = i0 < 0 ? -1 : pts.findIndex(([, y], i) => i > i0 && Math.abs(y - lo) > 0.5);
        if (s < 1 || Math.abs(D) < 50) { runs[c.name] = null; continue }
        const ts = pts[s - 1][0];
        const tr = pts.slice(s - 1).map(([t, y]) => [t - ts, (y - lo) / D]);
        const arrive = (tr.find(([, v], i) => tr.slice(i).every(([, w]) => Math.abs(w - 1) <= 0.01)) || [Infinity])[0];
        runs[c.name] = { tr, arrive, over: Math.max(0, ...tr.map(([, v]) => v - 1)) };
      }
      const at = (tr, t) => { for (const [u, v] of tr) if (u >= t) return v; return tr[tr.length - 1][1] };
      const names = Object.keys(runs);
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
        const A = runs[names[i]], B = runs[names[j]]; if (!A || !B) continue;
        let gap = 0; for (let t = 0; t <= 2000; t += 16) gap = Math.max(gap, Math.abs(at(A.tr, t) - at(B.tr, t)));
        const da = Math.abs(A.arrive - B.arrive), dov = Math.abs(A.over - B.over);
        const apart = gap >= GAP || da >= ARRIVE || dov >= OVER;
        out.push(`${apart ? "ok      " : "SAME    "}  ${names[i]} / ${names[j]}: ${Math.round(gap * 100)}% apart at most, arrivals ${Math.round(A.arrive)} / ${Math.round(B.arrive)} ms, overshoot ${Math.round(A.over * 100)} / ${Math.round(B.over * 100)}%`);
      }
      if (out.some((l) => /^(OVERRIDE|SAME)/.test(l))) process.exitCode = 1;
      console.log(`\n## ${target} @${W} ${name}\n${out.join("\n")}`);
      await ctx.close();
    }
  }
  await b.close();
})();
