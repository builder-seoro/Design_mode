// Opens a preview the way each viewer will see it and checks that it behaves the same everywhere.
//   node environments.js [--production] <page.html | url> [more pages…]
// Profiles:
//   web          an ordinary desktop browser
//   claude-app   Claude's built-in browser on a Mac with "Reduce motion" on: reduce motion reported, browser storage
//                blocked, device pixel ratio 1 (seen on the owner's machine, 2026-12-12)
//   claude-pane  the same browser 720 wide: the preview pane beside the chat, where the owner often looks first
//   phone        touch, narrow, reduce motion off
// For each: whether the page sees reduce motion, how much the first screen changes while the pointer moves (under it,
// far from it, whole screen) and on its own, one wheel notch moving one section, the tuning panel opening, and errors.
// Ends each page with SAME or DIFFERS (exit code 1 on DIFFERS): the first-screen numbers of web against claude-app,
// and the reduce-motion, wheel, panel and errors lines of web, claude-app and claude-pane. A part alive on the web
// and dead in claude-app is the 2026-12-12 bug.
// --production: for the built site, which follows the visitor's reduce-motion setting on purpose (motion skill).
// The reduce-motion line and the first-screen numbers may then differ and are not compared; the wheel must still
// move one section, and the panel and errors lines must match. Needs Playwright and python3 + Pillow.
// A step that fails (a launcher that cannot be clicked, a page that does not load) prints `<step>: FAILED (reason)`
// and the rest still runs; the page then ends with DIFFERS, or INCOMPLETE when nothing differed but a step failed
// (exit code 1 either way). PW_ENDPOINT=<ws> uses a running browser (check-all.js).
const { chromium, devices } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs"), os = require("os"), path = require("path");

const PROFILES = {
  web: { viewport: { width: 1440, height: 900 } },
  "claude-app": { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.0", blockStorage: true },
  "claude-pane": { viewport: { width: 720, height: 900 }, reducedMotion: "reduce", deviceScaleFactor: 1,
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Claude/18.0", blockStorage: true },
  phone: { ...devices["iPhone 13"] },
};
const PAGE_SCROLLER = '[data-page-scroll] [data-slot="scroll-area-viewport"]';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "env-"));

// Mean pixel difference between two screenshots inside a box (x, y, w, h in image pixels), computed with Pillow.
const diff = (a, b, box) => Number(execFileSync("python3", ["-I", "-c",
  "import sys\nfrom PIL import Image, ImageChops, ImageStat\nx,y,w,h=map(int,sys.argv[3:7])\na=Image.open(sys.argv[1]).convert('L').crop((x,y,x+w,y+h));b=Image.open(sys.argv[2]).convert('L').crop((x,y,x+w,y+h))\nprint(ImageStat.Stat(ImageChops.difference(a,b)).mean[0])", a, b, ...box.map((v) => String(Math.round(v)))]).toString());

(async () => {
  const browser = process.env.PW_ENDPOINT ? await chromium.connect(process.env.PW_ENDPOINT) : await chromium.launch();
  const args = process.argv.slice(2), production = args.includes("--production");
  for (const target of args.filter((a) => a !== "--production")) {
    const url = /^(https?|file):/.test(target) ? target : "file://" + path.resolve(target.split("?")[0]) + (target.includes("?") ? "?" + target.split("?")[1] : "");
    console.log(`\n## ${target}`);
    const metrics = {}, summary = {}, failed = [];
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
            const pos = () => page.evaluate((s) => (document.querySelector(s) || document.scrollingElement).scrollTop, PAGE_SCROLLER);
            const y0 = await pos(); await page.mouse.wheel(0, 100); await page.waitForTimeout(1400); const y1 = await pos();
            out.push(`one wheel notch: ${y1 > y0 + 50 ? "moves one section" : "DOES NOT MOVE"} (${Math.round(y0)} → ${Math.round(y1)})`);
          });
        }
        await step("tuning panel", async () => {
          const launcher = page.locator(".dm-launch");
          if (await launcher.count()) { await launcher.first().click({ timeout: 3000 }); await page.waitForTimeout(300); out.push(`tuning panel: ${await page.locator(".dm-panel").count() ? "opens" : "DOES NOT OPEN"}`); }
        });
      }
      out.push(`errors: ${errors.length ? errors.join(" | ") : "none"}`);
      console.log(`- ${name}: ` + out.join("; "));
      summary[name] = out.filter((l) => (production ? /^(one wheel|tuning panel|errors)/ : /^(reduce motion|one wheel|tuning panel|errors)/).test(l)).map((l) => l.replace(/ \(.*\)$/, "")).join("; ");
      if (ctx) await ctx.close().catch(() => {});
    }
    // Verdict: the owner's browser must behave like a web browser. Screenshots of moving parts are noisy, so only a
    // large gap counts (the 2026-12-12 bug read 4.8 → 0.4 under the pointer).
    const a = metrics.web, b = metrics["claude-app"], gaps = [];
    if (!production && a && b) for (const k of Object.keys(a)) if (Math.abs(a[k] - b[k]) > Math.max(0.8, 0.5 * Math.max(a[k], b[k]))) gaps.push(`${k} ${a[k].toFixed(1)} vs ${b[k].toFixed(1)}`);
    for (const n of ["claude-app", "claude-pane"]) if (summary[n] !== summary.web) gaps.push(`web "${summary.web}" vs ${n} "${summary[n]}"`);
    if (gaps.length) console.log(`DIFFERS: ${gaps.join("; ")}${failed.length ? `; could not check: ${failed.join(", ")}` : ""}`);
    else if (failed.length) console.log(`INCOMPLETE could not check: ${failed.join(", ")}`);
    else console.log(`SAME web, claude-app and claude-pane behave alike${production ? " (production: reduce motion followed, not compared)" : ""}`);
    if (gaps.length || failed.length) process.exitCode = 1;
  }
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
})();
