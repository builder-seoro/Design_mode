// Shared launcher for the layout-audit scripts. Needs Playwright (`npm i -D playwright`, or NODE_PATH pointing at a
// global install). CHROMIUM=/path/to/chrome uses an installed browser instead of Playwright's own.
// PW_ENDPOINT=<ws url> connects to a browser that is already running (check-all.js starts one and passes it), so a
//   suite of scripts shares one browser; close() then only disconnects.
// WIDTHS=720,390 limits every script to those window widths.
const { chromium } = require("playwright");
const path = require("path");

exports.ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
exports.OPTIONS = () => ({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: exports.ARGS });

/** Widths to check: WIDTHS when set, else the script's own list of [width, height]. */
exports.widths = (defaults) => {
  const only = (process.env.WIDTHS || "").split(",").map(Number).filter(Boolean);
  if (!only.length) return defaults;
  return only.map((w) => defaults.find(([d]) => d === w) || [w, w <= 480 ? 780 : 900]);
};

const limit = (browser) => {
  const only = (process.env.WIDTHS || "").split(",").map(Number).filter(Boolean);
  if (!only.length) return browser;
  const newPage = browser.newPage.bind(browser);
  browser.newPage = async (opts = {}) => {
    const page = await newPage(opts);
    if (opts.viewport && !only.includes(opts.viewport.width)) {
      const goto = page.goto.bind(page);
      page.goto = () => goto("about:blank");
      page.waitForTimeout = async () => {};
      page.__skipped = true;
    }
    return page;
  };
  return browser;
};

exports.launch = async () =>
  limit(process.env.PW_ENDPOINT ? await chromium.connect(process.env.PW_ENDPOINT) : await chromium.launch(exports.OPTIONS()));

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
