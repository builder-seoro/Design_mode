// Shared launcher for the layout-audit scripts. Needs Playwright (`npm i -D playwright`, or NODE_PATH pointing at a
// global install). CHROMIUM=/path/to/chrome uses an installed browser instead of Playwright's own.
// PW_ENDPOINT=<ws url> connects to a browser that is already running (check-all.js starts one and passes it), so a
//   suite of scripts shares one browser; close() then only disconnects.
// WIDTHS=720,390 limits every script to those window widths.
// Every page is opened with open(browser, width, height): a window 480 wide or less is a real phone (touch, mobile
//   viewport, device pixel ratio 3), so the page sees a coarse pointer, as on a phone: PageScroll is not rendered and
//   the window scrolls. A narrow desktop window is not a phone; checking one instead hides every phone-only fault.
// Check scripts exit 1 when they print a failing line, and 2 when they cannot run (bad arguments, an unreadable input).
const { chromium, devices } = require("playwright");
const path = require("path");

exports.ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
exports.OPTIONS = () => ({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: exports.ARGS });

/** Widths to check: WIDTHS when set, else the script's own list of [width, height]. */
exports.widths = (defaults) => {
  const only = (process.env.WIDTHS || "").split(",").map(Number).filter(Boolean);
  if (!only.length) return defaults;
  return only.map((w) => defaults.find(([d]) => d === w) || [w, w <= 480 ? 780 : 900]);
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
  const only = (process.env.WIDTHS || "").split(",").map(Number).filter(Boolean);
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

/** The element that scrolls the page: the PageScroll viewport when the page uses one (scrolling skill), else the document. */
exports.PAGE = `(document.querySelector('[data-page-scroll] [data-slot="scroll-area-viewport"]') || document.scrollingElement)`;
