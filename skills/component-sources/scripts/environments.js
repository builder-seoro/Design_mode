// Opens a preview the way each viewer will see it and checks that it behaves the same everywhere.
//   node environments.js [--production] [--pager] <page.html | url> [more pages…]
// Profiles:
//   web          an ordinary desktop browser
//   claude-app   Claude's built-in browser on a Mac with "Reduce motion" on: reduce motion reported, browser storage
//                blocked, device pixel ratio 1 (seen on the owner's machine, 2026-12-12)
//   claude-pane  the same browser 720 wide: the preview pane beside the chat, where the owner often looks first
//   phone        a real phone context, 390 wide (touch, mobile viewport, DPR 3, from layout-audit's _browser.js): the
//                page sees a coarse pointer, so PageScroll is off and the window scrolls, as on a phone
// For each: whether the page sees reduce motion, how much the first screen changes while the pointer moves (under it,
// far from it, whole screen) and on its own, one wheel notch moving one section, the tuning panel opening, and errors.
// Ends each page with SAME or DIFFERS (exit code 1 on DIFFERS): the first-screen numbers of web against claude-app,
// and the reduce-motion, wheel, panel and errors lines of web, claude-app and claude-pane. A part alive on the web
// and dead in claude-app is the 2026-12-12 bug.
// Some things fail whatever the other profiles do, because every viewer would see them: a page error in any profile
// (phone included), a tuning panel that DOES NOT OPEN, and a wheel notch that goes wrong. These print
// `FAILS: <profile> <what>` before the verdict line (exit code 1).
// The wheel notch: the page has a section pager when <html data-section-pager="on"> (the motion skill's SectionPager
// sets it while it runs), or, for a pager that does not mark the page, when the page cancels the wheel event. With a
// pager and two or more sections, the notch must land on the next section's
// top (MISSES otherwise). Without one, the line says "no section pager" and only checks that a page that can scroll
// moves (DOES NOT MOVE otherwise): a component board, a gallery or an inner page with sections passes.
// --pager      the project's section-pager preset is on (check-all.js passes it from the content map's Presets for
//              site pages): a page with two or more screen-sized sections and no pager then FAILS "no section pager".
//              Ignored on a page marked not a site page: <meta name="dm-page" content="board"> (any value but "site").
// --production: for the built site, which follows the visitor's reduce-motion setting on purpose (motion skill).
// The reduce-motion line and the first-screen numbers may then differ and are not compared; the wheel must still
// move one section, and the panel and errors lines must match. A site built for a project that chose to keep motion
// (kit config.json "reducedMotion": "show", marked <html data-dm-motion="show">) is compared in full, as a preview is. Needs Playwright and python3 + Pillow.
// A step that fails (a launcher that cannot be clicked, a page that does not load) prints `<step>: FAILED (reason)`
// and the rest still runs; the page then ends with DIFFERS, or INCOMPLETE when nothing differed but a step failed
// (exit code 1 either way). PW_ENDPOINT=<ws> uses a running browser (check-all.js). Launches through layout-audit's
// _browser.js (CHROMIUM=/path, SwiftShader WebGL flags).
const { launch, contextOptions } = require("../../layout-audit/scripts/_browser");
const { execFileSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

const PROFILES = {
  web: { viewport: { width: 1440, height: 900 } },
  "claude-app": { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.0", blockStorage: true },
  "claude-pane": { viewport: { width: 720, height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.0", blockStorage: true },
  phone: contextOptions(390, 844, { reducedMotion: "no-preference" }),
};
const PAGE_SCROLLER = '[data-page-scroll] [data-slot="scroll-area-viewport"]';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "env-"));

// Mean pixel difference between two screenshots inside a box (x, y, w, h in image pixels), computed with Pillow.
const diff = (a, b, box) => Number(execFileSync("python3", ["-I", "-c",
  "import sys\nfrom PIL import Image, ImageChops, ImageStat\nx,y,w,h=map(int,sys.argv[3:7])\na=Image.open(sys.argv[1]).convert('L').crop((x,y,x+w,y+h));b=Image.open(sys.argv[2]).convert('L').crop((x,y,x+w,y+h))\nprint(ImageStat.Stat(ImageChops.difference(a,b)).mean[0])", a, b, ...box.map((v) => String(Math.round(v)))]).toString());

(async () => {
  const browser = await launch();
  const args = process.argv.slice(2), production = args.includes("--production"), wantPager = args.includes("--pager");
  for (const target of args.filter((a) => a !== "--production" && a !== "--pager")) {
    const url = /^(https?|file):/.test(target) ? target : "file://" + path.resolve(target.split("?")[0]) + (target.includes("?") ? "?" + target.split("?")[1] : "");
    console.log(`\n## ${target}`);
    const metrics = {}, summary = {}, failed = [], fails = [];
    let keepsMotion = false; // <html data-dm-motion="show">: a production build that keeps its motion under reduce
    const strict = () => !production || keepsMotion;
    for (const [name, prof] of Object.entries(PROFILES)) {
      const { blockStorage, ...opts } = prof;
      const out = [];
      // Every step catches its own failure and prints a FAILED line, so one stuck click never hides the rest.
      const step = async (label, fn) => {
        try { return await fn() } catch (e) {
          out.push(`${label}: FAILED (${e.message.split("\n")[0].replace(/\s+/g, " ").slice(0, 90)})`);
          failed.push(`${name} ${label}`);
        }
      };
      let ctx, page; const errors = [];
      await step("page", async () => {
        ctx = await browser.newContext(opts);
        if (blockStorage) await ctx.addInitScript(() => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new Error("storage blocked") } }) });
        page = await ctx.newPage();
        page.setDefaultTimeout(5000);
        page.on("pageerror", (e) => errors.push(e.message.slice(0, 80)));
        await page.goto(url, { timeout: 20000 }); await page.waitForTimeout(2000);
      });
      if (page) {
        if (name === "web") keepsMotion = await page.evaluate(() => document.documentElement.getAttribute("data-dm-motion") === "show").catch(() => false);
        await step("reduce motion seen by page", async () => out.push(`reduce motion seen by page: ${await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches ? "on" : "off")}`));
        if (name !== "phone") {
          // reaction: what changes near the pointer while it moves, against what changes far from it in the same time.
          // Parts that move on their own change everywhere; a reaction adds change where the pointer is.
          await step("first screen", async () => {
            const vw = opts.viewport.width, vh = opts.viewport.height, clip = { x: 0, y: 0, width: vw, height: vh };
            const shot = async (n) => { const f = path.join(tmp, `${name}-${n}.png`); await page.screenshot({ path: f, clip }); return f };
            const cx = vw * 0.28, cy = vh * 0.62;
            await page.mouse.move(cx, cy); await page.waitForTimeout(700);
            const span = 30 * 16 + 200;
            const r0 = await shot(0); await page.waitForTimeout(span); const r1 = await shot(1);   // resting, same length
            for (let k = 0; k < 30; k++) { await page.mouse.move(cx + Math.cos(k / 3) * 80, cy + Math.sin(k / 3) * 50); await page.waitForTimeout(16) }
            const m = await shot(2);
            const dpr = opts.deviceScaleFactor ?? 1, near = [(cx - 140) * dpr, (cy - 110) * dpr, 280 * dpr, 220 * dpr], far = [(vw * 0.72 - 140) * dpr, (cy - 110) * dpr, 280 * dpr, 220 * dpr];
            const whole = [0, 0, vw * dpr, vh * dpr];
            const dn = diff(r1, m, near), df = diff(r1, m, far), restN = diff(r0, r1, near), dw = diff(r1, m, whole), restW = diff(r0, r1, whole);
            // Parts that move on their own make a single-page REACTS/STILL guess unreliable, so the numbers are kept and
            // compared between profiles at the end: the same page must change about as much in each.
            metrics[name] = { "under the pointer": dn, "far from it": df, "whole screen": dw, "on its own": restW };
            out.push(`first screen: under the pointer ${dn.toFixed(1)}, far ${df.toFixed(1)}, whole ${dw.toFixed(1)}, on its own ${restW.toFixed(1)} (near rest ${restN.toFixed(1)})`);
          });
          await step("one wheel notch", async () => {
            const geo = () => page.evaluate((s) => {
              const r = document.querySelector(s), el = r || document.scrollingElement, base = r ? r.getBoundingClientRect().top - r.scrollTop : -scrollY;
              const secs = [...(r || document).querySelectorAll("section")].filter((x) => !x.parentElement.closest("section"));
              const view = r ? el.clientHeight : innerHeight;
              return { y: Math.round(el.scrollTop), max: Math.round(el.scrollHeight - view), view,
                tops: secs.map((x) => Math.round(x.getBoundingClientRect().top - base)), heights: secs.map((x) => Math.round(x.offsetHeight)) };
            }, PAGE_SCROLLER);
            await page.evaluate((s) => (document.querySelector(s) || document.scrollingElement).scrollTo({ top: 0, behavior: "instant" }), PAGE_SCROLLER);
            await page.waitForTimeout(300);
            // Fallback for a pager that does not mark the page: a listener on window, bubbling, added last, sees whether
            // the pager (on the window or the PageScroll viewport, both earlier) cancelled the event.
            const board = await page.evaluate(() => { const m = document.querySelector('meta[name="dm-page"]'); return m && m.content.trim().toLowerCase() !== "site" ? m.content.trim() : "" });
            await page.evaluate(() => { window.__dmWheel = null; addEventListener("wheel", (e) => { if (window.__dmWheel === null) window.__dmWheel = e.defaultPrevented }, { passive: true }) });
            const g = await geo(); await page.mouse.wheel(0, 100); await page.waitForTimeout(1400); const y1 = (await geo()).y;
            // the mark SectionPager sets wins; the cancelled wheel is the fallback for a pager without it
            const pager = await page.evaluate(() => document.documentElement.getAttribute("data-section-pager") === "on" || window.__dmWheel === true);
            // the section on screen is the last one whose top is above the middle of the screen (SectionPager's rule);
            // the next one's top is where one notch lands, or the end of the page when that top is past it
            let cur = 0; g.tops.forEach((t, k) => { if (t <= g.y + g.view / 2) cur = k });
            // a section reaching more than 15% of a screen below the fold reads on (SectionPager): any move is right
            const reads = g.tops.length && g.tops[cur] + g.heights[cur] - (g.y + g.view) > g.view * 0.15;
            const next = !reads && g.tops[cur + 1] != null ? Math.min(g.tops[cur + 1], g.max) : null;
            let verdict;
            const paged = g.tops.length >= 2 && next != null;
            if (g.max <= 4) verdict = "page does not scroll";
            else if (paged && pager) verdict = Math.abs(y1 - next) <= 4 ? "lands on the next section" : `MISSES the next section (top ${next})`;
            else if (paged && wantPager && !board) verdict = `NO SECTION PAGER (preset on, ${g.tops.length} sections)`;
            else verdict = y1 > g.y + 4 ? (reads ? "moves (reads on in a tall first section)" : paged ? `moves (no section pager${board ? `, a ${board} page` : ""}: landing not checked)` : "moves") : "DOES NOT MOVE";
            out.push(`one wheel notch: ${verdict} (${g.y} → ${y1})`);
            if (/MISSES|DOES NOT|NO SECTION PAGER/.test(verdict)) fails.push(`${name} wheel notch ${verdict.replace(/ \(.*/, "")} (${g.y} → ${y1})`);
          });
        }
        await step("tuning panel", async () => {
          const launcher = page.locator(".dm-launch");
          if (await launcher.count()) {
            await launcher.first().click({ timeout: 3000 }); await page.waitForTimeout(300);
            const opens = await page.locator(".dm-panel").count();
            out.push(`tuning panel: ${opens ? "opens" : "DOES NOT OPEN"}`);
            if (!opens) fails.push(`${name} tuning panel DOES NOT OPEN`);
          }
        });
      }
      out.push(`errors: ${errors.length ? errors.join(" | ") : "none"}`);
      if (errors.length) fails.push(`${name} errors: ${errors.join(" | ")}`);
      console.log(`- ${name}: ` + out.join("; "));
      summary[name] = out.filter((l) => (!strict() ? /^(one wheel|tuning panel|errors)/ : /^(reduce motion|one wheel|tuning panel|errors)/).test(l)).map((l) => l.replace(/ \(.*\)$/, "").replace(/^one wheel notch: (lands on the next section|moves.*|page does not scroll)$/, "one wheel notch: ok")).join("; ");
      if (ctx) await ctx.close().catch(() => {});
    }
    // Verdict: the owner's browser must behave like a web browser. Screenshots of moving parts are noisy, so only a
    // large gap counts (the 2026-12-12 bug read 4.8 → 0.4 under the pointer).
    const a = metrics.web, b = metrics["claude-app"], gaps = [];
    if (strict() && a && b) for (const k of Object.keys(a)) if (Math.abs(a[k] - b[k]) > Math.max(0.8, 0.5 * Math.max(a[k], b[k]))) gaps.push(`${k} ${a[k].toFixed(1)} vs ${b[k].toFixed(1)}`);
    for (const n of ["claude-app", "claude-pane"]) if (summary[n] !== summary.web) gaps.push(`web "${summary.web}" vs ${n} "${summary[n]}"`);
    fails.forEach((f) => console.log(`FAILS: ${f}`));
    if (gaps.length) console.log(`DIFFERS: ${gaps.join("; ")}${failed.length ? `; could not check: ${failed.join(", ")}` : ""}`);
    else if (failed.length) console.log(`INCOMPLETE could not check: ${failed.join(", ")}`);
    else if (!fails.length) console.log(`SAME web, claude-app and claude-pane behave alike${!production ? "" : keepsMotion ? " (production, motion kept under reduce: compared in full)" : " (production: reduce motion followed, not compared)"}`);
    if (gaps.length || failed.length || fails.length) process.exitCode = 1;
  }
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
})();
