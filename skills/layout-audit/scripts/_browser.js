// Shared launcher for the layout-audit scripts. Needs Playwright: in the project or above the working folder (`npm i -D
// playwright`), in the project's .design/kit/, or on NODE_PATH (a global install). CHROMIUM=/path/to/chrome uses an
// installed browser instead of Playwright's own.
// PW_ENDPOINT=<ws url> connects to a browser that is already running (check-all.js starts one and passes it), so a
//   suite of scripts shares one browser; close() then only disconnects.
// WIDTHS=720,390 limits every script to those window widths.
// Every page is opened with open(browser, width, height): a window 480 wide or less is a real phone (touch, mobile
//   viewport, device pixel ratio 3), so the page sees a coarse pointer, as on a phone: PageScroll is not rendered and
//   the window scrolls. A narrow desktop window is not a phone; checking one instead hides every phone-only fault.
// Check scripts exit 1 when they print a failing line, and 2 when they cannot run (bad arguments, an unreadable input).
const path = require("path");
const fs = require("fs");

// Playwright is looked for where a project keeps it, not only beside this script (bare require() resolves from the
// pack's folder, so a project's own install was never found; 서로AI run 3), in this order: the working folder and its
// parents (each one's node_modules, then its .design/kit/node_modules), then each NODE_PATH folder, then this script's
// own folders. The first that has it is used. Each folder is checked by hand: require.resolve and createRequire add
// NODE_PATH right after the first folder's chain, which would put a global install before the project's kit.
function loadPlaywright() {
  const dirs = [];
  for (let d = process.cwd(); ; d = path.dirname(d)) {
    dirs.push(path.join(d, "node_modules"), path.join(d, ".design", "kit", "node_modules"));
    if (d === path.dirname(d)) break;
  }
  dirs.push(...(process.env.NODE_PATH || "").split(path.delimiter).filter(Boolean));
  for (const dir of dirs) {
    const pkg = path.join(dir, "playwright");
    if (fs.existsSync(path.join(pkg, "package.json"))) { try { return require(pkg); } catch {} }
  }
  try { return require("playwright"); } catch {}
  console.error("Playwright not found: install it in the project (npm i -D playwright), or point NODE_PATH at a node_modules that has it.");
  process.exit(2);
}
const playwright = loadPlaywright();
const { chromium, devices } = playwright;
exports.chromium = chromium;

exports.ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
exports.OPTIONS = () => ({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: exports.ARGS });

/** Widths to check: WIDTHS when set, else the script's own list of [width, height]. A WIDTHS entry may give the height
 *  too, 1417x1036 (a window the owner reported from). */
exports.widths = (defaults) => {
  const only = (process.env.WIDTHS || "").split(",").map((x) => x.trim().split("x").map(Number)).filter(([w]) => w);
  if (!only.length) return defaults;
  return only.map(([w, h]) => (h ? [w, h] : defaults.find(([d]) => d === w) || [w, w <= 480 ? 780 : 900]));
};

/** Widths up to this are phones. */
exports.PHONE = 480;
const PHONE_UA = (devices["Pixel 7"] || devices["Pixel 5"] || {}).userAgent;

/** Context options for a window of this size: a phone (touch, mobile viewport, DPR 3) at PHONE wide or less. */
exports.contextOptions = (w, h, extra = {}) => ({
  viewport: { width: w, height: h },
  ...(w <= exports.PHONE ? { isMobile: true, hasTouch: true, deviceScaleFactor: 3, ...(PHONE_UA ? { userAgent: PHONE_UA } : {}) } : {}),
  ...extra,
});

/** A page in its own context sized w × h (a phone at PHONE wide or less). page.close() closes the context too.
 *  With WIDTHS set and this width not in it, the page only ever loads about:blank and page.__skipped is true. */
exports.open = async (browser, w, h, extra) => {
  const ctx = await browser.newContext(exports.contextOptions(w, h, extra));
  const page = await ctx.newPage();
  page.close = () => ctx.close().catch(() => {});
  page.isPhone = w <= exports.PHONE;
  const only = (process.env.WIDTHS || "").split(",").map((x) => parseInt(x, 10)).filter(Boolean);
  if (only.length && !only.includes(w)) {
    const goto = page.goto.bind(page);
    page.goto = () => goto("about:blank");
    page.waitForTimeout = async () => {};
    page.__skipped = true;
  }
  return page;
};

exports.launch = async () => (process.env.PW_ENDPOINT ? chromium.connect(process.env.PW_ENDPOINT) : chromium.launch(exports.OPTIONS()));

/** A file path or a URL, as a URL. */
exports.url = (target) => (/^(https?|file):/.test(target) ? target : "file://" + path.resolve(target));

/** Elements matching SKIP (a selector list) are left out: moving scenes, hidden copies, product replicas. */
exports.SKIP = process.env.SKIP || '[aria-hidden="true"],svg,canvas,[inert]';

/** The design-mode kit's own tuning panel (TunePanel: .dm-launch, .dm-panel) is not part of the site. */
exports.KIT = ".dm-tune,.dm-launch,.dm-panel";

/** Scroll through the page once so anything revealed on scroll is in its final state. */
exports.settle = async (page, height) => {
  const total = await page.evaluate(() => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollHeight);
  for (let y = 0; y < total; y += height * 0.8) {
    await page.evaluate((v) => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTo({ top: v, behavior: "instant" }), y);
    await page.waitForTimeout(50);
  }
  await page.evaluate(() => (document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement).scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
};

/** Wait until the page's scroller stands still (three reads 80 ms apart within 1 px), at least `min` ms and at most `max`:
 *  a click or a wheel starts a glide of unknown length, and a fixed wait has to be as long as the longest one. */
exports.still = async (page, { min = 300, max = 1300, read } = {}) => {
  const get = read || (() => page.evaluate(`${exports.PAGE}.scrollTop`).catch(() => 0));
  const t0 = Date.now();
  await page.waitForTimeout(min);
  for (let prev = await get(), same = 0; Date.now() - t0 < max; ) {
    await page.waitForTimeout(80);
    // two frames must really have been drawn: on a busy machine a stalled glide looks like one that has landed
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))).catch(() => {});
    const y = await get();
    same = Math.abs(y - prev) <= 1 ? same + 1 : 0; prev = y;
    if (same >= 2) return;
  }
};

/** The element that scrolls the page: the PageScroll viewport when the page uses one (scrolling skill), else the document. */
exports.PAGE = `(document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement)`;
