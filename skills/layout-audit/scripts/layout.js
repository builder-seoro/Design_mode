// For every page at four widths, lists:
//   OUT      a box sticking out of the screen sideways, with no clipping ancestor
//   CUT      a text box whose content is cut off
//   OVERLAP  two neighbours in the same parent that overlap
//   TIGHT    two stacked blocks of text with no air between them
// node layout.js <page.html | url> [more pages...]
const { launch, url, SKIP, settle } = require("./_browser");

(async () => {
  const browser = await launch();
  for (const target of process.argv.slice(2)) {
    for (const [w, h] of [[1440, 900], [1024, 768], [390, 780], [360, 640]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.goto(url(target));
      await page.waitForTimeout(900);
      await settle(page, h);
      const found = await page.evaluate((skip) => {
        const out = [];
        const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
        const text = (e) => e.textContent.replace(/\s+/g, " ").trim().slice(0, 26);
        const visible = (e) => { const c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity > 0.05; };
        document.querySelectorAll("main *, footer *").forEach((el) => {
          if (el.closest(skip) || !visible(el)) return;
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) return;
          const cs = getComputedStyle(el);
          if (r.right > innerWidth + 1.5 || r.left < -1.5) {
            let a = el.parentElement, clipped = false;
            while (a && a !== document.body) { if (/(hidden|clip|auto|scroll)/.test(getComputedStyle(a).overflowX)) { clipped = true; break; } a = a.parentElement; }
            if (!clipped) out.push(`OUT ${name(el)} ${Math.round(r.left)}..${Math.round(r.right)} "${text(el)}"`);
          }
          if (el.children.length === 0 && el.textContent.trim().length > 1 && el.scrollWidth > el.clientWidth + 1.5 && /(hidden|clip)/.test(cs.overflowX) && cs.display !== "inline") {
            out.push(`CUT ${name(el)} "${text(el)}"`);
          }
          const kids = [...el.children].filter((c) => {
            const p = getComputedStyle(c).position, b = c.getBoundingClientRect();
            return visible(c) && p !== "absolute" && p !== "fixed" && b.height > 3 && b.width > 3;
          });
          for (let i = 0; i < kids.length - 1; i++) {
            const a = kids[i].getBoundingClientRect(), c = kids[i + 1].getBoundingClientRect();
            const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left);
            const oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top);
            if (ox > 3 && oy > 3) out.push(`OVERLAP ${name(kids[i])} × ${name(kids[i + 1])} by ${Math.round(ox)}x${Math.round(oy)} "${text(kids[i])}"`);
            else if (ox > 10 && c.top >= a.bottom - 1 && c.top - a.bottom < 3 && kids[i].textContent.trim() && kids[i + 1].textContent.trim()
              && !/^(span|b|strong|i|u|em|br)$/i.test(kids[i].tagName) && getComputedStyle(kids[i]).display !== "inline") {
              out.push(`TIGHT ${name(kids[i])} ↓ ${name(kids[i + 1])} gap ${Math.round(c.top - a.bottom)} "${text(kids[i])}"`);
            }
          }
        });
        return [...new Set(out)].slice(0, 20);
      }, SKIP);
      if (found.length) console.log(`\n## ${target} @${w}\n${found.join("\n")}`);
      await page.close();
    }
  }
  await browser.close();
})();
