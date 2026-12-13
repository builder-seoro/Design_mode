// Lists text blocks whose last line is a stray scrap: under 30% of the widest line and shorter than six characters wide.
// node stray-lines.js <page.html | url> [more pages...]      Exit code 1 when anything is listed.
const { launch, open, url, SKIP, settle, widths } = require("./_browser");

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of widths([[1440, 900], [720, 900], [390, 780]])) {
      const page = await open(browser, w, h);
      await page.goto(url(target));
      await page.waitForTimeout(900);
      await settle(page, h);
      if (page.__skipped) { await page.close(); continue; }
      const found = await page.evaluate((skip) => {
        const out = [];
        const blocks = document.querySelectorAll("main h1,main h2,main h3,main p,main li,main dd,main dt,main summary,main button,main label,main b,main span");
        blocks.forEach((el) => {
          if (el.closest(skip)) return;
          const cs = getComputedStyle(el);
          if (cs.display === "inline" || cs.display === "none" || cs.visibility === "hidden") return;
          // Only blocks whose children are inline: the text is laid out here, not further down.
          const hasBlockChild = [...el.children].some((c) => {
            const d = getComputedStyle(c).display;
            return d !== "inline" && d !== "inline-block" && d !== "none" && c.textContent.trim().length > 0;
          });
          if (hasBlockChild) return;
          const text = el.textContent.replace(/\s+/g, " ").trim();
          if (text.length < 8) return;
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 6);
          const lines = [];
          rects.forEach((r) => {
            const line = lines.find((l) => Math.abs(l.y - r.top) < r.height * 0.6);
            if (line) { line.x0 = Math.min(line.x0, r.left); line.x1 = Math.max(line.x1, r.right); }
            else lines.push({ y: r.top, x0: r.left, x1: r.right });
          });
          if (lines.length < 2) return;
          lines.sort((a, b) => a.y - b.y);
          const widths = lines.map((l) => l.x1 - l.x0);
          const last = widths[widths.length - 1];
          const widest = Math.max(...widths);
          if (last < widest * 0.3 && last < parseFloat(cs.fontSize) * 6) {
            out.push(`${Math.round(last)}/${Math.round(widest)} ${el.tagName.toLowerCase()}: ${text.slice(0, 34)} … ${text.slice(-10)}`);
          }
        });
        return out;
      }, SKIP);
      if (found.length) process.exitCode = 1;
      if (found.length) console.log(`\n## ${target} @${w}\n${found.join("\n")}`);
      await page.close();
    }
  }
  await browser.close();
})();
