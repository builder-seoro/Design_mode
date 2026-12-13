// Screenshots of every screen of each page, at a desktop and a phone size, for looking at (verify step 2, build).
//   node shots.js [--out DIR] <page.html | url> [more pages…]        (default DIR: .design/verify/shots)
// Why not page.screenshot({ fullPage: true }): it resizes the viewport to the page's height, so every section sized
// to the screen (100svh, the full-screen-sections preset) grows to the whole page and the shot is mostly blank, and on
// a desktop page wrapped in PageScroll the document itself does not scroll, so only the first screen is captured
// (run-seoro-3, 2026-12). This script keeps the real window size and scrolls the page's own scroller (the PageScroll
// viewport on desktop, the window on phones, where PageScroll is not rendered) one screen at a time, then takes the
// window as a visitor sees it. The last screen is aligned to the bottom, so the footer is always in a shot.
// Files: DIR/<page>-<width>-<nn>.png, <page> from the page's path (crm/index.html → crm, the home page → home).
// WIDTHS=1440 or WIDTHS=390 takes one size; SETTLE=ms is the wait after each scroll (default 600, for reveals and the
// section pager's glide). Prints one line per page and size; FAILED when a page does not load (exit 1), exit 2 on
// bad arguments. A capture, not a check: look at every shot yourself.
const fs = require("fs");
const path = require("path");
const { launch, open, url, widths, PAGE } = require("./_browser");

const args = process.argv.slice(2);
let out = ".design/verify/shots";
const targets = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--out") out = args[++i];
  else if (args[i].startsWith("--")) { console.error(`unknown option ${args[i]}`); process.exit(2) }
  else targets.push(args[i]);
}
if (!targets.length || !out) { console.error("usage: node shots.js [--out DIR] <pages…>"); process.exit(2) }
const SETTLE = Number(process.env.SETTLE) || 600;

// A name per page that two pages never share, the same whether one page or all are taken: the path below the site's
// root. A page built by the kit names its root (<html data-dm-root="../">); otherwise the folder all the local pages
// have in common, or, for one page alone, the folder above an index.html's own folder.
const isUrl = (t) => /^(https?|file):/.test(t);
const local = targets.filter((t) => !isUrl(t)).map((t) => path.resolve(t.split("?")[0]));
let root = local.length ? path.dirname(local[0]) : "";
for (const f of local) while (!(path.dirname(f) + path.sep).startsWith(root + path.sep) && root !== path.dirname(root)) root = path.dirname(root);
if (local.length === 1 && /^index\.html?$/i.test(path.basename(local[0]))) root = path.dirname(root);
const siteRoot = (f) => {
  try { const m = fs.readFileSync(f, "utf8").slice(0, 4000).match(/<html[^>]*\sdata-dm-root="([^"]*)"/i); if (m) return path.resolve(path.dirname(f), m[1] || ".") } catch {}
  return root;
};
const slugOf = (t) => {
  const f = isUrl(t) ? null : path.resolve(t.split("?")[0]);
  const rel = f ? path.relative(siteRoot(f), f) : new URL(t).pathname;
  const s = rel.replace(/\\/g, "/").replace(/(^|\/)index\.html?$/, "").replace(/\.html?$/, "").replace(/^\/+|\/+$/g, "").replace(/[^\w-]+/g, "-");
  return s || "home";
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  const used = new Set();
  for (const target of targets) {
    let slug = slugOf(target);
    for (let k = 2; used.has(slug); k++) slug = `${slugOf(target)}-${k}`;
    used.add(slug);
    for (const [w, h] of widths([[1440, 900], [390, 844]])) {
      const page = await open(browser, w, h);
      try {
        await page.goto(url(target), { timeout: 30000 });
        if (page.__skipped) continue;
        await page.waitForTimeout(1500);
        const { total, view } = await page.evaluate(`(() => { const s = ${PAGE}; return { total: s.scrollHeight, view: Math.max(1, (s === document.scrollingElement ? innerHeight : s.clientHeight) || innerHeight) } })()`);
        const ys = [];
        for (let y = 0; y < total - view - 2; y += view) ys.push(y);
        ys.push(Math.max(0, total - view));
        const files = [];
        for (const [i, y] of [...new Set(ys)].entries()) {
          await page.evaluate(`(${PAGE}).scrollTo({ top: ${y}, behavior: "instant" })`);
          await page.waitForTimeout(SETTLE);
          const f = path.join(out, `${slug}-${w}-${String(i + 1).padStart(2, "0")}.png`);
          await page.screenshot({ path: f });
          files.push(f);
        }
        console.log(`${target} @${w}x${h}: ${files.length} screens (${total}px) → ${path.join(out, `${slug}-${w}-*.png`)}`);
      } catch (e) {
        console.log(`FAILED ${target} @${w}x${h}: ${e.message.split("\n")[0].slice(0, 100)}`);
        process.exitCode = 1;
      } finally { await page.close() }
    }
  }
  await browser.close();
})();
