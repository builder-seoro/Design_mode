// Shared launcher for the layout-audit scripts. Needs Playwright (`npm i -D playwright`).
// CHROMIUM=/path/to/chrome uses an installed browser instead of Playwright's own.
const { chromium } = require("playwright");
const path = require("path");

exports.launch = () =>
  chromium.launch({
    ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });

/** A file path or a URL, as a URL. */
exports.url = (target) => (/^https?:\/\//.test(target) ? target : "file://" + path.resolve(target));

/** Elements matching SKIP (a selector list) are left out: moving scenes, hidden copies, product replicas. */
exports.SKIP = process.env.SKIP || '[aria-hidden="true"],svg,canvas,[inert]';

/** Scroll through the page once so anything revealed on scroll is in its final state. */
exports.settle = async (page, height) => {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += height * 0.8) {
    await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
    await page.waitForTimeout(50);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
};
