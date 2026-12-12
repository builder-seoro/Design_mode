// Text contrast against WCAG AA, on the rendered page, at 1440, 720 and 390 wide.
//   node contrast.js <pages…>
// LOW  text whose contrast with the solid colour behind it is under 4.5:1 (3:1 for large text: 24px+, or 18.66px+ bold).
// The background is the first solid colour found up the tree; text over a picture or gradient is listed as UNSURE, not judged.
const { launch, url, settle } = require("./_browser");

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of [[1440, 900], [720, 900], [390, 780]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(url(target));
      await page.waitForTimeout(900);
      await settle(page, h);
      const found = await page.evaluate(() => {
        const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) };
        const out = [], seen = new Set();
        document.querySelectorAll("body *").forEach((el) => {
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
          if (!own) return;
          const cs = getComputedStyle(el), r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2 || cs.visibility === "hidden" || +cs.opacity < 0.3) return;
          let bg = null, unsure = false;
          for (let x = el; x; x = x.parentElement) {
            const c = getComputedStyle(x);
            if (c.backgroundImage && c.backgroundImage !== "none") { unsure = true; break; }
            const v = rgb(c.backgroundColor);
            if (v.length >= 3 && (v.length < 4 || v[3] > 0.9)) { bg = v; break; }
          }
          const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 24);
          bg = bg || [255, 255, 255];
          const key = text + cs.color + (unsure ? "img" : bg.join());
          if (seen.has(key)) return; seen.add(key);
          if (unsure) { out.push(`UNSURE "${text}" over a picture or gradient`); return; }
          const fg = rgb(cs.color), size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
          const need = size >= 24 || (bold && size >= 18.66) ? 3 : 4.5;
          const k = ratio(fg, bg);
          if (k < need) out.push(`LOW ${k.toFixed(1)}:1 (needs ${need}) "${text}"`);
        });
        return out.slice(0, 30);
      });
      const low = found.filter((x) => x.startsWith("LOW"));
      console.log(`\n## ${target} @${w}\n${found.length ? found.join("\n") : "all text passes"}${low.length ? "" : found.length ? "\n(nothing below the bar)" : ""}`);
      await page.close();
    }
  }
  await browser.close();
})();
