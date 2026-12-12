// Screenshots two renderings of a page at the same scroll positions, for scroll-driven pages where element sizes
// are not enough. Then run diff.py on the folder.
// node shot-parity.js <mock.html | url> <built url> <out dir> [width,height ...]
const fs = require("fs");
const { launch, url } = require("./_browser");

(async () => {
  const [a, b, out, ...sizes] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  for (const size of sizes.length ? sizes : ["1440,900", "720,900", "390,844"]) {
    const [w, h] = size.split(",").map(Number);
    let reach = 0; // both sides are scrolled to the same positions, taken from the first
    for (const [key, target] of [["a", a], ["b", b]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(url(target), { waitUntil: "load" });
      await page.waitForTimeout(2500);
      const total = await page.evaluate(() => document.documentElement.scrollHeight);
      if (!reach) reach = total - h - 600; // stop short of the footer, which may differ in height
      for (let i = 0; i <= 14; i++) {
        await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), Math.round((reach * i) / 14));
        await page.waitForTimeout(1300);
        await page.screenshot({ path: `${out}/${w}-${String(i).padStart(2, "0")}-${key}.png` });
      }
      await page.close();
    }
  }
  await browser.close();
})();
